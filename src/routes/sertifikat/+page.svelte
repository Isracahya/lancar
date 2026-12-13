<script lang="ts">
	import SiteHeader from '#lib/components/SiteHeader.svelte';
	let { data } = $props();
</script>

<svelte:head><title>Cek sertifikat · Lancar</title></svelte:head>
<SiteHeader user={data.user} />
<main class="band" id="isi">
	<form method="POST" class="card formcard">
		<h1 style="font-size:28px">Cek keaslian sertifikat</h1>
		<p class="muted small" style="margin-top:8px">Masukkan kode cek yang tertulis di sertifikat, misalnya LCR-AB12-CD34.</p>
		<label for="code">Kode cek</label>
		<input class="f" id="code" name="code" required maxlength="14" autocapitalize="characters" style="text-transform:uppercase" />
		<button class="btn blue" type="submit">Cek</button>
	</form>
</main>
