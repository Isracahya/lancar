// Penilaian pengucapan Azure Speech (REST short audio). Audio diterima sebagai WAV PCM 16 kHz mono 16-bit,
// dinilai, lalu dibuang. Tidak ada rekaman yang disimpan.

type Env = App.Platform['env'];

export interface PronunciationResult {
	score: number;
	accuracy: number | null;
	fluency: number | null;
	completeness: number | null;
	prosody: number | null;
	text: string;
}

export const MAX_WAV_BYTES = 2_600_000; // sekitar 80 detik

/** Pastikan benar WAV PCM 16 kHz mono 16-bit, bukan file lain yang diberi nama .wav. */
export function checkWav(buf: ArrayBuffer): { ok: true; seconds: number } | { ok: false; reason: string } {
	if (buf.byteLength < 44) return { ok: false, reason: 'Rekaman terlalu pendek.' };
	if (buf.byteLength > MAX_WAV_BYTES) return { ok: false, reason: 'Rekaman terlalu panjang.' };
	const v = new DataView(buf);
	const tag = (o: number) => String.fromCharCode(v.getUint8(o), v.getUint8(o + 1), v.getUint8(o + 2), v.getUint8(o + 3));
	if (tag(0) !== 'RIFF' || tag(8) !== 'WAVE' || tag(12) !== 'fmt ') return { ok: false, reason: 'Format rekaman tidak dikenal.' };
	const fmt = v.getUint16(20, true);
	const ch = v.getUint16(22, true);
	const rate = v.getUint32(24, true);
	const bits = v.getUint16(34, true);
	if (fmt !== 1 || ch !== 1 || rate !== 16000 || bits !== 16) return { ok: false, reason: 'Format rekaman tidak sesuai.' };
	const seconds = (buf.byteLength - 44) / 32000;
	return { ok: true, seconds };
}

export async function assessPronunciation(e: Env, wav: ArrayBuffer, referenceText?: string): Promise<PronunciationResult | null> {
	const key = e.AZURE_SPEECH_KEY;
	const region = e.AZURE_SPEECH_REGION;
	if (!key || !region || !/^[a-z0-9]+$/.test(region)) return null;

	const config: Record<string, unknown> = {
		GradingSystem: 'HundredMark',
		Granularity: 'Word',
		Dimension: 'Comprehensive',
		EnableMiscue: Boolean(referenceText),
		EnableProsodyAssessment: 'True'
	};
	if (referenceText) config.ReferenceText = referenceText;

	const url = `https://${region}.stt.speech.microsoft.com/speech/recognition/conversation/cognitiveservices/v1?language=en-US&format=detailed`;
	try {
		const res = await fetch(url, {
			method: 'POST',
			headers: {
				'Ocp-Apim-Subscription-Key': key,
				'Content-Type': 'audio/wav; codecs=audio/pcm; samplerate=16000',
				Accept: 'application/json',
				'Pronunciation-Assessment': btoa(JSON.stringify(config))
			},
			body: wav,
			signal: AbortSignal.timeout(20000)
		});
		if (!res.ok) return null;
		const json = (await res.json()) as {
			RecognitionStatus?: string;
			NBest?: Array<Record<string, unknown> & { PronunciationAssessment?: Record<string, number>; Display?: string }>;
			DisplayText?: string;
		};
		if (json.RecognitionStatus !== 'Success' || !json.NBest?.length) return null;
		const best = json.NBest[0];
		const pa = (best.PronunciationAssessment ?? best) as Record<string, unknown>;
		const num = (x: unknown) => (typeof x === 'number' ? x : null);
		const score = num(pa.PronScore) ?? num(pa.AccuracyScore);
		if (score === null) return null;
		return {
			score,
			accuracy: num(pa.AccuracyScore),
			fluency: num(pa.FluencyScore),
			completeness: num(pa.CompletenessScore),
			prosody: num(pa.ProsodyScore),
			text: String(json.DisplayText ?? best.Display ?? '').slice(0, 2000)
		};
	} catch {
		return null;
	}
}

/**
 * Skor speaking untuk soal terbuka. Azure menilai pengucapan; supaya jawaban yang terlalu pendek tidak dapat
 * nilai tinggi, skor dikalikan dengan seberapa banyak kata yang diucapkan dibanding target dari min_seconds.
 */
export function speakingScore(pron: number, words: number, minSeconds: number): number {
	const target = Math.max(8, Math.round(minSeconds * 1.2));
	const coverage = Math.min(1, words / target);
	return Math.round(pron * coverage * 10) / 10;
}

