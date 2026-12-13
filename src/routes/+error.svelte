<script lang="ts">
	import { page } from '$app/state';
</script>

<svelte:head><title>{page.status} · Lancar</title></svelte:head>
<main class="band" id="isi">
	<div class="card formcard" style="text-align:center">
		<p class="hand">Ups</p>
		<h1 style="font-size:30px;margin-top:6px">{page.status === 404 ? 'Halamannya tidak ada' : 'Ada yang salah'}</h1>
		<p class="muted" style="margin-top:10px">{page.error?.message}</p>
		<a class="btn blue" href="/">Kembali ke halaman depan</a>
	</div>
</main>
