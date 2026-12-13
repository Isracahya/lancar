<script lang="ts">
	import SiteHeader from '#lib/components/SiteHeader.svelte';
	let { form } = $props();
</script>

<svelte:head><title>Lupa kata sandi · Lancar</title><meta name="robots" content="noindex" /></svelte:head>
<SiteHeader />
<main class="band" id="isi">
	<form method="POST" class="card formcard">
		<h1 style="font-size:28px">Lupa kata sandi</h1>
		{#if form?.sent}
			<p class="okmsg" style="margin-top:10px">Kalau email itu terdaftar, tautan untuk ganti kata sandi sudah dikirim. Cek juga folder spam.</p>
		{:else}
			<p class="muted small" style="margin-top:8px">Tulis email akunmu. Kami kirim tautan untuk bikin kata sandi baru.</p>
			<label for="email">Email</label>
			<input class="f" id="email" name="email" type="email" autocomplete="email" required />
			{#if form?.error}<p class="err" role="alert">{form.error}</p>{/if}
			<button class="btn blue" type="submit">Kirim tautan</button>
		{/if}
	</form>
</main>
