<script lang="ts">
	import SiteHeader from '#lib/components/SiteHeader.svelte';
	let { data, form } = $props();
</script>

<svelte:head><title>Verifikasi email · Lancar</title><meta name="robots" content="noindex" /></svelte:head>
<SiteHeader user={data.user} />
<main class="band" id="isi">
	<div class="card formcard">
		{#if data.state === 'done'}
			<h1 style="font-size:28px">Email sudah terverifikasi</h1>
			<p class="muted" style="margin-top:8px">Terima kasih. Sekarang kamu bisa pakai semua fitur akun.</p>
			<a class="btn blue" href="/belajar">Lanjut belajar</a>
		{:else if data.state === 'bad'}
			<h1 style="font-size:28px">Tautannya sudah tidak berlaku</h1>
			<p class="muted" style="margin-top:8px">Tautan verifikasi berlaku 1 jam dan hanya bisa dipakai sekali. Minta yang baru di bawah ini.</p>
		{:else}
			<h1 style="font-size:28px">Verifikasi email</h1>
			<p class="muted" style="margin-top:8px">Cek kotak masuk emailmu untuk tautan verifikasi.</p>
		{/if}
		{#if data.state !== 'done' && data.user}
			<form method="POST" action="?/resend">
				{#if form?.sent}<p class="okmsg" style="margin-top:12px">Tautan baru sudah dikirim.</p>{/if}
				{#if form?.error}<p class="err" role="alert">{form.error}</p>{/if}
				<button class="btn line" type="submit">Kirim ulang tautan</button>
			</form>
		{:else if data.state !== 'done'}
			<a class="btn blue" href="/masuk?lanjut=/verifikasi-email">Masuk untuk kirim ulang</a>
		{/if}
	</div>
</main>
