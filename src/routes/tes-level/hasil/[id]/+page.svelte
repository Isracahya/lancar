<script lang="ts">
	import SiteHeader from '#lib/components/SiteHeader.svelte';
	let { data } = $props();
	const r = $derived(data.result);
</script>

<svelte:head><title>Hasil tes level · Lancar</title><meta name="robots" content="noindex" /></svelte:head>
<SiteHeader user={data.user} />
<main class="band" id="isi"><div class="narrow">
	<div class="card">
		<span class="pill" style="background:var(--ok2);color:var(--ok)">Hasil tes</span>
		<h1 style="margin-top:10px;font-size:34px">Level kamu: {r.cefr}, Level {r.level}</h1>
		{#if data.currentLevel > r.level}
			<p class="small muted" style="margin-top:8px">Levelmu di akun tetap Level {data.currentLevel}, karena tes ulang tidak menurunkan level.</p>
		{/if}
		<div class="grid" style="grid-template-columns:repeat(auto-fit,minmax(130px,1fr));margin:16px 0">
			{#each r.skills as s (s.key)}
				<div class="card" style="padding:10px;text-align:center{s.low ? ';border-color:var(--red)' : ''}">
					<span class="tiny muted">{s.label}</span>
					<div style="font:650 26px 'Fraunces Variable',serif{s.low ? ';color:var(--red)' : ''}">{s.score === null ? '–' : Math.round(s.score)}</div>
					<span class="tiny muted">{s.score === null ? 'Belum dinilai' : s.note}</span>
				</div>
			{/each}
		</div>
		{#if r.weakest}
			<div class="fix" style="margin-top:0">
				<div class="hand">{r.weakest} paling rendah ({Math.round(r.weakestScore ?? 0)})</div>
				<p class="small" style="margin-top:4px">
					{r.gap ? 'Jaraknya cukup jauh dari skill lain. ' : ''}Minggu pertama kamu dapat latihan tambahan untuk bagian ini.
				</p>
			</div>
		{/if}
		<p class="tiny muted" style="margin-top:12px">Skor adalah perkiraan, bukan nilai ujian resmi. Angka 0 sampai 100 per skill.</p>
		<div class="row" style="margin-top:16px">
			<a class="btn blue" href="/belajar">Mulai belajar di Level {Math.max(r.level, data.currentLevel)}</a>
			{#if data.cert}<a class="btn line" href="/sertifikat/{data.cert}">Lihat sertifikat</a>{/if}
		</div>
	</div>
</div></main>
