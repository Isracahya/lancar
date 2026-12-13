<script lang="ts">
	import SiteHeader from './SiteHeader.svelte';
	import SiteFooter from './SiteFooter.svelte';
	let { title, user = null, children } = $props();
</script>

<svelte:head><title>{title} · Lancar</title></svelte:head>
<SiteHeader {user} />
<main class="band" id="isi">
	<article class="prose">
		<h1 style="font-size:36px">{title}</h1>
		<p class="tiny muted" style="margin-top:8px">Versi Desember 2026. Masih draf, diperiksa dulu sebelum peluncuran.</p>
		{@render children()}
	</article>
</main>
<SiteFooter />
