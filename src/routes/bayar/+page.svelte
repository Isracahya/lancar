<script lang="ts">
	import SiteHeader from '#lib/components/SiteHeader.svelte';
	import { rupiah } from '#lib/pricing';
	let { data } = $props();
</script>

<svelte:head><title>Pembayaran · Lancar</title><meta name="robots" content="noindex" /></svelte:head>
<SiteHeader user={data.user} />
<main class="band" id="isi">
	<div class="card formcard">
		<h1 style="font-size:30px">{data.plan.name}</h1>
		{#if data.price.strike}<p style="margin-top:12px"><s class="muted" style="text-decoration-color:var(--koreksi);text-decoration-thickness:2px">{rupiah(data.price.strike)}</s></p>{/if}
		<p><b style="font:700 44px/1.1 var(--f-judul);color:var(--tinta)">{rupiah(data.price.price)}</b> {#if data.plan.periodDays}<span class="muted">untuk {data.plan.periodDays} hari</span>{/if}</p>
		<div class="fix">
			<div class="hand">Belum dibuka</div>
			<p class="small" style="margin-top:4px">Pembayaran dibuka setelah masa beta. Selama beta, penguji dapat Premium gratis. Mau ikut? Hubungi kami di halaman bantuan.</p>
		</div>
		<a class="btn line" href="/bantuan">Ke halaman bantuan</a>
	</div>
</main>
