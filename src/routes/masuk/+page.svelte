<script lang="ts">
	import SiteHeader from '#lib/components/SiteHeader.svelte';
	let { data, form } = $props();
</script>

<svelte:head><title>Masuk · Lancar</title><meta name="robots" content="noindex" /></svelte:head>
<SiteHeader />
<main class="band" id="isi">
	<form method="POST" class="card formcard">
		<h1 style="font-size:30px">Masuk</h1>
		{#if data.reset}<p class="okmsg" style="margin-top:8px">Kata sandi sudah diganti. Silakan masuk dengan yang baru.</p>{/if}
		<input type="hidden" name="next" value={data.next} />
		<label for="email">Email</label>
		<input class="f" id="email" name="email" type="email" autocomplete="username" required value={form?.email ?? ''} />
		<label for="password">Kata sandi</label>
		<input class="f" id="password" name="password" type="password" autocomplete="current-password" required />
		{#if form?.error}<p class="err" role="alert">{form.error}</p>{/if}
		<button class="btn blue" type="submit">Masuk</button>
		<p class="small" style="margin-top:14px;display:flex;justify-content:space-between;gap:10px;flex-wrap:wrap">
			<a href="/lupa-sandi">Lupa kata sandi?</a>
			<a href="/daftar{data.next ? `?lanjut=${encodeURIComponent(data.next)}` : ''}">Bikin akun baru</a>
		</p>
	</form>
</main>
