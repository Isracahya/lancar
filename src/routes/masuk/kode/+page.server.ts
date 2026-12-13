import { fail, redirect } from '@sveltejs/kit';
import { env } from '#lib/server/env';
import { clearPending, createSession, getPending, trustDevice, useCode } from '#lib/server/auth';
import { hit } from '#lib/server/ratelimit';
import { safeNext, str } from '#lib/server/validate';
import { audit } from '#lib/server/audit';
import { claimAnonPlacement } from '#lib/server/claim';
import type { Actions, PageServerLoad } from './$types';

export const load: PageServerLoad = async ({ platform, cookies, url }) => {
	const e = env(platform);
	if (!(await getPending(e, cookies))) redirect(303, '/masuk');
	return { next: safeNext(url.searchParams.get('lanjut')) };
};

export const actions: Actions = {
	default: async ({ request, platform, cookies, locals }) => {
		const e = env(platform);
		const p = await getPending(e, cookies);
		if (!p) redirect(303, '/masuk');
		const f = await request.formData();
		const code = str(f.get('code'), 10).replace(/\D/g, '');
		const rl = await hit(e.KV, 'otp_user', p.userId);
		if (!rl.ok) return fail(429, { error: 'Terlalu banyak percobaan. Masuk ulang untuk minta kode baru.' });
		if (code.length !== 6 || !(await useCode(e, p.userId, 'new_device', code, p.devId))) {
			await audit(e.DB, 'login.otp_fail', { actor: p.userId, ip: locals.ip });
			return fail(400, { error: 'Kodenya salah atau sudah kedaluwarsa.' });
		}
		await clearPending(e, cookies, p.key);
		await trustDevice(e, p.userId, p.devId, request.headers.get('user-agent') ?? '');
		await createSession(e, cookies, p.userId, p.devId, locals.ip, request.headers.get('user-agent') ?? '');
		await audit(e.DB, 'login.ok_new_device', { actor: p.userId, ip: locals.ip });
		const u = await e.DB.prepare('SELECT name FROM users WHERE id = ?').bind(p.userId).first<{ name: string }>();
		const claimed = await claimAnonPlacement(e, cookies, { id: p.userId, name: u?.name ?? '' });
		redirect(303, claimed ? `/tes-level/hasil/${claimed}` : safeNext(f.get('next') as string));
	}
};
