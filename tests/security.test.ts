import { describe, expect, it } from 'vitest';
import { hashPassword, verifyPassword, timingSafeEqual, randomDigits, hmac, needsRehash } from '../src/lib/server/crypto';
import { email, passwordProblem, safeNext, str } from '../src/lib/server/validate';
import { hit } from '../src/lib/server/ratelimit';

describe('kata sandi', () => {
	it('hash bisa diverifikasi dan berbeda tiap kali', async () => {
		const a = await hashPassword('kopi susu gula aren', 100_000);
		const b = await hashPassword('kopi susu gula aren', 100_000);
		expect(a).not.toBe(b);
		expect(await verifyPassword('kopi susu gula aren', a)).toBe(true);
		expect(await verifyPassword('kopi susu gula arem', a)).toBe(false);
	});
	it('menolak format hash aneh dan iterasi terlalu kecil', async () => {
		expect(await verifyPassword('x', 'md5$abc')).toBe(false);
		expect(await verifyPassword('x', 'pbkdf2-sha256$10$AAAA$AAAA')).toBe(false);
	});
	it('hash lama ditandai perlu di-hash ulang', () => {
		expect(needsRehash('pbkdf2-sha256$100000$a$b')).toBe(true);
		expect(needsRehash('pbkdf2-sha256$600000$a$b')).toBe(false);
	});
	it('aturan kata sandi', () => {
		expect(passwordProblem('pendek')).toMatch(/10 karakter/);
		expect(passwordProblem('bismillah')).not.toBeNull();
		expect(passwordProblem('password123')).toMatch(/umum/);
		expect(passwordProblem('aaaaaaaaaaaa')).toMatch(/diulang/);
		expect(passwordProblem('rinakartika2026!', 'rinakartika@mail.com')).toMatch(/email/);
		expect(passwordProblem('nasi goreng pete pedas')).toBeNull();
	});
});

describe('input', () => {
	it('email', () => {
		expect(email(' Rina@Mail.COM ')).toBe('rina@mail.com');
		expect(email('rina@mail')).toBeNull();
		expect(email('<script>@x.com')).toBeNull();
	});
	it('membuang karakter kontrol dan memotong panjang', () => {
		expect(str('a\u0000b', 5)).toBe('ab');
		expect(str('x'.repeat(500), 10)).toHaveLength(10);
	});
	it('redirect hanya ke situs sendiri', () => {
		expect(safeNext('/belajar')).toBe('/belajar');
		expect(safeNext('//jahat.com')).toBe('/belajar');
		expect(safeNext('/\\jahat.com')).toBe('/belajar');
		expect(safeNext('https://jahat.com')).toBe('/belajar');
		expect(safeNext(null, '/')).toBe('/');
	});
});

describe('token', () => {
	it('perbandingan konstan', () => {
		expect(timingSafeEqual('abc', 'abc')).toBe(true);
		expect(timingSafeEqual('abc', 'abd')).toBe(false);
		expect(timingSafeEqual('abc', 'abcd')).toBe(false);
	});
	it('OTP 6 digit', () => {
		for (let i = 0; i < 50; i++) expect(randomDigits()).toMatch(/^\d{6}$/);
	});
	it('hmac berbeda bila pepper berbeda', async () => {
		expect(await hmac('a'.repeat(32), 'x')).not.toBe(await hmac('b'.repeat(32), 'x'));
	});
});

describe('rate limit', () => {
	const kv = () => {
		const m = new Map<string, string>();
		return { get: async (k: string) => m.get(k) ?? null, put: async (k: string, v: string) => void m.set(k, v) } as unknown as KVNamespace;
	};
	it('menolak setelah batas', async () => {
		const store = kv();
		const now = 1_800_000_000_000;
		for (let i = 0; i < 8; i++) expect((await hit(store, 'login_email', 'a@b.c', now)).ok).toBe(true);
		const r = await hit(store, 'login_email', 'a@b.c', now);
		expect(r.ok).toBe(false);
		expect(r.retryAfter).toBeGreaterThan(0);
		expect((await hit(store, 'login_email', 'lain@b.c', now)).ok).toBe(true);
	});
});
