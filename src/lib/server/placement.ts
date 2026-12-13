import set1 from '../../../content/placement/set-1.json';
import set2 from '../../../content/placement/set-2.json';
import set3 from '../../../content/placement/set-3.json';
import { scorePlacement, scoredSkill, type Band, type PlacementResult, type ScorableQuestion, type ScoredSkill, type Skill } from '#lib/scoring';
import { hmac, newId, randomToken } from './crypto';

type Env = App.Platform['env'];

export interface RawQuestion extends ScorableQuestion {
	q?: string;
	prompt?: string;
	passage?: string;
	options?: string[];
	script?: string;
	dialogue?: { s: string; t: string }[];
	plays?: number;
	min_seconds?: number;
}

interface RawSet {
	set: number | string;
	questions: RawQuestion[];
}

export const SETS: Record<string, RawSet> = {
	'1': set1 as unknown as RawSet,
	'2': set2 as unknown as RawSet,
	'3': set3 as unknown as RawSet
};

const byId = new Map<string, RawQuestion>();
for (const s of Object.values(SETS)) for (const q of s.questions) byId.set(q.id, q);

export function question(id: string): RawQuestion | undefined {
	return byId.get(id);
}

/** Yang boleh dilihat browser: tanpa kunci jawaban, tanpa transkrip listening. */
export interface PublicQuestion {
	id: string;
	skill: Skill;
	band: Band;
	type: 'mcq' | 'typein' | 'open';
	q: string | null;
	prompt: string | null;
	passage: string | null;
	options: string[] | null;
	plays: number | null;
	minSeconds: number | null;
	audioUrl: string | null;
}

export function publicQuestion(q: RawQuestion, attemptId: string): PublicQuestion {
	return {
		id: q.id,
		skill: q.skill,
		band: q.band,
		type: q.type,
		q: q.q ?? null,
		prompt: q.prompt ?? null,
		passage: q.passage ?? null,
		options: q.options ?? null,
		plays: q.plays ?? null,
		minSeconds: q.min_seconds ?? null,
		audioUrl: q.skill === 'listening' ? `/api/tes/${attemptId}/audio/${q.id}` : null
	};
}

export const audioKey = (qid: string) => `audio/placement/${qid}.mp3`;

export const SKILL_LABEL: Record<ScoredSkill, string> = {
	grammar: 'Grammar',
	vocab_reading: 'Kosakata dan reading',
	listening: 'Listening',
	speaking: 'Speaking'
};

export interface AttemptRow {
	id: string;
	user_id: string | null;
	anon_hash: string | null;
	set_id: string;
	question_ids: string;
	skipped_skills: string;
	answers: string;
	speaking: string;
	position: number;
	status: 'in_progress' | 'finished' | 'abandoned';
	result: string | null;
	started_at: number;
	finished_at: number | null;
}

export async function anonHash(e: Env, anon: string | null) {
	return anon ? hmac(e.SESSION_PEPPER, `anon:${anon}`) : null;
}

export async function findOpenAttempt(e: Env, userId: string | null, anonH: string | null): Promise<AttemptRow | null> {
	const cutoff = Date.now() - 24 * 3600 * 1000;
	if (userId) {
		const r = await e.DB.prepare(
			`SELECT * FROM test_attempts WHERE kind = 'placement' AND user_id = ? AND status = 'in_progress' AND started_at > ?
			 ORDER BY started_at DESC LIMIT 1`
		).bind(userId, cutoff).first<AttemptRow>();
		if (r) return r;
	}
	if (anonH) {
		return e.DB.prepare(
			`SELECT * FROM test_attempts WHERE kind = 'placement' AND anon_hash = ? AND user_id IS NULL AND status = 'in_progress' AND started_at > ?
			 ORDER BY started_at DESC LIMIT 1`
		).bind(anonH, cutoff).first<AttemptRow>();
	}
	return null;
}

export function ownsAttempt(a: AttemptRow, userId: string | null, anonH: string | null): boolean {
	if (a.user_id) return a.user_id === userId;
	return !!anonH && a.anon_hash === anonH;
}

/** Pilih set yang belum pernah dipakai pengguna; cek audio listening tersedia di R2. */
export async function startAttempt(e: Env, userId: string | null, anonH: string | null): Promise<string> {
	let used: string[] = [];
	if (userId) {
		const rows = await e.DB.prepare(`SELECT set_id FROM test_attempts WHERE kind='placement' AND user_id = ?`).bind(userId).all<{ set_id: string }>();
		used = rows.results.map((r) => r.set_id);
	}
	const ids = Object.keys(SETS);
	const fresh = ids.filter((i) => !used.includes(i));
	const pool = fresh.length ? fresh : ids;
	const setId = pool[crypto.getRandomValues(new Uint32Array(1))[0] % pool.length];
	const qs = SETS[setId].questions;

	const skipped: ScoredSkill[] = [];
	const listening = qs.filter((q) => q.skill === 'listening');
	const heads = await Promise.all(listening.map((q) => e.R2.head(audioKey(q.id)).catch(() => null)));
	if (heads.some((h) => !h)) skipped.push('listening');
	if (!e.AZURE_SPEECH_KEY) skipped.push('speaking');

	const order = qs.filter((q) => !skipped.includes(scoredSkill(q.skill))).map((q) => q.id);
	const id = newId();
	await e.DB.prepare(
		`INSERT INTO test_attempts (id, kind, user_id, anon_hash, set_id, question_ids, skipped_skills, status, started_at)
		 VALUES (?, 'placement', ?, ?, ?, ?, ?, 'in_progress', ?)`
	).bind(id, userId, userId ? null : anonH, setId, JSON.stringify(order), JSON.stringify(skipped), Date.now()).run();
	return id;
}

export function computeResult(a: AttemptRow): PlacementResult {
	const qs = SETS[a.set_id].questions;
	return scorePlacement(qs, JSON.parse(a.answers), JSON.parse(a.speaking), JSON.parse(a.skipped_skills));
}

const CERT_ALPHABET = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
export function certCode(): string {
	const b = crypto.getRandomValues(new Uint8Array(8));
	let s = '';
	for (const x of b) s += CERT_ALPHABET[x % 32];
	return `LCR-${s.slice(0, 4)}-${s.slice(4)}`;
}

/** Selesaikan tes milik pengguna: simpan level (tidak pernah turun) dan terbitkan sertifikat. */
export async function finalizeForUser(e: Env, a: AttemptRow, user: { id: string; name: string }) {
	const result = a.result ? (JSON.parse(a.result) as PlacementResult) : computeResult(a);
	const existing = await e.DB.prepare('SELECT code FROM certificates WHERE attempt_id = ?').bind(a.id).first<{ code: string }>();
	if (existing) return existing.code;
	const code = certCode();
	const skills = Object.fromEntries(Object.entries(result.skills).map(([k, v]) => [k, v.score]));
	const now = Date.now();
	await e.DB.batch([
		e.DB.prepare('UPDATE test_attempts SET user_id = ?, anon_hash = NULL WHERE id = ?').bind(user.id, a.id),
		e.DB.prepare('UPDATE users SET level = MAX(level, ?) WHERE id = ?').bind(result.level, user.id),
		e.DB.prepare(
			'INSERT INTO certificates (code, user_id, attempt_id, kind, name, level, cefr, skills, issued_at) VALUES (?,?,?,?,?,?,?,?,?)'
		).bind(code, user.id, a.id, 'placement', user.name, result.level, result.cefr, JSON.stringify(skills), now),
		...Object.entries(skills)
			.filter(([, v]) => v !== null)
			.map(([k, v]) => e.DB.prepare('INSERT INTO scores (user_id, skill, score, source, created_at) VALUES (?,?,?,?,?)').bind(user.id, k, v, 'placement', now))
	]);
	return code;
}

export { randomToken };
