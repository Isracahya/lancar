<script lang="ts">
	import SiteHeader from '#lib/components/SiteHeader.svelte';
	let { data, form } = $props();
</script>

<svelte:head><title>Kode masuk · Lancar</title><meta name="robots" content="noindex" /></svelte:head>
<SiteHeader />
<main class="band" id="isi">
	<form method="POST" class="card formcard">
		<h1 style="font-size:28px">Cek emailmu</h1>
		<p class="muted small" style="margin-top:8px">Kamu masuk dari perangkat yang belum dikenal. Kami kirim kode 6 angka ke email akunmu. Kode berlaku 15 menit.</p>
		<input type="hidden" name="next" value={data.next} />
		<label for="code">Kode 6 angka</label>
		<input class="f" id="code" name="code" inputmode="numeric" autocomplete="one-time-code" pattern="[0-9]*" maxlength="6" required style="font-size:24px;letter-spacing:6px" />
		{#if form?.error}<p class="err" role="alert">{form.error}</p>{/if}
		<button class="btn blue" type="submit">Lanjut</button>
		<p class="small muted" style="margin-top:14px">Tidak dapat email? Cek folder spam, atau <a href="/masuk">masuk ulang</a> untuk kode baru.</p>
	</form>
</main>
