import { env } from '#lib/server/env';
import type { PageServerLoad } from './$types';

export const load: PageServerLoad = async ({ platform, locals }) => {
	const e = env(platform);
	const u = locals.user!;
	const cert = await e.DB.prepare('SELECT code, cefr, level FROM certificates WHERE user_id = ? AND revoked_at IS NULL ORDER BY issued_at DESC LIMIT 1')
		.bind(u.id).first<{ code: string; cefr: string; level: number }>();
	return { cert };
};
