<script lang="ts">
	import SiteHeader from '#lib/components/SiteHeader.svelte';
	let { data, form } = $props();
</script>

<svelte:head><title>Kata sandi baru · Lancar</title><meta name="robots" content="noindex" /><meta name="referrer" content="no-referrer" /></svelte:head>
<SiteHeader />
<main class="band" id="isi">
	<form method="POST" class="card formcard">
		<h1 style="font-size:28px">Bikin kata sandi baru</h1>
		<input type="hidden" name="token" value={data.token} />
		<label for="password">Kata sandi baru</label>
		<input class="f" id="password" name="password" type="password" autocomplete="new-password" required minlength="10" maxlength="128" />
		<p class="tiny muted" style="margin-top:6px">Minimal 10 karakter. Setelah diganti, semua perangkat lain otomatis keluar.</p>
		{#if form?.error}<p class="err" role="alert">{form.error}</p>{/if}
		<button class="btn blue" type="submit">Simpan</button>
	</form>
</main>
