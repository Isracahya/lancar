// Validasi input sederhana. Semua yang datang dari browser dianggap tidak bisa dipercaya.

export function str(v: FormDataEntryValue | null, max = 200): string {
	if (typeof v !== 'string') return '';
	return v.replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, '').trim().slice(0, max);
}

const EMAIL_RE = /^[^\s@<>()[\]\\,;:"]{1,64}@[A-Za-z0-9](?:[A-Za-z0-9-]{0,61}[A-Za-z0-9])?(?:\.[A-Za-z0-9](?:[A-Za-z0-9-]{0,61}[A-Za-z0-9])?)+$/;

export function email(v: FormDataEntryValue | null): string | null {
	const s = str(v, 254).toLowerCase();
	return EMAIL_RE.test(s) ? s : null;
}

// Daftar kecil sandi yang paling sering dipakai di Indonesia dan dunia.
const COMMON = new Set([
	'12345678', '123456789', '1234567890', 'password', 'password1', 'qwerty123', 'iloveyou', 'sayang123',
	'bismillah', 'indonesia', 'admin123', 'rahasia123', 'qwertyuiop', '11111111', '00000000', '87654321',
	'password123', 'abcd1234', 'asdfghjkl', 'zxcvbnm123', 'jakarta123', 'bandung123', 'garuda123', 'merdeka45'
]);

/** null kalau sandi diterima, selain itu pesan untuk pengguna. */
export function passwordProblem(pw: string, mail?: string): string | null {
	if (pw.length < 10) return 'Kata sandi minimal 10 karakter.';
	if (pw.length > 128) return 'Kata sandi maksimal 128 karakter.';
	const low = pw.toLowerCase();
	if (COMMON.has(low)) return 'Kata sandi ini terlalu umum. Coba gabungan beberapa kata.';
	if (/^(.)\1+$/.test(pw)) return 'Kata sandi tidak boleh satu karakter diulang.';
	if (mail && low.includes(mail.split('@')[0])) return 'Kata sandi jangan memuat alamat emailmu.';
	return null;
}

export function name(v: FormDataEntryValue | null): string {
	return str(v, 60).replace(/[<>]/g, '');
}

/** Hanya izinkan redirect ke path di situs sendiri. */
export function safeNext(v: string | null | undefined, fallback = '/belajar'): string {
	if (!v || !v.startsWith('/') || v.startsWith('//') || v.startsWith('/\\')) return fallback;
	return v;
}
