import { error, fail, redirect } from '@sveltejs/kit';
import { env } from '#lib/server/env';
import { anonId } from '#lib/server/auth';
import { hit } from '#lib/server/ratelimit';
import { track } from '#lib/server/audit';
import { anonHash, computeResult, finalizeForUser, findOpenAttempt, publicQuestion, question, startAttempt, type AttemptRow } from '#lib/server/placement';
import { scoredSkill, type ScoredSkill } from '#lib/scoring';
import type { Actions, PageServerLoad } from './$types';

async function current(e: App.Platform['env'], locals: App.Locals, cookies: import('@sveltejs/kit').Cookies) {
	const h = await anonHash(e, anonId(cookies, false));
	return findOpenAttempt(e, locals.user?.id ?? null, h);
}

async function finish(e: App.Platform['env'], a: AttemptRow, locals: App.Locals): Promise<never> {
	const fresh = await e.DB.prepare('SELECT * FROM test_attempts WHERE id = ?').bind(a.id).first<AttemptRow>();
	const result = computeResult(fresh!);
	await e.DB.prepare(`UPDATE test_attempts SET status='finished', result = ?, finished_at = ? WHERE id = ? AND status='in_progress'`)
		.bind(JSON.stringify(result), Date.now(), a.id).run();
	await track(e.DB, 'placement_finished', { user: locals.user?.id, props: { level: result.level } });
	if (locals.user) {
		await finalizeForUser(e, { ...fresh!, result: JSON.stringify(result) }, locals.user);
		redirect(303, `/tes-level/hasil/${a.id}`);
	}
	redirect(303, `/daftar?lanjut=${encodeURIComponent('/tes-level')}&tes=selesai`);
}

export const load: PageServerLoad = async ({ platform, locals, cookies }) => {
	const e = env(platform);
	const h = await anonHash(e, anonId(cookies, false));
	const a = await findOpenAttempt(e, locals.user?.id ?? null, h);
	if (!a) return { attempt: null };
	const ids = JSON.parse(a.question_ids) as string[];
	if (a.position >= ids.length) await finish(e, a, locals);
	const q = question(ids[a.position]);
	if (!q) error(500, 'Soal tidak ditemukan.');
	return {
		attempt: {
			id: a.id,
			position: a.position,
			total: ids.length,
			skipped: JSON.parse(a.skipped_skills) as ScoredSkill[],
			question: publicQuestion(q, a.id)
		}
	};
};

export const actions: Actions = {
	start: async ({ platform, locals, cookies }) => {
		const e = env(platform);
		const rl = await hit(e.KV, 'test_start_ip', locals.ip);
		if (!rl.ok) return fail(429, { error: 'Terlalu sering memulai tes dari jaringan ini. Coba lagi nanti.' });
		if (await current(e, locals, cookies)) return {};
		const h = locals.user ? null : await anonHash(e, anonId(cookies, true));
		await startAttempt(e, locals.user?.id ?? null, h);
		await track(e.DB, 'placement_started', { user: locals.user?.id });
		return {};
	},

	answer: async ({ request, platform, locals, cookies }) => {
		const e = env(platform);
		const a = await current(e, locals, cookies);
		if (!a) return fail(400, { error: 'Tes tidak ditemukan. Mulai ulang ya.' });
		const f = await request.formData();
		const ids = JSON.parse(a.question_ids) as string[];
		const qid = String(f.get('qid') ?? '');
		if (qid !== ids[a.position]) return {}; // tombol ditekan dua kali atau tab lama: abaikan
		const q = question(qid)!;
		if (q.type !== 'mcq') return fail(400, { error: 'Soal ini dijawab dengan rekaman.' });
		const raw = f.get('choice');
		const n = raw === 'skip' ? null : Number(raw);
		const answers = JSON.parse(a.answers) as Record<string, number | null>;
		answers[qid] = n !== null && Number.isInteger(n) && n >= 0 && n < (q.options?.length ?? 0) ? n : null;
		const res = await e.DB.prepare(`UPDATE test_attempts SET answers = ?, position = position + 1 WHERE id = ? AND position = ?`)
			.bind(JSON.stringify(answers), a.id, a.position).run();
		if (res.meta.changes === 1 && a.position + 1 >= ids.length) await finish(e, a, locals);
		return {};
	},

	/** Mikrofon tidak diizinkan atau pengguna memilih tidak merekam: semua soal speaking dilewati. */
	noMic: async ({ platform, locals, cookies }) => {
		const e = env(platform);
		const a = await current(e, locals, cookies);
		if (!a) return {};
		const ids = JSON.parse(a.question_ids) as string[];
		const done = ids.slice(0, a.position);
		const rest = ids.slice(a.position).filter((id) => scoredSkill(question(id)!.skill) !== 'speaking');
		const skipped = new Set(JSON.parse(a.skipped_skills) as string[]);
		skipped.add('speaking');
		await e.DB.prepare('UPDATE test_attempts SET question_ids = ?, skipped_skills = ? WHERE id = ?')
			.bind(JSON.stringify([...done, ...rest]), JSON.stringify([...skipped]), a.id).run();
		if (rest.length === 0) await finish(e, { ...a, question_ids: JSON.stringify(done) }, locals);
		return {};
	},

	quit: async ({ platform, locals, cookies }) => {
		const e = env(platform);
		const a = await current(e, locals, cookies);
		if (a) await e.DB.prepare(`UPDATE test_attempts SET status='abandoned' WHERE id = ?`).bind(a.id).run();
		return {};
	}
};
