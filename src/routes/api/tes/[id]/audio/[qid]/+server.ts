import { error } from '@sveltejs/kit';
import { env } from '#lib/server/env';
import { anonId } from '#lib/server/auth';
import { anonHash, audioKey, ownsAttempt, question, type AttemptRow } from '#lib/server/placement';
import type { RequestHandler } from './$types';

// Audio listening hanya untuk pemilik tes yang sedang di soal itu, dan dibatasi jumlah putarnya.
export const GET: RequestHandler = async ({ platform, params, locals, cookies }) => {
	const e = env(platform);
	const a = await e.DB.prepare('SELECT * FROM test_attempts WHERE id = ?').bind(params.id).first<AttemptRow>();
	const h = await anonHash(e, anonId(cookies, false));
	if (!a || a.status !== 'in_progress' || !ownsAttempt(a, locals.user?.id ?? null, h)) error(404);
	const ids = JSON.parse(a.question_ids) as string[];
	const q = question(params.qid);
	if (!q || q.skill !== 'listening' || ids[a.position] !== q.id) error(404);

	const playsKey = `plays:${a.id}:${q.id}`;
	const plays = Number((await e.KV.get(playsKey)) ?? '0');
	if (plays >= (q.plays ?? 2)) error(429, 'Audio sudah diputar maksimal.');
	await e.KV.put(playsKey, String(plays + 1), { expirationTtl: 86400 });

	const obj = await e.R2.get(audioKey(q.id));
	if (!obj) error(404);
	return new Response(obj.body, {
		headers: { 'Content-Type': 'audio/mpeg', 'Cache-Control': 'private, no-store', 'Content-Length': String(obj.size) }
	});
};
