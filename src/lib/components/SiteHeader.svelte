<script lang="ts">
	let { user = null, landing = false }: { user?: SessionUser | null; landing?: boolean } = $props();
</script>

<a class="skip-link" href="#isi">Langsung ke isi</a>
<header class="nav">
	<a class="logo" href="/" style="color:inherit;text-decoration:none"><b>L</b>Lancar</a>
	{#if landing}
		<nav class="links" aria-label="Bagian halaman">
			<a href="#cara">Cara belajar</a><a href="#pemeran">Pemeran</a><a href="#level">Level</a><a href="#harga">Harga</a><a href="#tanya">Tanya jawab</a>
		</nav>
	{/if}
	<div class="row">
		{#if user}
			<a class="btn blue sm" href="/belajar">Lanjut belajar</a>
		{:else}
			<a class="btn line sm" href="/masuk">Masuk</a>
			<a class="btn blue sm" href="/tes-level">Cek level gratis</a>
		{/if}
	</div>
</header>
