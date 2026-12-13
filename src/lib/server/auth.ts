import type { Cookies } from '@sveltejs/kit';
import { DUMMY_HASH, hashPassword, hmac, needsRehash, newId, randomDigits, randomToken, verifyPassword } from './crypto';

type Env = App.Platform['env'];

export const SESSION_COOKIE = '__Host-sid';
export const DEVICE_COOKIE = '__Host-dev';
export const PENDING_COOKIE = '__Host-pend';
export const ANON_COOKIE = '__Host-anon';

export const SESSION_TTL = 30 * 24 * 3600 * 1000;
const SESSION_IDLE = 14 * 24 * 3600 * 1000;
const CODE_TTL = 15 * 60 * 1000;
const LINK_TTL = 60 * 60 * 1000;
export const LOCK_AFTER = 8;
const LOCK_MS = 15 * 60 * 1000;
export const TERMS_VERSION = '2026-12';

const cookieBase = { path: '/', httpOnly: true, secure: true, sameSite: 'lax' as const };

export function deviceId(cookies: Cookies): string {
	let id = cookies.get(DEVICE_COOKIE);
	if (!id || !/^[A-Za-z0-9_-]{20,64}$/.test(id)) {
		id = randomToken(18);
		cookies.set(DEVICE_COOKIE, id, { ...cookieBase, maxAge: 400 * 24 * 3600 });
	}
	return id;
}

export function anonId(cookies: Cookies, create = true): string | null {
	let id = cookies.get(ANON_COOKIE);
	if ((!id || !/^[A-Za-z0-9_-]{20,64}$/.test(id)) && create) {
		id = randomToken(18);
		cookies.set(ANON_COOKIE, id, { ...cookieBase, maxAge: 30 * 24 * 3600 });
	}
	return id ?? null;
}

// ---------- sesi ----------

export async function createSession(e: Env, cookies: Cookies, userId: string, devId: string, ip: string, ua: string) {
	const token = randomToken(32);
	const idHash = await hmac(e.SESSION_PEPPER, token);
	const now = Date.now();
	await e.DB.prepare(
		'INSERT INTO sessions (id_hash, user_id, device_id, ip, user_agent, created_at, last_seen_at, expires_at) VALUES (?,?,?,?,?,?,?,?)'
	)
		.bind(idHash, userId, devId, ip, ua.slice(0, 200), now, now, now + SESSION_TTL)
		.run();
	cookies.set(SESSION_COOKIE, token, { ...cookieBase, maxAge: SESSION_TTL / 1000 });
}

export async function readSession(e: Env, cookies: Cookies): Promise<{ user: SessionUser; idHash: string } | null> {
	const token = cookies.get(SESSION_COOKIE);
	if (!token || token.length > 100) return null;
	const idHash = await hmac(e.SESSION_PEPPER, token);
	const row = await e.DB.prepare(
		`SELECT s.expires_at, s.last_seen_at, u.id, u.email, u.name, u.level, u.role, u.email_verified_at, u.deleted_at
		 FROM sessions s JOIN users u ON u.id = s.user_id WHERE s.id_hash = ?`
	)
		.bind(idHash)
		.first<{
			expires_at: number; last_seen_at: number; id: string; email: string; name: string; level: number;
			role: SessionUser['role']; email_verified_at: number | null; deleted_at: number | null;
		}>();
	const now = Date.now();
	if (!row || row.deleted_at || row.expires_at < now || row.last_seen_at + SESSION_IDLE < now) {
		if (row) await e.DB.prepare('DELETE FROM sessions WHERE id_hash = ?').bind(idHash).run();
		cookies.delete(SESSION_COOKIE, { path: '/' });
		return null;
	}
	if (now - row.last_seen_at > 3600_000) {
		await e.DB.prepare('UPDATE sessions SET last_seen_at = ? WHERE id_hash = ?').bind(now, idHash).run();
	}
	return {
		idHash,
		user: {
			id: row.id, email: row.email, name: row.name, level: row.level, role: row.role,
			emailVerified: row.email_verified_at !== null
		}
	};
}

export async function destroySession(e: Env, cookies: Cookies, idHash: string | null) {
	if (idHash) await e.DB.prepare('DELETE FROM sessions WHERE id_hash = ?').bind(idHash).run();
	cookies.delete(SESSION_COOKIE, { path: '/' });
}

export async function destroyAllSessions(e: Env, userId: string, exceptHash?: string | null) {
	if (exceptHash) {
		await e.DB.prepare('DELETE FROM sessions WHERE user_id = ? AND id_hash != ?').bind(userId, exceptHash).run();
	} else {
		await e.DB.prepare('DELETE FROM sessions WHERE user_id = ?').bind(userId).run();
	}
}

// ---------- kata sandi dan login ----------

export type LoginResult =
	| { ok: true; userId: string; trustedDevice: boolean }
	| { ok: false; reason: 'invalid' | 'locked'; lockedUntil?: number };

export async function checkLogin(e: Env, email: string, password: string, devId: string): Promise<LoginResult> {
	const u = await e.DB.prepare(
		'SELECT id, password_hash, failed_logins, locked_until FROM users WHERE email = ? AND deleted_at IS NULL'
	)
		.bind(email)
		.first<{ id: string; password_hash: string; failed_logins: number; locked_until: number | null }>();

	if (!u) {
		await verifyPassword(password, DUMMY_HASH); // samakan waktu respons
		return { ok: false, reason: 'invalid' };
	}
	const now = Date.now();
	if (u.locked_until && u.locked_until > now) return { ok: false, reason: 'locked', lockedUntil: u.locked_until };

	const good = await verifyPassword(password, u.password_hash);
	if (!good) {
		const fails = u.failed_logins + 1;
		const lock = fails >= LOCK_AFTER ? now + LOCK_MS : null;
		await e.DB.prepare('UPDATE users SET failed_logins = ?, locked_until = ? WHERE id = ?')
			.bind(lock ? 0 : fails, lock, u.id)
			.run();
		return lock ? { ok: false, reason: 'locked', lockedUntil: lock } : { ok: false, reason: 'invalid' };
	}

	const upd = needsRehash(u.password_hash)
		? e.DB.prepare('UPDATE users SET failed_logins = 0, locked_until = NULL, password_hash = ? WHERE id = ?').bind(
				await hashPassword(password), u.id)
		: e.DB.prepare('UPDATE users SET failed_logins = 0, locked_until = NULL WHERE id = ?').bind(u.id);
	await upd.run();

	const dev = await e.DB.prepare('SELECT trusted_at FROM devices WHERE id = ? AND user_id = ?')
		.bind(devId, u.id)
		.first<{ trusted_at: number | null }>();
	return { ok: true, userId: u.id, trustedDevice: !!dev?.trusted_at };
}

export async function trustDevice(e: Env, userId: string, devId: string, label: string) {
	await e.DB.prepare(
		`INSERT INTO devices (id, user_id, label, trusted_at, created_at) VALUES (?,?,?,?,?)
		 ON CONFLICT(id) DO UPDATE SET trusted_at = excluded.trusted_at WHERE devices.user_id = excluded.user_id`
	)
		.bind(devId, userId, label.slice(0, 120), Date.now(), Date.now())
		.run();
}

// ---------- kode sekali pakai ----------

type Purpose = 'verify_email' | 'reset_password' | 'new_device' | 'sensitive';

/** Kode 6 digit (OTP) atau token panjang untuk tautan. Kode lama untuk tujuan yang sama dibatalkan. */
export async function issueCode(e: Env, userId: string, purpose: Purpose, opts: { link?: boolean; deviceId?: string } = {}) {
	const secret = opts.link ? randomToken(32) : randomDigits(6);
	const id = newId();
	const now = Date.now();
	await e.DB.batch([
		e.DB.prepare('UPDATE one_time_codes SET used_at = ? WHERE user_id = ? AND purpose = ? AND used_at IS NULL').bind(now, userId, purpose),
		e.DB.prepare(
			'INSERT INTO one_time_codes (id, user_id, purpose, code_hash, device_id, expires_at, created_at) VALUES (?,?,?,?,?,?,?)'
		).bind(id, userId, purpose, await hmac(e.SESSION_PEPPER, `${purpose}:${id}:${secret}`), opts.deviceId ?? null,
			now + (opts.link ? LINK_TTL : CODE_TTL), now)
	]);
	return { id, secret, token: opts.link ? `${id}.${secret}` : secret };
}

/** Cek kode OTP terbaru milik pengguna. Maksimal 5 percobaan per kode. */
export async function useCode(e: Env, userId: string, purpose: Purpose, code: string, devId?: string): Promise<boolean> {
	const row = await e.DB.prepare(
		`SELECT id, code_hash, attempts, expires_at, device_id FROM one_time_codes
		 WHERE user_id = ? AND purpose = ? AND used_at IS NULL ORDER BY created_at DESC LIMIT 1`
	)
		.bind(userId, purpose)
		.first<{ id: string; code_hash: string; attempts: number; expires_at: number; device_id: string | null }>();
	if (!row || row.expires_at < Date.now() || row.attempts >= 5) return false;
	if (row.device_id && devId && row.device_id !== devId) return false;
	const want = await hmac(e.SESSION_PEPPER, `${purpose}:${row.id}:${code.trim()}`);
	if (want !== row.code_hash) {
		await e.DB.prepare('UPDATE one_time_codes SET attempts = attempts + 1 WHERE id = ?').bind(row.id).run();
		return false;
	}
	const res = await e.DB.prepare('UPDATE one_time_codes SET used_at = ? WHERE id = ? AND used_at IS NULL')
		.bind(Date.now(), row.id)
		.run();
	return res.meta.changes === 1;
}

/** Cek token tautan (verifikasi email / reset sandi). Mengembalikan user id bila sah. */
export async function useLinkToken(e: Env, purpose: Purpose, token: string): Promise<string | null> {
	const [id, secret] = token.split('.');
	if (!id || !secret || id.length > 40 || secret.length > 60) return null;
	const row = await e.DB.prepare(
		'SELECT user_id, code_hash, expires_at, used_at FROM one_time_codes WHERE id = ? AND purpose = ?'
	)
		.bind(id, purpose)
		.first<{ user_id: string; code_hash: string; expires_at: number; used_at: number | null }>();
	if (!row || row.used_at || row.expires_at < Date.now()) return null;
	if ((await hmac(e.SESSION_PEPPER, `${purpose}:${id}:${secret}`)) !== row.code_hash) return null;
	const res = await e.DB.prepare('UPDATE one_time_codes SET used_at = ? WHERE id = ? AND used_at IS NULL')
		.bind(Date.now(), id)
		.run();
	return res.meta.changes === 1 ? row.user_id : null;
}

// ---------- login tertunda (menunggu OTP perangkat baru) ----------

export async function setPending(e: Env, cookies: Cookies, userId: string, devId: string) {
	const token = randomToken(24);
	await e.KV.put(`pend:${await hmac(e.SESSION_PEPPER, token)}`, JSON.stringify({ userId, devId }), { expirationTtl: 900 });
	cookies.set(PENDING_COOKIE, token, { ...cookieBase, maxAge: 900 });
}

export async function getPending(e: Env, cookies: Cookies): Promise<{ userId: string; devId: string; key: string } | null> {
	const token = cookies.get(PENDING_COOKIE);
	if (!token || token.length > 60) return null;
	const key = `pend:${await hmac(e.SESSION_PEPPER, token)}`;
	const v = await e.KV.get(key);
	if (!v) return null;
	return { ...(JSON.parse(v) as { userId: string; devId: string }), key };
}

export async function clearPending(e: Env, cookies: Cookies, key?: string) {
	if (key) await e.KV.delete(key);
	cookies.delete(PENDING_COOKIE, { path: '/' });
}
