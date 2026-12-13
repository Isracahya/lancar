import { describe, expect, it } from 'vitest';
import { priceOf, promoActive, rupiah } from '../src/lib/pricing';
import { scorePlacement, levelFromScore, type ScorableQuestion } from '../src/lib/scoring';
import { checkWav, speakingScore } from '../src/lib/server/azure';
import { encodeWav, downsample } from '../src/lib/recorder';
import set1 from '../content/placement/set-1.json';

describe('harga', () => {
	it('promo berlaku sampai 31 Januari 2027 WIB', () => {
		expect(promoActive(new Date('2027-01-31T23:00:00+07:00'))).toBe(true);
		expect(promoActive(new Date('2027-02-01T00:00:01+07:00'))).toBe(false);
	});
	it('harga coret sesuai model v3 lalu otomatis kembali normal', () => {
		const d = new Date('2026-12-20T10:00:00+07:00');
		expect(priceOf('premium', d)).toEqual({ price: 39000, strike: 55900, discountPct: 30 });
		expect(priceOf('ai_exam', d)).toEqual({ price: 74900, strike: 93900, discountPct: 20 });
		expect(priceOf('fast20', d)).toEqual({ price: 25900, strike: null, discountPct: null });
		expect(priceOf('premium', new Date('2027-03-01'))).toEqual({ price: 55900, strike: null, discountPct: null });
	});
	it('format rupiah', () => expect(rupiah(39000)).toBe('Rp39.000'));
});

describe('tes level', () => {
	const qs = (set1 as { questions: (ScorableQuestion & { options?: string[] })[] }).questions;
	const all = (pick: (q: ScorableQuestion) => number | null) => Object.fromEntries(qs.map((q) => [q.id, pick(q)]));

	it('semua benar tanpa speaking dan listening → level tinggi, dua skill dilewati', () => {
		const r = scorePlacement(qs, all((q) => q.answer as number), {}, ['listening', 'speaking']);
		expect(r.skippedSkills.sort()).toEqual(['listening', 'speaking']);
		expect(r.level).toBeGreaterThanOrEqual(14);
	});
	it('menebak tidak lebih baik daripada "belum tahu"', () => {
		const wrong = scorePlacement(qs, all((q) => ((q.answer as number) + 1) % 4), {}, ['listening', 'speaking']);
		const dunno = scorePlacement(qs, all(() => null), {}, ['listening', 'speaking']);
		expect(wrong.overall).toBeLessThanOrEqual(dunno.overall);
		expect(dunno.level).toBe(1);
	});
	it('batas skor ke level', () => {
		expect(levelFromScore(0)).toBe(1);
		expect(levelFromScore(38)).toBe(6);
		expect(levelFromScore(100)).toBe(16);
	});
	it('skor speaking memotong jawaban yang terlalu pendek', () => {
		expect(speakingScore(90, 30, 20)).toBe(90);
		expect(speakingScore(90, 3, 20)).toBeLessThan(15);
	});
});

describe('audio', () => {
	it('WAV dari perekam lolos pengecekan server', async () => {
		const blob = encodeWav(downsample(new Float32Array(48000), 48000, 16000), 16000);
		const r = checkWav(await blob.arrayBuffer());
		expect(r.ok).toBe(true);
		if (r.ok) expect(r.seconds).toBeCloseTo(1, 1);
	});
	it('menolak file yang bukan WAV 16 kHz', async () => {
		expect(checkWav(new TextEncoder().encode('bukan audio sama sekali, hanya teks panjang sekali').buffer).ok).toBe(false);
		const blob = encodeWav(new Float32Array(1000), 44100);
		expect(checkWav(await blob.arrayBuffer()).ok).toBe(false);
	});
});
