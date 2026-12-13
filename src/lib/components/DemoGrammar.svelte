<script lang="ts">
	import { onMount } from 'svelte';

	// Contoh koreksi yang sudah disiapkan. Tidak memanggil AI, jadi tidak ada biaya per pengunjung.
	const SAMPLES = [
		{
			label: 'Cerita kemarin',
			before: 'Yesterday I ',
			wrong: 'go',
			right: 'went',
			after: ' to the office by motorbike.',
			note: 'Ada "yesterday", pakai bentuk lampau!',
			why: 'Kejadian kemarin sudah selesai, jadi kata kerjanya pindah ke past tense.'
		},
		{
			label: 'Setuju di rapat',
			before: 'I ',
			wrong: 'am agree',
			right: 'agree',
			after: ' with your idea.',
			note: '"Agree" sudah kata kerja, buang "am"',
			why: 'Di bahasa Indonesia ada "saya setuju", tanpa "adalah". Di English juga begitu.'
		},
		{
			label: 'Soal makanan',
			before: 'She ',
			wrong: "don't",
			right: "doesn't",
			after: ' like spicy food.',
			note: 'She/he/it pakai "doesn\'t"',
			why: 'Subjek tunggal orang ketiga butuh "does", bentuk negatifnya "doesn\'t".'
		},
		{
			label: 'Pinjam charger',
			before: 'Can you ',
			wrong: 'borrow me',
			right: 'lend me',
			after: ' your charger?',
			note: 'Kamu yang dipinjami: "lend"',
			why: '"Borrow" artinya meminjam, "lend" artinya meminjamkan. Sering tertukar.'
		}
	];

	let pick = $state(0);
	let step = $state(0); // 0 kalimat, 1 coret, 2 tulisan guru, 3 versi benar
	let timers: ReturnType<typeof setTimeout>[] = [];
	let reduce = false;

	const s = $derived(SAMPLES[pick]);

	function play(i: number) {
		pick = i;
		timers.forEach(clearTimeout);
		if (reduce) {
			step = 3;
			return;
		}
		step = 0;
		timers = [
			setTimeout(() => (step = 1), 650),
			setTimeout(() => (step = 2), 1250),
			setTimeout(() => (step = 3), 2050)
		];
	}

	onMount(() => {
		reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
		play(0);
		return () => timers.forEach(clearTimeout);
	});
</script>

<div class="sheet ruled margined demo">
	<p class="who">Kalimatmu</p>
	<p class="line" aria-live="polite">
		{s.before}<span class="w" class:struck={step >= 1}>{s.wrong}<span class="ins hand" class:show={step >= 2} aria-hidden={step < 2}>{s.right}</span></span>{s.after}
	</p>
	<p class="hand note" class:show={step >= 2}>{s.note}</p>
	<p class="line fixed" class:show={step >= 3}>
		{s.before}<span class="hl" class:on={step >= 3}>{s.right}</span>{s.after}
	</p>
	<p class="small muted why" class:show={step >= 3}>{s.why}</p>

	<div class="choose" role="group" aria-label="Pilih contoh kalimat">
		{#each SAMPLES as x, i (x.label)}
			<button type="button" class:on={i === pick} aria-pressed={i === pick} onclick={() => play(i)}>{x.label}</button>
		{/each}
	</div>
	<p class="tiny muted foot">Contoh koreksi. Di aplikasi, yang dikoreksi adalah kalimat yang kamu ucapkan atau tulis sendiri.</p>
</div>

<style>
	.demo { padding-top: 22px; line-height: var(--baris); min-height: 420px; }
	.who { font-size: 14px; font-weight: 600; color: var(--pensil); line-height: var(--baris); }
	.line { font-size: clamp(19px, 2vw, 22px); line-height: var(--baris); padding-top: var(--baris); }
	.w { position: relative; white-space: nowrap; }
	.w::after {
		content: ''; position: absolute; left: -3px; right: -3px; top: 54%; height: 2.5px;
		background: var(--koreksi); border-radius: 2px; transform: scaleX(0); transform-origin: left;
		transition: transform 0.45s cubic-bezier(.6,.1,.3,1);
	}
	.w.struck::after { transform: scaleX(1) rotate(-2deg); }
	.ins {
		position: absolute; left: 50%; bottom: 72%; transform: translate(-50%, 6px) rotate(-3deg);
		font-size: 27px; white-space: nowrap; opacity: 0; transition: opacity 0.35s, transform 0.35s;
	}
	.ins.show { opacity: 1; transform: translate(-50%, 0) rotate(-3deg); }
	.note { opacity: 0; transform: rotate(-1.5deg); transition: opacity 0.4s; min-height: var(--baris); line-height: var(--baris); }
	.note.show { opacity: 1; }
	.fixed, .why { opacity: 0; transition: opacity 0.4s; }
	.fixed.show, .why.show { opacity: 1; }
	.fixed { padding-top: 0; }
	.why { line-height: var(--baris); max-width: 36em; }
	.hl { background-image: linear-gradient(var(--stabilo), var(--stabilo)); background-repeat: no-repeat; background-position: 0 85%; background-size: 0% 45%; transition: background-size 0.5s ease; font-weight: 600; padding: 0 2px; }
	.hl.on { background-size: 100% 45%; }
	.choose { display: flex; flex-wrap: wrap; gap: 8px; margin-top: calc(var(--baris) / 2 + 4px); }
	.choose button {
		border: 1.5px solid var(--garis); background: var(--kertas); color: var(--arang);
		border-radius: 999px; padding: 6px 14px; font: 500 14.5px var(--f-isi); cursor: pointer; line-height: 1.3;
	}
	.choose button:hover { border-color: var(--tinta); }
	.choose button.on { border-color: var(--tinta); color: var(--tinta); font-weight: 600; }
	.foot { line-height: 1.5; margin-top: 14px; }
</style>
