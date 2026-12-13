<script lang="ts">
	import SiteHeader from '#lib/components/SiteHeader.svelte';
	import SiteFooter from '#lib/components/SiteFooter.svelte';
	import Pricing from '#lib/components/Pricing.svelte';
	let { data } = $props();
</script>

<svelte:head><title>Harga · Lancar</title><meta name="description" content="Mulai gratis. Premium mulai Rp39.000 per bulan saat promo pembukaan. Bayar pakai QRIS, e-wallet, atau virtual account." /></svelte:head>
<SiteHeader user={data.user} />
<main class="band" id="isi"><div class="wrap">
	<h1 style="text-align:center">Mulai gratis. Bayar kalau sudah merasa cocok.</h1>
	<Pricing prices={data.prices} />
	<p class="small muted" style="text-align:center;margin-top:10px">Pembelian pertama bisa refund penuh dalam 7 hari. <a href="/refund">Baca kebijakan refund</a>.</p>
</div></main>
<SiteFooter />
