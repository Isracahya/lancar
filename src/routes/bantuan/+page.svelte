<script lang="ts">
	import SiteHeader from '#lib/components/SiteHeader.svelte';
	import SiteFooter from '#lib/components/SiteFooter.svelte';
	import { FAQ } from '#lib/data/landing';
	let { data } = $props();
	// Nomor WhatsApp CS diisi setelah nomornya siap (tahap 0).
	const WA = '';
</script>

<svelte:head><title>Bantuan · Lancar</title></svelte:head>
<SiteHeader user={data.user} />
<main class="band" id="isi"><div class="narrow">
	<h1 style="font-size:34px">Bantuan</h1>
	<div class="card" style="margin-top:18px">
		<h2 style="font-size:22px">Chat dengan CS</h2>
		<p class="muted small" style="margin-top:8px">Dijawab manusia, Senin sampai Sabtu 09.00 sampai 20.00 WIB. CS tidak pernah meminta kata sandi atau kode masuk.</p>
		{#if WA}
			<a class="btn blue" style="margin-top:12px" href="https://wa.me/{WA}" rel="noopener" target="_blank">Buka WhatsApp</a>
		{:else}
			<p class="small" style="margin-top:12px"><b>Nomor WhatsApp CS segera diumumkan.</b></p>
		{/if}
	</div>
	<div class="faq">
		{#each FAQ as [q, a] (q)}<details><summary>{q}</summary><p>{a}</p></details>{/each}
		<details><summary>Sudah bayar tapi paket belum aktif</summary><p>Biasanya aktif dalam 1 menit. Kalau lewat 10 menit, kirim bukti bayar ke WhatsApp CS.</p></details>
		<details><summary>Berhenti langganan</summary><p>Langganan tidak diperpanjang otomatis. Paket tetap aktif sampai akhir periode yang sudah dibayar.</p></details>
	</div>
</div></main>
<SiteFooter />
