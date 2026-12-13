import { error } from '@sveltejs/kit';
import { env } from '#lib/server/env';
import { SKILL_LABEL, type AttemptRow } from '#lib/server/placement';
import type { PlacementResult, ScoredSkill } from '#lib/scoring';
import type { PageServerLoad } from './$types';

const NOTE: Record<ScoredSkill, string> = {
	grammar: 'Struktur kalimat dan tenses.',
	vocab_reading: 'Kosakata dan memahami bacaan.',
	listening: 'Menangkap isi percakapan.',
	speaking: 'Pengucapan dan kelancaran.'
};

export const load: PageServerLoad = async ({ platform, params, locals }) => {
	const e = env(platform);
	if (!locals.user) error(404);
	const a = await e.DB.prepare(`SELECT * FROM test_attempts WHERE id = ? AND user_id = ? AND status = 'finished'`)
		.bind(params.id, locals.user.id).first<AttemptRow>();
	if (!a?.result) error(404);
	const r = JSON.parse(a.result) as PlacementResult;
	const cert = await e.DB.prepare('SELECT code FROM certificates WHERE attempt_id = ?').bind(a.id).first<{ code: string }>();
	return {
		result: {
			level: r.level,
			cefr: r.cefr,
			overall: r.overall,
			weakest: r.weakestSkill ? SKILL_LABEL[r.weakestSkill] : null,
			weakestScore: r.weakestSkill ? r.skills[r.weakestSkill].score : null,
			gap: r.skillGapWarning,
			skills: (Object.keys(r.skills) as ScoredSkill[]).map((k) => ({
				key: k, label: SKILL_LABEL[k], score: r.skills[k].score, note: NOTE[k], low: k === r.weakestSkill
			}))
		},
		currentLevel: locals.user.level,
		cert: cert?.code ?? null
	};
};
