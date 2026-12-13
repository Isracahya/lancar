import { error, json } from '@sveltejs/kit';
import { env } from '#lib/server/env';
import { anonId } from '#lib/server/auth';
import { hit } from '#lib/server/ratelimit';
import { anonHash, ownsAttempt, question, type AttemptRow } from '#lib/server/placement';
import { assessPronunciation, checkWav, MAX_WAV_BYTES, speakingScore } from '#lib/server/azure';
import { newId } from '#lib/server/crypto';
import type { RequestHandler } from './$types';

export const POST: RequestHandler = async ({ platform, params, locals, cookies, request }) => {
	const e = env(platform);
	const origin = request.headers.get('origin');
	if (!origin || origin !== new URL(request.url).origin) error(403);
	if ((request.headers.get('content-type') ?? '') !== 'audio/wav') error(415);
	const len = Number(request.headers.get('content-length') ?? '0');
	if (len > MAX_WAV_BYTES) error(413, 'Rekaman terlalu panjang.');

	const a = await e.DB.prepare('SELECT * FROM test_attempts WHERE id = ?').bind(params.id).first<AttemptRow>();
	const h = await anonHash(e, anonId(cookies, false));
	if (!a || a.status !== 'in_progress' || !ownsAttempt(a, locals.user?.id ?? null, h)) error(404);
	const rl = await hit(e.KV, 'speak_user', a.id);
	if (!rl.ok) error(429, 'Terlalu banyak rekaman. Tunggu sebentar.');

	const ids = JSON.parse(a.question_ids) as string[];
	const qid = new URL(request.url).searchParams.get('qid') ?? '';
	const q = question(qid);
	if (!q || q.skill !== 'speaking' || ids[a.position] !== qid) error(409, 'Soal sudah berganti. Muat ulang halaman.');

	const buf = await request.arrayBuffer();
	const chk = checkWav(buf);
	if (!chk.ok) error(400, chk.reason);

	const r = await assessPronunciation(e, buf);
	const words = r?.text ? r.text.split(/\s+/).filter(Boolean).length : 0;
	const score = r ? speakingScore(r.score, words, q.min_seconds ?? 20) : 0;

	const speaking = JSON.parse(a.speaking) as Record<string, number>;
	speaking[qid] = score;
	const res = await e.DB.prepare('UPDATE test_attempts SET speaking = ?, position = position + 1 WHERE id = ? AND position = ?')
		.bind(JSON.stringify(speaking), a.id, a.position).run();
	await e.DB.prepare('INSERT INTO usage_events (id, user_id, kind, amount, cost_micro_usd, created_at) VALUES (?,?,?,?,?,?)')
		.bind(newId(), a.user_id, 'pron_placement_sec', Math.round(chk.seconds), Math.round((chk.seconds / 3600) * 1.3 * 1e6), Date.now()).run();

	return json({ ok: res.meta.changes === 1, heard: r !== null, done: a.position + 1 >= ids.length });
};
