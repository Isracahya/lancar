import { fail, redirect } from '@sveltejs/kit';
import { env } from '#lib/server/env';
import { destroyAllSessions, SESSION_COOKIE } from '#lib/server/auth';
import { hashPassword, randomToken, verifyPassword } from '#lib/server/crypto';
import { name as vName, passwordProblem, str } from '#lib/server/validate';
import { hit } from '#lib/server/ratelimit';
import { audit } from '#lib/server/audit';
import type { Actions, PageServerLoad } from './$types';

export const load: PageServerLoad = async ({ platform, locals }) => {
	const e = env(platform);
	const sessions = await e.DB.prepare('SELECT id_hash, user_agent, created_at, last_seen_at FROM sessions WHERE user_id = ? ORDER BY last_seen_at DESC')
		.bind(locals.user!.id).all<{ id_hash: string; user_agent: string; created_at: number; last_seen_at: number }>();
	return {
		sessions: sessions.results.map((s) => ({ ua: s.user_agent, lastSeen: s.last_seen_at, current: s.id_hash === locals.sessionHash }))
	};
};

async function checkPw(e: App.Platform['env'], userId: string, pw: string) {
	const u = await e.DB.prepare('SELECT password_hash FROM users WHERE id = ?').bind(userId).first<{ password_hash: string }>();
	return !!u && (await verifyPassword(pw, u.password_hash));
}

export const actions: Actions = {
	profile: async ({ request, platform, locals }) => {
		const e = env(platform);
		const name = vName((await request.formData()).get('name'));
		if (name.length < 2) return fail(400, { profileError: 'Nama minimal 2 huruf.' });
		await e.DB.prepare('UPDATE users SET name = ? WHERE id = ?').bind(name, locals.user!.id).run();
		return { profileOk: true };
	},

	password: async ({ request, platform, locals }) => {
		const e = env(platform);
		const f = await request.formData();
		const cur = String(f.get('current') ?? '');
		const next = String(f.get('next') ?? '');
		const rl = await hit(e.KV, 'login_email', locals.user!.email);
		if (!rl.ok) return fail(429, { pwError: 'Terlalu banyak percobaan. Coba lagi nanti.' });
		if (!(await checkPw(e, locals.user!.id, cur))) return fail(400, { pwError: 'Kata sandi sekarang salah.' });
		const pp = passwordProblem(next, locals.user!.email);
		if (pp) return fail(400, { pwError: pp });
		await e.DB.prepare('UPDATE users SET password_hash = ? WHERE id = ?').bind(await hashPassword(next), locals.user!.id).run();
		await destroyAllSessions(e, locals.user!.id, locals.sessionHash);
		await audit(e.DB, 'password.changed', { actor: locals.user!.id, ip: locals.ip });
		return { pwOk: true };
	},

	logoutOthers: async ({ platform, locals }) => {
		const e = env(platform);
		await destroyAllSessions(e, locals.user!.id, locals.sessionHash);
		await audit(e.DB, 'sessions.revoked', { actor: locals.user!.id, ip: locals.ip });
		return { othersOk: true };
	},

	/** Hapus akun sesuai UU PDP. Data pembayaran disimpan karena kewajiban pajak, tapi tidak lagi terhubung ke identitas. */
	delete: async ({ request, platform, locals, cookies }) => {
		const e = env(platform);
		const f = await request.formData();
		if (str(f.get('confirm'), 10) !== 'HAPUS') return fail(400, { delError: 'Ketik HAPUS dengan huruf besar untuk konfirmasi.' });
		if (!(await checkPw(e, locals.user!.id, String(f.get('password') ?? '')))) return fail(400, { delError: 'Kata sandi salah.' });
		const id = locals.user!.id;
		const now = Date.now();
		await e.DB.batch([
			e.DB.prepare(`UPDATE users SET email = ?, name = 'Akun dihapus', password_hash = ?, goal = NULL, deleted_at = ?, marketing_opt_in = 0 WHERE id = ?`)
				.bind(`deleted+${id}@invalid`, `deleted$${randomToken(16)}`, now, id),
			e.DB.prepare('DELETE FROM sessions WHERE user_id = ?').bind(id),
			e.DB.prepare('DELETE FROM devices WHERE user_id = ?').bind(id),
			e.DB.prepare('DELETE FROM one_time_codes WHERE user_id = ?').bind(id),
			e.DB.prepare('DELETE FROM srs_cards WHERE user_id = ?').bind(id),
			e.DB.prepare('DELETE FROM scores WHERE user_id = ?').bind(id),
			e.DB.prepare('DELETE FROM coach_reports WHERE user_id = ?').bind(id),
			e.DB.prepare('DELETE FROM attempts WHERE user_id = ?').bind(id),
			e.DB.prepare(`UPDATE test_attempts SET answers = '{}', speaking = '{}' WHERE user_id = ?`).bind(id),
			e.DB.prepare(`UPDATE certificates SET name = 'Akun dihapus', revoked_at = ? WHERE user_id = ?`).bind(now, id)
		]);
		await audit(e.DB, 'user.deleted', { actor: id, ip: locals.ip });
		cookies.delete(SESSION_COOKIE, { path: '/' });
		redirect(303, '/?akun=dihapus');
	}
};
