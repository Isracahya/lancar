import { fail } from '@sveltejs/kit';
import { env } from '#lib/server/env';
import { issueCode, useLinkToken } from '#lib/server/auth';
import { hit } from '#lib/server/ratelimit';
import { linkEmail, sendEmail } from '#lib/server/email';
import { audit } from '#lib/server/audit';
import type { Actions, PageServerLoad } from './$types';

export const load: PageServerLoad = async ({ platform, url, locals }) => {
	const token = url.searchParams.get('t');
	if (!token) return { state: locals.user?.emailVerified ? 'done' : 'ask' } as const;
	const e = env(platform);
	const userId = await useLinkToken(e, 'verify_email', token);
	if (!userId) return { state: 'bad' } as const;
	await e.DB.prepare('UPDATE users SET email_verified_at = COALESCE(email_verified_at, ?) WHERE id = ?').bind(Date.now(), userId).run();
	await audit(e.DB, 'user.email_verified', { actor: userId });
	return { state: 'done' } as const;
};

export const actions: Actions = {
	resend: async ({ platform, locals, url }) => {
		const e = env(platform);
		if (!locals.user) return fail(401, { error: 'Masuk dulu.' });
		if (locals.user.emailVerified) return { sent: true };
		const rl = await hit(e.KV, 'reset_email', locals.user.email);
		if (!rl.ok) return fail(429, { error: 'Sudah dikirim beberapa kali. Tunggu sekitar satu jam.' });
		const { token } = await issueCode(e, locals.user.id, 'verify_email', { link: true });
		const m = linkEmail(`${url.origin}/verifikasi-email?t=${encodeURIComponent(token)}`, 'Klik tombol di bawah untuk memastikan email ini milikmu.', 'Verifikasi email');
		await sendEmail(e, locals.user.email, 'Verifikasi email akun Lancar', 'Verifikasi email', m.html, m.text);
		return { sent: true };
	}
};
