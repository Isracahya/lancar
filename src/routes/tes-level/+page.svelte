<script lang="ts">
	import { enhance } from '$app/forms';
	import { invalidateAll } from '$app/navigation';
	import SiteHeader from '#lib/components/SiteHeader.svelte';
	import { startRecording, type Recording } from '#lib/recorder';

	let { data, form } = $props();

	const SKILL: Record<string, string> = {
		grammar: 'Grammar',
		vocabulary: 'Kosakata',
		reading: 'Reading',
		listening: 'Listening',
		speaking: 'Speaking'
	};

	let busy = $state(false);
	let rec: Recording | null = $state(null);
	let recSec = $state(0);
	let recTimer: ReturnType<typeof setInterval> | undefined;
	let micMsg = $state('');
	let audioPlays = $state(0);

	const a = $derived(data.attempt);
	const q = $derived(a?.question);
	const pct = $derived(a ? Math.round((a.position / a.total) * 100) : 0);

	$effect(() => {
		// reset keadaan setiap ganti soal
		void q?.id;
		audioPlays = 0;
		micMsg = '';
	});

	async function record() {
		if (!a || !q) return;
		if (!rec) {
			try {
				rec = await startRecording();
				recSec = 0;
				recTimer = setInterval(() => {
					recSec++;
					if (recSec >= 90) void record();
				}, 1000);
				micMsg = 'Merekam... bicara saja dengan santai.';
			} catch {
				micMsg = 'Mikrofon tidak bisa dipakai. Izinkan mikrofon di pengaturan browser, atau lewati bagian speaking.';
			}
			return;
		}
		clearInterval(recTimer);
		const r = rec;
		rec = null;
		busy = true;
		micMsg = 'Rekaman diterima, sedang dinilai...';
		try {
			const wav = await r.stop();
			const res = await fetch(`/api/tes/${a.id}/bicara?qid=${encodeURIComponent(q.id)}`, {
				method: 'POST',
				headers: { 'Content-Type': 'audio/wav' },
				body: wav
			});
			if (!res.ok) {
				const j = (await res.json().catch(() => ({}))) as { message?: string };
				micMsg = j.message ?? 'Rekaman gagal dikirim. Coba lagi.';
				return;
			}
			// Kalau ini soal terakhir, load di server menyelesaikan tes dan mengarahkan ke hasil.
			await invalidateAll();
		} finally {
			busy = false;
		}
	}

	const formError = $derived((form as { error?: string } | null)?.error);
	const minLabel = $derived(q?.minSeconds ? `Jawab minimal ${q.minSeconds} detik.` : '');
</script>

<svelte:head><title>Tes level gratis · Lancar</title><meta name="description" content="Tes level English gratis sekitar 15 menit: grammar, kosakata, reading, listening, dan speaking. Hasilnya level CEFR dan sertifikat." /></svelte:head>
<SiteHeader user={data.user} />

<main class="band" id="isi"><div class="narrow">
	{#if !a}
		<div class="card">
			<h1 style="font-size:40px">Tes level English</h1>
			<p class="hand" style="margin-top:6px">gratis, sekitar 15 menit</p>
			<p class="muted" style="margin-top:10px">30 soal grammar, kosakata, reading, listening, dan 5 pertanyaan yang dijawab dengan suara. Soalnya makin lama makin sulit. Kalau tidak tahu, pilih "Belum tahu" saja; menebak tidak membantu nilaimu.</p>
			<ul class="small" style="margin:14px 0;padding-left:20px;display:grid;gap:6px">
				<li>Siapkan tempat yang cukup tenang dan headset kalau ada.</li>
				<li>Rekaman suara dinilai lalu langsung dihapus. Yang disimpan hanya skornya.</li>
				<li>Hasil tes ulang tidak pernah menurunkan levelmu.</li>
			</ul>
			{#if formError}<p class="err" role="alert">{formError}</p>{/if}
			<form method="POST" action="?/start" use:enhance={() => { busy = true; return async ({ update }) => { await update(); busy = false; }; }}>
				<button class="btn blue" disabled={busy}>Mulai tes</button>
			</form>
		</div>
	{:else if q}
		<div class="row" style="justify-content:space-between">
			<h1 style="font-size:28px">Tes level</h1>
			<form method="POST" action="?/quit" use:enhance><button class="btn line sm">Berhenti</button></form>
		</div>
		<div class="bar" style="margin:16px 0" role="progressbar" aria-valuenow={pct} aria-valuemin="0" aria-valuemax="100" aria-label="Progres tes"><i style="width:{pct}%"></i></div>
		{#if a.skipped.length}
			<p class="tiny muted" style="margin-bottom:10px">
				Bagian {a.skipped.map((s) => (s === 'listening' ? 'listening' : 'speaking')).join(' dan ')} belum tersedia di tes ini, jadi hasilmu dihitung dari bagian lain.
			</p>
		{/if}

		<div class="card">
			<p class="small muted">Soal {a.position + 1} dari {a.total}, <b style="color:var(--tinta)">{SKILL[q.skill]}</b></p>

			{#if q.passage}
				<div class="sheet" style="margin-top:14px;padding:16px 16px 16px 40px"><p style="line-height:34px">{q.passage}</p></div>
			{/if}

			{#if q.audioUrl}
				<div style="margin-top:14px">
					<audio controls preload="none" src={q.audioUrl} onplay={() => audioPlays++} style="width:100%"></audio>
					<p class="tiny muted">Audio bisa diputar {q.plays ?? 2} kali.</p>
				</div>
			{/if}

			{#if q.type === 'mcq'}
				<p style="font-size:19px;margin:14px 0">{q.q}</p>
				<form method="POST" action="?/answer" use:enhance={() => { busy = true; return async ({ update }) => { await update(); busy = false; }; }}>
					<input type="hidden" name="qid" value={q.id} />
					<div class="opts">
						{#each q.options ?? [] as o, i (i)}
							<button class="opt" name="choice" value={i} disabled={busy}><b>{String.fromCharCode(65 + i)}</b>{o}</button>
						{/each}
					</div>
					<button class="btn line sm" name="choice" value="skip" style="margin-top:12px" disabled={busy}>Belum tahu</button>
				</form>
			{:else}
				<p style="font-size:19px;margin:14px 0">{q.prompt}</p>
				<p class="small muted">{minLabel} Tekan sekali untuk mulai, sekali lagi untuk berhenti.</p>
				<div class="row" style="margin-top:14px">
					<button class="mic" class:rec={!!rec} onclick={record} disabled={busy} aria-pressed={!!rec}>{rec ? `Stop ${recSec}s` : 'Rekam'}</button>
					<p class="small muted" style="flex:1" aria-live="polite">{micMsg}</p>
				</div>
				<form method="POST" action="?/noMic" use:enhance style="margin-top:14px">
					<button class="btn line sm" disabled={busy || !!rec}>Tidak bisa merekam, lewati semua soal speaking</button>
				</form>
			{/if}
			{#if formError}<p class="err" role="alert">{formError}</p>{/if}
		</div>
	{/if}
</div></main>
