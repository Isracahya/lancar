<script lang="ts">
	import SiteHeader from '#lib/components/SiteHeader.svelte';
	let { data } = $props();
	const u = $derived(data.user!);
</script>

<svelte:head><title>Beranda · Lancar</title></svelte:head>
{#if !u.emailVerified}
	<div class="banner">Email belum diverifikasi. <a href="/verifikasi-email">Kirim ulang tautan verifikasi</a></div>
{/if}
<SiteHeader user={u} />
<main class="band" id="isi"><div class="wrap" style="max-width:900px">
	<p class="hand">Halo, {u.name.split(' ')[0]}!</p>
	<h1 style="font-size:34px">Level {u.level}</h1>
	<div class="grid" style="grid-template-columns:repeat(auto-fit,minmax(260px,1fr));margin-top:20px">
		{#if data.cert}
			<div class="card">
				<span class="pill">Sertifikat terakhir</span>
				<h3 style="margin-top:10px">{data.cert.cefr}, Level {data.cert.level}</h3>
				<a class="btn line sm" style="margin-top:12px" href="/sertifikat/{data.cert.code}">Lihat sertifikat</a>
			</div>
		{:else}
			<div class="card">
				<span class="pill">Langkah pertama</span>
				<h3 style="margin-top:10px">Cek levelmu dulu</h3>
				<p class="small muted" style="margin-top:6px">Supaya pelajarannya pas, tidak terlalu gampang dan tidak terlalu sulit.</p>
				<a class="btn blue sm" style="margin-top:12px" href="/tes-level">Mulai tes level</a>
			</div>
		{/if}
		<div class="card">
			<span class="pill">Segera</span>
			<h3 style="margin-top:10px">Pelajaran harian</h3>
			<p class="small muted" style="margin-top:6px">Pemutar pelajaran, kartu kosakata, dan latihan bicara sedang disiapkan untuk beta.</p>
		</div>
	</div>
	<div class="row" style="margin-top:24px">
		<a class="btn line sm" href="/akun">Akun</a>
		<form method="POST" action="/keluar"><button class="btn line sm">Keluar</button></form>
	</div>
</div></main>
