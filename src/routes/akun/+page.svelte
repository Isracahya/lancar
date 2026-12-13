<script lang="ts">
	import SiteHeader from '#lib/components/SiteHeader.svelte';
	let { data, form } = $props();
	const when = (t: number) => new Date(t).toLocaleString('id-ID', { dateStyle: 'medium', timeStyle: 'short', timeZone: 'Asia/Jakarta' });
	const device = (ua: string) => (/android/i.test(ua) ? 'Android' : /iphone|ipad/i.test(ua) ? 'iPhone/iPad' : /windows/i.test(ua) ? 'Windows' : /mac/i.test(ua) ? 'Mac' : 'Perangkat lain');
</script>

<svelte:head><title>Akun · Lancar</title></svelte:head>
<SiteHeader user={data.user} />
<main class="band" id="isi"><div class="narrow grid" style="gap:18px">
	<h1 style="font-size:32px">Akun</h1>

	<form method="POST" action="?/profile" class="card">
		<h2 style="font-size:22px">Profil</h2>
		<label class="small" for="name" style="display:block;margin:12px 0 6px;font-weight:600">Nama (muncul di sertifikat baru)</label>
		<input class="f" id="name" name="name" value={data.user?.name} maxlength="60" required />
		<p class="small muted" style="margin-top:8px">Email: {data.user?.email} {data.user?.emailVerified ? '· terverifikasi' : '· belum diverifikasi'}</p>
		{#if form?.profileError}<p class="err">{form.profileError}</p>{/if}
		{#if form?.profileOk}<p class="okmsg">Tersimpan.</p>{/if}
		<button class="btn blue sm" style="margin-top:12px">Simpan</button>
	</form>

	<form method="POST" action="?/password" class="card">
		<h2 style="font-size:22px">Ganti kata sandi</h2>
		<label class="small" for="cur" style="display:block;margin:12px 0 6px;font-weight:600">Kata sandi sekarang</label>
		<input class="f" id="cur" name="current" type="password" autocomplete="current-password" required />
		<label class="small" for="nw" style="display:block;margin:12px 0 6px;font-weight:600">Kata sandi baru</label>
		<input class="f" id="nw" name="next" type="password" autocomplete="new-password" minlength="10" required />
		{#if form?.pwError}<p class="err">{form.pwError}</p>{/if}
		{#if form?.pwOk}<p class="okmsg">Kata sandi diganti. Perangkat lain sudah dikeluarkan.</p>{/if}
		<button class="btn blue sm" style="margin-top:12px">Ganti</button>
	</form>

	<div class="card">
		<h2 style="font-size:22px">Perangkat yang sedang masuk</h2>
		<ul style="list-style:none;padding:0;margin:12px 0;display:grid;gap:8px">
			{#each data.sessions as s, i (i)}
				<li class="small">{device(s.ua)} · terakhir aktif {when(s.lastSeen)} {#if s.current}<span class="pill">perangkat ini</span>{/if}</li>
			{/each}
		</ul>
		<form method="POST" action="?/logoutOthers">
			{#if form?.othersOk}<p class="okmsg">Perangkat lain sudah dikeluarkan.</p>{/if}
			<button class="btn line sm">Keluarkan semua perangkat lain</button>
		</form>
	</div>

	<div class="card">
		<h2 style="font-size:22px">Data kamu</h2>
		<p class="small muted" style="margin-top:8px">Unduh salinan semua data yang kami simpan tentang akunmu.</p>
		<a class="btn line sm" style="margin-top:12px" href="/akun/data" data-sveltekit-reload>Unduh data (JSON)</a>
	</div>

	<form method="POST" action="?/delete" class="card" style="border-color:var(--red)">
		<h2 style="font-size:22px">Hapus akun</h2>
		<p class="small muted" style="margin-top:8px">Progres, skor, dan kosakata dihapus. Sertifikat dicabut. Catatan pembayaran disimpan tanpa nama dan email karena kewajiban pajak. Ini tidak bisa dibatalkan.</p>
		<label class="small" for="delpw" style="display:block;margin:12px 0 6px;font-weight:600">Kata sandi</label>
		<input class="f" id="delpw" name="password" type="password" autocomplete="current-password" required />
		<label class="small" for="conf" style="display:block;margin:12px 0 6px;font-weight:600">Ketik HAPUS</label>
		<input class="f" id="conf" name="confirm" required autocomplete="off" />
		{#if form?.delError}<p class="err">{form.delError}</p>{/if}
		<button class="btn sm" style="margin-top:12px;background:var(--red);border-color:var(--red);color:#fff">Hapus akun selamanya</button>
	</form>
</div></main>
