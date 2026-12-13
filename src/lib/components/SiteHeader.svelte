<script lang="ts">
	let { user = null, landing = false }: { user?: SessionUser | null; landing?: boolean } = $props();
</script>

<a class="skip-link" href="#isi">Langsung ke isi</a>
<header class="nav">
	<a class="logo" href="/" aria-label="Lancar, ke halaman depan">Lancar<i aria-hidden="true">.</i></a>
	{#if landing}
		<nav class="links" aria-label="Bagian halaman">
			<a href="#cara">Cara belajar</a><a href="#pemeran">Pemeran</a><a href="#level">Level</a><a href="#harga">Harga</a><a href="#tanya">Tanya jawab</a>
		</nav>
	{/if}
	<div class="row">
		{#if user}
			<a class="btn sm" href="/belajar">Lanjut belajar</a>
		{:else}
			<a class="btn line sm" href="/masuk">Masuk</a>
			<a class="btn sm" href="/tes-level">Cek level gratis</a>
		{/if}
	</div>
</header>
