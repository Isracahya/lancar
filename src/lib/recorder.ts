// Rekam mikrofon di browser lalu ubah jadi WAV PCM 16 kHz mono 16-bit, format yang diminta penilai pengucapan.

export interface Recording {
	stop: () => Promise<Blob>;
	cancel: () => void;
}

export async function startRecording(): Promise<Recording> {
	const stream = await navigator.mediaDevices.getUserMedia({ audio: { channelCount: 1, echoCancellation: true, noiseSuppression: true } });
	const ctx = new AudioContext();
	const src = ctx.createMediaStreamSource(stream);
	// ScriptProcessor sudah usang tapi masih paling luas dukungannya di HP Android murah.
	const proc = ctx.createScriptProcessor(4096, 1, 1);
	const chunks: Float32Array[] = [];
	proc.onaudioprocess = (ev) => chunks.push(new Float32Array(ev.inputBuffer.getChannelData(0)));
	src.connect(proc);
	proc.connect(ctx.destination);

	const cleanup = () => {
		proc.disconnect();
		src.disconnect();
		stream.getTracks().forEach((t) => t.stop());
		void ctx.close();
	};

	return {
		cancel: cleanup,
		stop: async () => {
			const rate = ctx.sampleRate;
			cleanup();
			const total = chunks.reduce((n, c) => n + c.length, 0);
			const all = new Float32Array(total);
			let o = 0;
			for (const c of chunks) {
				all.set(c, o);
				o += c.length;
			}
			return encodeWav(downsample(all, rate, 16000), 16000);
		}
	};
}

export function downsample(input: Float32Array, from: number, to: number): Float32Array {
	if (from === to) return input;
	const ratio = from / to;
	const out = new Float32Array(Math.floor(input.length / ratio));
	for (let i = 0; i < out.length; i++) {
		const start = Math.floor(i * ratio);
		const end = Math.min(input.length, Math.floor((i + 1) * ratio));
		let sum = 0;
		for (let j = start; j < end; j++) sum += input[j];
		out[i] = sum / Math.max(1, end - start);
	}
	return out;
}

export function encodeWav(samples: Float32Array, rate: number): Blob {
	const buf = new ArrayBuffer(44 + samples.length * 2);
	const v = new DataView(buf);
	const w = (o: number, s: string) => [...s].forEach((c, i) => v.setUint8(o + i, c.charCodeAt(0)));
	w(0, 'RIFF');
	v.setUint32(4, 36 + samples.length * 2, true);
	w(8, 'WAVE');
	w(12, 'fmt ');
	v.setUint32(16, 16, true);
	v.setUint16(20, 1, true);
	v.setUint16(22, 1, true);
	v.setUint32(24, rate, true);
	v.setUint32(28, rate * 2, true);
	v.setUint16(32, 2, true);
	v.setUint16(34, 16, true);
	w(36, 'data');
	v.setUint32(40, samples.length * 2, true);
	for (let i = 0; i < samples.length; i++) {
		const s = Math.max(-1, Math.min(1, samples[i]));
		v.setInt16(44 + i * 2, s < 0 ? s * 0x8000 : s * 0x7fff, true);
	}
	return new Blob([buf], { type: 'audio/wav' });
}
