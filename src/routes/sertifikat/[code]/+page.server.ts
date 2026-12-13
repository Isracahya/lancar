import { env } from '#lib/server/env';
import type { PageServerLoad } from './$types';

export const load: PageServerLoad = async ({ platform, params, setHeaders }) => {
	const e = env(platform);
	const code = params.code.toUpperCase();
	setHeaders({ 'X-Robots-Tag': 'noindex' });
	if (!/^LCR-[A-Z0-9]{4}-[A-Z0-9]{4}$/.test(code)) return { cert: null, code };
	const c = await e.DB.prepare(
		`SELECT c.code, c.kind, c.name, c.level, c.cefr, c.skills, c.issued_at, c.revoked_at
		 FROM certificates c JOIN users u ON u.id = c.user_id WHERE c.code = ? AND u.deleted_at IS NULL`
	).bind(code).first<{ code: string; kind: string; name: string; level: number; cefr: string; skills: string; issued_at: number; revoked_at: number | null }>();
	if (!c) return { cert: null, code };
	return { code, cert: { ...c, skills: JSON.parse(c.skills) as Record<string, number | null> } };
};
