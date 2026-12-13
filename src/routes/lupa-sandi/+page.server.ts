import { fail } from '@sveltejs/kit';
import { env } from '#lib/server/env';
import { issueCode } from '#lib/server/auth';
import { email as vEmail } from '#lib/server/validate';
import { hit } from '#lib/server/ratelimit';
import { linkEmail, sendEmail } from '#lib/server/email';
import { audit } from '#lib/server/audit';
import type { Actions } from './$types';

export const actions: Actions = {
	default: async ({ request, platform, locals, url }) => {
		const e = env(platform);
		const mail = vEmail((await request.formData()).get('email'));
		if (!mail) return fail(400, { error: 'Alamat email belum benar.' });
		const a = await hit(e.KV, 'login_ip', locals.ip);
		const b = await hit(e.KV, 'reset_email', mail);
		// Jawaban selalu sama, terdaftar atau tidak, supaya daftar email tidak bisa ditebak.
		if (a.ok && b.ok) {
			const u = await e.DB.prepare('SELECT id FROM users WHERE email = ? AND deleted_at IS NULL').bind(mail).first<{ id: string }>();
			if (u) {
				const { token } = await issueCode(e, u.id, 'reset_password', { link: true });
				const m = linkEmail(`${url.origin}/reset-sandi?t=${encodeURIComponent(token)}`, 'Ada permintaan ganti kata sandi untuk akunmu. Kalau bukan kamu, abaikan email ini; kata sandimu tetap aman.', 'Ganti kata sandi');
				await sendEmail(e, mail, 'Ganti kata sandi akun Lancar', 'Ganti kata sandi', m.html, m.text);
				await audit(e.DB, 'password.reset_requested', { actor: u.id, ip: locals.ip });
			}
		}
		return { sent: true };
	}
};
