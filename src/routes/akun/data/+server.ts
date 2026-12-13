import { error } from '@sveltejs/kit';
import { env } from '#lib/server/env';
import { audit } from '#lib/server/audit';
import type { RequestHandler } from './$types';

// Unduh semua data pribadi milik pengguna (hak akses data, UU PDP).
export const GET: RequestHandler = async ({ platform, locals }) => {
	if (!locals.user) error(401);
	const e = env(platform);
	const id = locals.user.id;
	const q = (sql: string) => e.DB.prepare(sql).bind(id).all().then((r) => r.results);
	const data = {
		exported_at: new Date().toISOString(),
		user: await e.DB.prepare('SELECT id, email, name, goal, level, marketing_opt_in, terms_version, created_at, email_verified_at FROM users WHERE id = ?').bind(id).first(),
		devices: await q('SELECT label, trusted_at, created_at FROM devices WHERE user_id = ?'),
		sessions: await q('SELECT user_agent, ip, created_at, last_seen_at FROM sessions WHERE user_id = ?'),
		placement_tests: await q('SELECT id, set_id, status, result, started_at, finished_at FROM test_attempts WHERE user_id = ?'),
		certificates: await q('SELECT code, kind, name, level, cefr, skills, issued_at, revoked_at FROM certificates WHERE user_id = ?'),
		scores: await q('SELECT skill, score, source, created_at FROM scores WHERE user_id = ?'),
		subscriptions: await q('SELECT plan_id, starts_at, ends_at FROM subscriptions WHERE user_id = ?'),
		payments: await q('SELECT order_id, plan_id, amount, method, status, paid_at, refunded_at, created_at FROM payments WHERE user_id = ?'),
		vocabulary: await q('SELECT term, meaning, example, due_at, reps FROM srs_cards WHERE user_id = ?'),
		coach_reports: await q('SELECT week, body, created_at FROM coach_reports WHERE user_id = ?')
	};
	await audit(e.DB, 'user.export', { actor: id, ip: locals.ip });
	return new Response(JSON.stringify(data, null, 2), {
		headers: {
			'Content-Type': 'application/json; charset=utf-8',
			'Content-Disposition': 'attachment; filename="data-akun-lancar.json"',
			'Cache-Control': 'no-store'
		}
	});
};
