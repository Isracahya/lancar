// Kriptografi dasar memakai WebCrypto bawaan Workers. Tidak ada library pihak ketiga.

const enc = new TextEncoder();
export const PBKDF2_ITERATIONS = 600_000;

export function toB64url(bytes: ArrayBuffer | Uint8Array): string {
	const b = bytes instanceof Uint8Array ? bytes : new Uint8Array(bytes);
	let s = '';
	for (const x of b) s += String.fromCharCode(x);
	return btoa(s).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

export function fromB64url(s: string): Uint8Array {
	const pad = s.replace(/-/g, '+').replace(/_/g, '/') + '==='.slice((s.length + 3) % 4);
	const bin = atob(pad);
	const out = new Uint8Array(bin.length);
	for (let i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i);
	return out;
}

export function randomToken(bytes = 32): string {
	return toB64url(crypto.getRandomValues(new Uint8Array(bytes)));
}

export function newId(): string {
	return crypto.randomUUID();
}

/** Kode angka acak tanpa bias modulo, misalnya OTP 6 digit. */
export function randomDigits(n = 6): string {
	let out = '';
	while (out.length < n) {
		const b = crypto.getRandomValues(new Uint8Array(1))[0];
		if (b < 250) out += String(b % 10);
	}
	return out;
}

export async function sha256(input: string): Promise<string> {
	return toB64url(await crypto.subtle.digest('SHA-256', enc.encode(input)));
}

/** Hash token dengan pepper rahasia, supaya bocornya database saja tidak cukup untuk memakai token. */
export async function hmac(secret: string, input: string): Promise<string> {
	const key = await crypto.subtle.importKey('raw', enc.encode(secret), { name: 'HMAC', hash: 'SHA-256' }, false, [
		'sign'
	]);
	return toB64url(await crypto.subtle.sign('HMAC', key, enc.encode(input)));
}

export function timingSafeEqual(a: string, b: string): boolean {
	const x = enc.encode(a);
	const y = enc.encode(b);
	let diff = x.length ^ y.length;
	const len = Math.max(x.length, y.length);
	for (let i = 0; i < len; i++) diff |= (x[i] ?? 0) ^ (y[i] ?? 0);
	return diff === 0;
}

async function pbkdf2(password: string, salt: Uint8Array, iterations: number): Promise<Uint8Array> {
	const key = await crypto.subtle.importKey('raw', enc.encode(password.normalize('NFKC')), 'PBKDF2', false, [
		'deriveBits'
	]);
	const bits = await crypto.subtle.deriveBits({ name: 'PBKDF2', hash: 'SHA-256', salt: new Uint8Array(salt), iterations }, key, 256);
	return new Uint8Array(bits);
}

/** Format: pbkdf2-sha256$<iterasi>$<salt>$<hash> */
export async function hashPassword(password: string, iterations = PBKDF2_ITERATIONS): Promise<string> {
	const salt = crypto.getRandomValues(new Uint8Array(16));
	const hash = await pbkdf2(password, salt, iterations);
	return `pbkdf2-sha256$${iterations}$${toB64url(salt)}$${toB64url(hash)}`;
}

export async function verifyPassword(password: string, stored: string): Promise<boolean> {
	const [alg, iter, salt, hash] = stored.split('$');
	if (alg !== 'pbkdf2-sha256' || !iter || !salt || !hash) return false;
	const n = Number(iter);
	if (!Number.isInteger(n) || n < 100_000 || n > 5_000_000) return false;
	const got = await pbkdf2(password, fromB64url(salt), n);
	return timingSafeEqual(toB64url(got), hash);
}

export function needsRehash(stored: string): boolean {
	return Number(stored.split('$')[1]) < PBKDF2_ITERATIONS;
}

/** Hash dummy agar waktu respons login sama walau email tidak terdaftar. */
export const DUMMY_HASH = 'pbkdf2-sha256$600000$AAAAAAAAAAAAAAAAAAAAAA$AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA';
