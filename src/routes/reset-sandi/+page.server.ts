import { fail, redirect } from '@sveltejs/kit';
import { env } from '#lib/server/env';
import { destroyAllSessions, useLinkToken } from '#lib/server/auth';
import { hashPassword } from '#lib/server/crypto';
import { passwordProblem, str } from '#lib/server/validate';
import { audit } from '#lib/server/audit';
import type { Actions, PageServerLoad } from './$types';

export const load: PageServerLoad = ({ url }) => ({ token: str(url.searchParams.get('t'), 120) });

export const actions: Actions = {
	default: async ({ request, platform, locals, cookies }) => {
		const e = env(platform);
		const f = await request.formData();
		const token = str(f.get('token'), 120);
		const pw = typeof f.get('password') === 'string' ? (f.get('password') as string) : '';
		const pp = passwordProblem(pw);
		if (pp) return fail(400, { error: pp });
		const userId = await useLinkToken(e, 'reset_password', token);
		if (!userId) return fail(400, { error: 'Tautan sudah tidak berlaku. Minta tautan baru dari halaman lupa kata sandi.' });
		await e.DB.prepare('UPDATE users SET password_hash = ?, failed_logins = 0, locked_until = NULL, email_verified_at = COALESCE(email_verified_at, ?) WHERE id = ?')
			.bind(await hashPassword(pw), Date.now(), userId).run();
		await destroyAllSessions(e, userId);
		cookies.delete('__Host-sid', { path: '/' });
		await audit(e.DB, 'password.reset_done', { actor: userId, ip: locals.ip });
		redirect(303, '/masuk?reset=1');
	}
};
