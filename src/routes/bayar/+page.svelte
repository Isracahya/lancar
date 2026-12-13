<script lang="ts">
	import SiteHeader from '#lib/components/SiteHeader.svelte';
	import { rupiah } from '#lib/pricing';
	let { data } = $props();
</script>

<svelte:head><title>Pembayaran · Lancar</title><meta name="robots" content="noindex" /></svelte:head>
<SiteHeader user={data.user} />
<main class="band" id="isi">
	<div class="card formcard">
		<span class="pill">Ringkasan</span>
		<h1 style="font-size:28px;margin-top:10px">{data.plan.name}</h1>
		{#if data.price.strike}<p class="old" style="margin-top:8px">{rupiah(data.price.strike)}</p>{/if}
		<p class="price">{rupiah(data.price.price)} {#if data.plan.periodDays}<small>/ {data.plan.periodDays} hari</small>{/if}</p>
		<div class="fix">
			<div class="hand">Belum dibuka</div>
			<p class="small" style="margin-top:4px">Pembayaran dibuka setelah masa beta. Selama beta, penguji dapat Premium gratis. Mau ikut? Hubungi kami di halaman bantuan.</p>
		</div>
		<a class="btn line" href="/bantuan">Ke halaman bantuan</a>
	</div>
</main>
