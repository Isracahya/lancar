<script lang="ts">
	import SiteHeader from '#lib/components/SiteHeader.svelte';
	let { data } = $props();
	const LABEL: Record<string, string> = { listening: 'Listening', vocab_reading: 'Reading', grammar: 'Grammar', speaking: 'Speaking' };
	const date = (t: number) => new Date(t).toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'Asia/Jakarta' });
</script>

<svelte:head>
	<title>{data.cert ? `Sertifikat ${data.cert.name}` : 'Sertifikat tidak ditemukan'} · Lancar</title>
	<meta name="robots" content="noindex" />
</svelte:head>
<SiteHeader user={data.user} />
<main class="band" id="isi"><div class="narrow">
	{#if data.cert}
		{#if data.cert.revoked_at}
			<p class="err" role="alert" style="margin-bottom:12px">Sertifikat ini sudah dicabut dan tidak berlaku lagi.</p>
		{:else}
			<p class="okmsg" style="margin-bottom:12px">✓ Sertifikat ini asli dan tercatat di sistem kami.</p>
		{/if}
		<div class="cert">
			<div class="row" style="justify-content:space-between">
				<div><div class="tiny muted">{data.cert.kind === 'placement' ? 'Sertifikat tes level' : 'Sertifikat naik level'}</div><b style="font:650 20px 'Fraunces Variable',serif">Lancar</b></div>
				<div class="stamp">{data.cert.cefr}<br />Level {data.cert.level}</div>
			</div>
			<p class="tiny muted" style="margin-top:18px">Diberikan kepada</p>
			<h1 style="font-size:30px;margin-top:2px">{data.cert.name}</h1>
			<div class="sk">
				{#each ['listening', 'vocab_reading', 'grammar', 'speaking'] as k (k)}
					<div>{LABEL[k]}<b>{data.cert.skills[k] == null ? '–' : Math.round(data.cert.skills[k] as number)}</b></div>
				{/each}
			</div>
			<div class="row" style="justify-content:space-between"><span class="tiny">Kode cek {data.cert.code}, terbit {date(data.cert.issued_at)}</span><span class="tiny muted">Bukan pengganti IELTS atau TOEFL resmi</span></div>
		</div>
	{:else}
		<div class="card formcard">
			<h1 style="font-size:26px">Sertifikat tidak ditemukan</h1>
			<p class="muted" style="margin-top:8px">Kode <b>{data.code}</b> tidak tercatat. Periksa lagi penulisannya.</p>
			<a class="btn line" href="/sertifikat">Cek kode lain</a>
		</div>
	{/if}
</div></main>
