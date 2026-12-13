import { fail, redirect } from '@sveltejs/kit';
import { env } from '#lib/server/env';
import { createSession, deviceId, issueCode, TERMS_VERSION, trustDevice } from '#lib/server/auth';
import { hashPassword, newId } from '#lib/server/crypto';
import { email as vEmail, name as vName, passwordProblem, safeNext, str } from '#lib/server/validate';
import { hit } from '#lib/server/ratelimit';
import { sendEmail, linkEmail } from '#lib/server/email';
import { audit, track } from '#lib/server/audit';
import { claimAnonPlacement } from '#lib/server/claim';
import type { Actions, PageServerLoad } from './$types';

export const load: PageServerLoad = ({ locals, url }) => {
	if (locals.user) redirect(303, safeNext(url.searchParams.get('lanjut')));
	return { next: safeNext(url.searchParams.get('lanjut'), ''), testDone: url.searchParams.get('tes') === 'selesai' };
};

export const actions: Actions = {
	default: async ({ request, platform, cookies, locals, url }) => {
		const e = env(platform);
		const f = await request.formData();
		const name = vName(f.get('name'));
		const mail = vEmail(f.get('email'));
		const pw = typeof f.get('password') === 'string' ? (f.get('password') as string) : '';
		const agree = f.get('agree') === 'on';
		const marketing = f.get('marketing') === 'on';
		const values = { name, email: str(f.get('email'), 254) };

		if (str(f.get('website'))) return fail(400, { ...values, error: 'Pendaftaran gagal.' }); // jebakan bot
		if (name.length < 2) return fail(400, { ...values, error: 'Tulis namamu (minimal 2 huruf). Nama ini muncul di sertifikat.' });
		if (!mail) return fail(400, { ...values, error: 'Alamat email belum benar.' });
		const pp = passwordProblem(pw, mail);
		if (pp) return fail(400, { ...values, error: pp });
		if (!agree) return fail(400, { ...values, error: 'Centang persetujuan Syarat dan Kebijakan Privasi dulu.' });

		const rl = await hit(e.KV, 'signup_ip', locals.ip);
		if (!rl.ok) return fail(429, { ...values, error: 'Terlalu banyak pendaftaran dari jaringan ini. Coba lagi nanti.' });

		const exists = await e.DB.prepare('SELECT 1 FROM users WHERE email = ?').bind(mail).first();
		if (exists) {
			// Jangan bocorkan email mana yang terdaftar secara rinci; arahkan ke masuk.
			return fail(400, { ...values, error: 'Email ini sudah punya akun. Silakan masuk, atau pakai lupa kata sandi.' });
		}

		const id = newId();
		const now = Date.now();
		await e.DB.prepare(
			`INSERT INTO users (id, email, password_hash, name, marketing_opt_in, terms_version, created_at) VALUES (?,?,?,?,?,?,?)`
		).bind(id, mail, await hashPassword(pw), name, marketing ? 1 : 0, TERMS_VERSION, now).run();

		const dev = deviceId(cookies);
		await trustDevice(e, id, dev, request.headers.get('user-agent') ?? '');
		await createSession(e, cookies, id, dev, locals.ip, request.headers.get('user-agent') ?? '');

		const { token } = await issueCode(e, id, 'verify_email', { link: true });
		const link = `${url.origin}/verifikasi-email?t=${encodeURIComponent(token)}`;
		const m = linkEmail(link, `Halo ${name}, klik tombol di bawah untuk memastikan email ini milikmu.`, 'Verifikasi email');
		await sendEmail(e, mail, 'Verifikasi email akun Lancar', 'Satu langkah lagi', m.html, m.text);

		await audit(e.DB, 'user.signup', { actor: id, ip: locals.ip });
		await track(e.DB, 'signup', { user: id });

		const claimed = await claimAnonPlacement(e, cookies, { id, name });
		const next = safeNext(f.get('next') as string, '');
		redirect(303, claimed ? `/tes-level/hasil/${claimed}` : next || '/tes-level');
	}
};
