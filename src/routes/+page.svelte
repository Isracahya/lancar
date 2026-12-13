<script lang="ts">
	import SiteHeader from '#lib/components/SiteHeader.svelte';
	import SiteFooter from '#lib/components/SiteFooter.svelte';
	import Pricing from '#lib/components/Pricing.svelte';
	import { CAST, LEVELS, FAQ } from '#lib/data/landing';
	import { onMount } from 'svelte';

	let { data } = $props();
	let lv = $state(3);
	let certName = $state('Rina Kartika');
	let sec = $state(134);
	const clock = $derived(String(Math.floor(sec / 60)).padStart(2, '0') + ':' + String(sec % 60).padStart(2, '0'));
	onMount(() => {
		const t = setInterval(() => sec++, 1000);
		return () => clearInterval(t);
	});
	const title = 'Lancar: belajar ngomong English sampai lancar';
	const desc = 'Cek level English gratis 15 menit, belajar 10 sampai 15 menit sehari, latihan bicara dengan AI, dan setiap kesalahan dijelaskan pakai bahasa Indonesia.';
</script>

<svelte:head>
	<title>{title}</title>
	<meta name="description" content={desc} />
	<meta property="og:title" content={title} />
	<meta property="og:description" content={desc} />
	<meta property="og:type" content="website" />
	<meta name="twitter:card" content="summary_large_image" />
</svelte:head>

<SiteHeader user={data.user} landing />
<main id="isi">
	<div class="band" style="padding-top:12px"><div class="wrap hero">
		<div>
			<span class="pill">Untuk orang Indonesia, dijelaskan pakai bahasa Indonesia</span>
			<h1 style="margin-top:16px">Grammar sudah hafal, giliran ngomong malah diam? Kita latih sampai lancar.</h1>
			<p class="lead">Cek level gratis dalam 15 menit. Setelah itu belajar 10 sampai 15 menit sehari, latihan bicara dengan AI, dan setiap kesalahan dijelaskan pakai bahasa yang kamu pahami.</p>
			<div class="row"><a class="btn blue" href="/tes-level">Cek level gratis</a><a class="btn line" href="#harga">Lihat harga</a></div>
			<div class="trust"><span>Dari nol sampai C2, 17 level</span><span>Skor pengucapan per kata</span><span>Persiapan IELTS dan TOEFL</span><span>Bayar pakai QRIS</span></div>
		</div>
		<div class="sheet" aria-label="Contoh telepon latihan wawancara kerja">
			<div class="callhead">
				<div class="row" style="gap:10px"><span class="av" style="width:42px;height:42px;background:#8a2d4a">PH</span><div><b>Pak Hendra</b><div class="tiny muted">Latihan wawancara kerja · contoh</div></div></div>
				<span class="pill">{clock}</span>
			</div>
			<div class="bub ai">Tell me about a problem you solved at work.</div>
			<div class="bub me">Last year I <span class="wrong">have handled</span> a big order that was late, so I call the supplier every day.</div>
			<div class="fix">
				<div class="hand">Ada "last year", pakai past tense ya!</div>
				<p class="small" style="margin-top:6px">Last year I <span class="mark"><b>handled</b></span> a big order that was late, so I <span class="mark"><b>called</b></span> the supplier every day.</p>
				<div class="scores"><div>Pengucapan<b>82</b></div><div>Kelancaran<b>74</b></div><div>Perkiraan level<b>B1</b></div></div>
			</div>
			<p class="tiny muted" style="margin-top:10px">Contoh tampilan. Skor adalah perkiraan AI, bukan nilai ujian resmi.</p>
		</div>
	</div></div>

	<div class="band" style="background:var(--paper);border-block:1px solid var(--line)"><div class="wrap">
		<h2>Tiga hal yang bikin orang Indonesia susah ngomong English</h2>
		<div class="pain">
			<div class="card"><h3>Salahnya tidak ketahuan</h3><p class="muted">Kalau latihan sendiri, bunyi "th" yang jadi "t" atau tenses yang tertukar terus terulang. Tidak ada yang bilang itu salah.</p></div>
			<div class="card"><h3>Malu salah di depan orang</h3><p class="muted">Di kelas atau kantor, salah sedikit rasanya diperhatikan semua orang. Dengan AI kamu bisa salah seratus kali tanpa ada yang menertawakan.</p></div>
			<div class="card"><h3>Materinya acak</h3><p class="muted">Video pendek di sana-sini enak ditonton, tapi tidak tahu sudah sampai mana. Di sini ada urutan jelas dari Level 0 sampai C2.</p></div>
		</div>
	</div></div>

	<div class="band" id="cara"><div class="wrap">
		<h2>Cara belajarnya</h2>
		<div class="steps">
			<div class="card"><h3>Cek level</h3><p class="muted small" style="margin-top:6px">30 soal grammar, kosakata, reading, listening, plus 5 rekaman suara. Hasilnya level CEFR dan sertifikat yang bisa dibagikan.</p></div>
			<div class="card"><h3>Belajar sedikit tiap hari</h3><p class="muted small" style="margin-top:6px">Satu pelajaran sekitar 18 menit, dibagi 5 tahap. Boleh dicicil di sela kerja atau kuliah.</p></div>
			<div class="card"><h3>Latihan ngomong</h3><p class="muted small" style="margin-top:6px">Mulai dari mengulang kalimat, menjawab pertanyaan, roleplay, sampai telepon dengan AI tentang wawancara atau rapat.</p></div>
			<div class="card"><h3>Naik level</h3><p class="muted small" style="margin-top:6px">Lulus tes naik level kalau nilai total minimal 70% dan tidak ada skill di bawah 50%. Dapat sertifikat baru.</p></div>
		</div>
	</div></div>

	<div class="band" id="pemeran" style="background:var(--paper);border-block:1px solid var(--line)"><div class="wrap">
		<h2>Kenalan dulu dengan teman belajarmu</h2>
		<p class="muted" style="margin-top:10px;max-width:46em">Dialog, video, dan latihan telepon memakai enam pemeran yang sama dari level ke level, jadi lama-lama kamu hafal sifat mereka. Wajah, suara, dan video mereka dibuat dengan AI.</p>
		<div class="cast">
			{#each CAST as [i, c, n, r, s] (n)}
				<div class="card"><div class="row"><span class="av" style="width:52px;height:52px;background:{c};font-size:17px">{i}</span><div><h3>{n}</h3><span class="small muted">{r}</span></div></div><p class="small">{s}</p></div>
			{/each}
		</div>
	</div></div>

	<div class="band" id="level"><div class="wrap">
		<h2>17 level, dari belum bisa sama sekali sampai mahir</h2>
		<p class="muted" style="margin-top:10px">Pilih tingkatan untuk melihat isi dan bahasa penjelasannya.</p>
		<div class="lv" role="tablist">
			{#each LEVELS as x, j (x[0])}
				<button role="tab" aria-selected={j === lv} class:on={j === lv} onclick={() => (lv = j)}>{x[0]} <span style="opacity:.7">{x[1]}</span></button>
			{/each}
		</div>
		<div class="card lvd" role="tabpanel">
			<div>
				<span class="pill">{LEVELS[lv][0]} · {LEVELS[lv][1]}</span>
				<h3 style="font-size:26px;margin:10px 0 6px">{LEVELS[lv][3]}</h3>
				<p class="small muted">Bahasa penjelasan: <b>{LEVELS[lv][2]}</b>. Setiap level punya 6 unit, masing-masing 4 pelajaran.</p>
			</div>
			<div class="units">
				{#each LEVELS[lv][4] as u, k (u)}
					<div class="card" style="padding:14px"><span class="tiny muted">Contoh unit {k + 1}</span><p style="font-weight:600;margin-top:4px">{u}</p></div>
				{/each}
			</div>
		</div>
	</div></div>

	<div class="band" id="sertifikat" style="background:var(--paper);border-block:1px solid var(--line)"><div class="wrap certwrap">
		<div>
			<h2>Sertifikat yang bisa kamu taruh di CV dan LinkedIn</h2>
			<p class="muted" style="margin:12px 0 18px">Setiap selesai tes level atau lulus tes naik level, kamu dapat sertifikat dengan nilai 4 skill dan kode yang bisa dicek orang lain di halaman cek sertifikat.</p>
			<label class="small" for="certName"><b>Coba tulis namamu</b></label>
			<input class="f" id="certName" bind:value={certName} maxlength="34" style="margin-top:6px" />
		</div>
		<div class="cert" aria-label="Contoh sertifikat">
			<div class="row" style="justify-content:space-between"><div><div class="tiny muted">Sertifikat tes level · contoh</div><b style="font:650 20px 'Fraunces Variable',serif">Lancar</b></div><div class="stamp">B1<br />Level 6</div></div>
			<p class="tiny muted" style="margin-top:18px">Diberikan kepada</p>
			<h3 style="font-size:30px;margin-top:2px">{certName.trim() || 'Nama kamu'}</h3>
			<div class="sk"><div>Listening<b>58</b></div><div>Reading<b>76</b></div><div>Grammar<b>74</b></div><div>Speaking<b>71</b></div></div>
			<div class="row" style="justify-content:space-between"><span class="tiny">Kode cek: LCR-XXXX-XXXX</span><span class="tiny muted">Bukan pengganti IELTS atau TOEFL resmi</span></div>
		</div>
	</div></div>

	<div class="band" id="harga"><div class="wrap">
		<h2 style="text-align:center">Mulai gratis. Bayar kalau sudah merasa cocok.</h2>
		<Pricing prices={data.prices} />
	</div></div>

	<div class="band" id="tanya" style="background:var(--paper);border-top:1px solid var(--line)"><div class="wrap">
		<h2 style="text-align:center">Yang sering ditanyakan</h2>
		<div class="faq">
			{#each FAQ as [q, a] (q)}
				<details><summary>{q}</summary><p>{a}</p></details>
			{/each}
		</div>
	</div></div>
</main>
<SiteFooter />
