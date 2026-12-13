<script lang="ts">
	import SiteHeader from '#lib/components/SiteHeader.svelte';
	let { data, form } = $props();
	let show = $state(false);
</script>

<svelte:head><title>Daftar · Lancar</title><meta name="robots" content="noindex" /></svelte:head>
<SiteHeader />
<main class="band" id="isi">
	<form method="POST" class="card formcard" novalidate>
		{#if data.testDone}
			<p class="hand">Tesnya selesai!</p>
			<h1 style="font-size:30px">Satu langkah lagi untuk lihat hasilnya</h1>
			<p class="muted small" style="margin-top:8px">Bikin akun gratis supaya hasil tes dan sertifikatmu tersimpan. Sudah punya akun? <a href="/masuk">Masuk</a>, hasilnya otomatis pindah ke akunmu.</p>
		{:else}
			<h1 style="font-size:30px">Bikin akun gratis</h1>
			<p class="muted small" style="margin-top:8px">Akun dipakai untuk menyimpan hasil tes, sertifikat, dan progres belajarmu.</p>
		{/if}
		<input type="hidden" name="next" value={data.next} />
		<div style="position:absolute;left:-9999px" aria-hidden="true"><label>Website <input name="website" tabindex="-1" autocomplete="off" /></label></div>

		<label for="name">Nama lengkap</label>
		<input class="f" id="name" name="name" autocomplete="name" required maxlength="60" value={form?.name ?? ''} />
		<label for="email">Email</label>
		<input class="f" id="email" name="email" type="email" autocomplete="email" required value={form?.email ?? ''} />
		<label for="password">Kata sandi</label>
		<input class="f" id="password" name="password" type={show ? 'text' : 'password'} autocomplete="new-password" required minlength="10" maxlength="128" aria-describedby="pwhint" />
		<p class="tiny muted" id="pwhint" style="margin-top:6px">Minimal 10 karakter. Gabungan beberapa kata lebih aman dan gampang diingat.</p>
		<label class="small" style="font-weight:500;display:flex;gap:8px"><input type="checkbox" bind:checked={show} /> Tampilkan kata sandi</label>

		<label class="small" style="font-weight:500;display:flex;gap:8px;align-items:flex-start">
			<input type="checkbox" name="agree" required style="margin-top:4px" />
			<span>Saya setuju dengan <a href="/syarat" target="_blank">Syarat dan Ketentuan</a> serta <a href="/privasi" target="_blank">Kebijakan Privasi</a>.</span>
		</label>
		<label class="small" style="font-weight:500;display:flex;gap:8px;align-items:flex-start">
			<input type="checkbox" name="marketing" style="margin-top:4px" />
			<span>Boleh kirim info promo lewat email (bisa berhenti kapan saja).</span>
		</label>

		{#if form?.error}<p class="err" role="alert">{form.error}</p>{/if}
		<button class="btn blue" type="submit">Daftar</button>
		<p class="small" style="margin-top:14px;text-align:center">Sudah punya akun? <a href="/masuk{data.next ? `?lanjut=${encodeURIComponent(data.next)}` : ''}">Masuk</a></p>
	</form>
</main>
