import { fail, redirect } from '@sveltejs/kit';
import { env } from '#lib/server/env';
import { checkLogin, createSession, deviceId, issueCode, setPending } from '#lib/server/auth';
import { email as vEmail, safeNext, str } from '#lib/server/validate';
import { hit } from '#lib/server/ratelimit';
import { codeEmail, sendEmail } from '#lib/server/email';
import { audit } from '#lib/server/audit';
import { claimAnonPlacement } from '#lib/server/claim';
import type { Actions, PageServerLoad } from './$types';

export const load: PageServerLoad = ({ locals, url }) => {
	if (locals.user) redirect(303, safeNext(url.searchParams.get('lanjut')));
	return { next: safeNext(url.searchParams.get('lanjut'), ''), reset: url.searchParams.has('reset') };
};

export const actions: Actions = {
	default: async ({ request, platform, cookies, locals }) => {
		const e = env(platform);
		const f = await request.formData();
		const mail = vEmail(f.get('email'));
		const pw = typeof f.get('password') === 'string' ? (f.get('password') as string).slice(0, 200) : '';
		const next = safeNext(f.get('next') as string);
		const values = { email: str(f.get('email'), 254) };
		const generic = 'Email atau kata sandi salah.';

		const a = await hit(e.KV, 'login_ip', locals.ip);
		if (!a.ok) return fail(429, { ...values, error: `Terlalu banyak percobaan. Coba lagi dalam ${Math.ceil(a.retryAfter / 60)} menit.` });
		if (!mail || !pw) return fail(400, { ...values, error: generic });
		const b = await hit(e.KV, 'login_email', mail);
		if (!b.ok) return fail(429, { ...values, error: `Terlalu banyak percobaan untuk akun ini. Coba lagi dalam ${Math.ceil(b.retryAfter / 60)} menit.` });

		const dev = deviceId(cookies);
		const r = await checkLogin(e, mail, pw, dev);
		if (!r.ok) {
			await audit(e.DB, r.reason === 'locked' ? 'login.locked' : 'login.fail', { ip: locals.ip, meta: { email: mail } });
			return fail(400, {
				...values,
				error: r.reason === 'locked' ? 'Akun dikunci sementara karena terlalu banyak salah. Coba lagi 15 menit lagi, atau reset kata sandi.' : generic
			});
		}

		if (!r.trustedDevice) {
			const { secret } = await issueCode(e, r.userId, 'new_device', { deviceId: dev });
			const m = codeEmail(secret, 'Ada yang masuk ke akunmu dari perangkat baru.');
			await sendEmail(e, mail, `Kode masuk Lancar: ${secret}`, 'Kode masuk perangkat baru', m.html, m.text);
			await setPending(e, cookies, r.userId, dev);
			await audit(e.DB, 'login.otp_sent', { actor: r.userId, ip: locals.ip });
			redirect(303, `/masuk/kode?lanjut=${encodeURIComponent(next)}`);
		}

		await createSession(e, cookies, r.userId, dev, locals.ip, request.headers.get('user-agent') ?? '');
		await audit(e.DB, 'login.ok', { actor: r.userId, ip: locals.ip });
		const u = await e.DB.prepare('SELECT name FROM users WHERE id = ?').bind(r.userId).first<{ name: string }>();
		const claimed = await claimAnonPlacement(e, cookies, { id: r.userId, name: u?.name ?? '' });
		redirect(303, claimed ? `/tes-level/hasil/${claimed}` : next);
	}
};
