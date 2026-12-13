<script lang="ts">
	import SiteHeader from '#lib/components/SiteHeader.svelte';
	import SiteFooter from '#lib/components/SiteFooter.svelte';
	import Pricing from '#lib/components/Pricing.svelte';
	import HeroCorrection from '#lib/components/HeroCorrection.svelte';
	import { CAST, BANDS, FAQ } from '#lib/data/landing';

	let { data } = $props();
	let band = $state(3);
	let certName = $state('Rina Kartika');
	const b = $derived(BANDS[band]);

	const title = 'Lancar: belajar ngomong English sampai lancar';
	const desc = 'Cek level English gratis 15 menit, belajar 10 sampai 15 menit sehari, latihan bicara dengan AI, dan setiap kesalahan dijelaskan pakai bahasa Indonesia.';
	const LEVELS = Array.from({ length: 17 }, (_, i) => i);
</script>

<svelte:head>
	<title>{title}</title>
	<meta name="description" content={desc} />
	<meta property="og:title" content={title} />
	<meta property="og:description" content={desc} />
	<meta property="og:type" content="website" />
</svelte:head>

<SiteHeader user={data.user} landing />

<main id="isi">
	<!-- Hero: satu-satunya bagian yang bergerak -->
	<section class="wrap hero">
		<div class="hero-text">
			<h1>Grammar sudah hafal, giliran ngomong malah diam?</h1>
			<p class="lead measure">
				Latihan bicara dengan AI 10 sampai 15 menit sehari. Setiap kalimat yang salah dicoret, dibetulkan, dan dijelaskan pakai bahasa Indonesia, persis seperti dikoreksi guru les.
			</p>
			<div class="row">
				<a class="btn" href="/tes-level">Cek level gratis</a>
				<a class="btn line" href="#harga">Lihat harga</a>
			</div>
			<p class="small muted" style="margin-top:18px">Tes level 15 menit, hasilnya langsung keluar beserta sertifikat. Tanpa kartu kredit.</p>
		</div>
		<HeroCorrection />
	</section>

	<!-- Masalah -->
	<section class="band" aria-labelledby="h-masalah">
		<div class="wrap">
			<h2 id="h-masalah" class="measure">Tiga hal yang bikin orang Indonesia susah ngomong English</h2>
			<ul class="problems">
				<li>
					<h3>Salahnya tidak ketahuan</h3>
					<p class="example"><span class="wrong">I very like</span> this song. <span class="hand">I really like</span></p>
					<p class="muted">Kalau latihan sendiri, tidak ada yang bilang ini salah. Kesalahan yang sama keulang terus sampai jadi kebiasaan.</p>
				</li>
				<li>
					<h3>Malu salah di depan orang</h3>
					<p class="example"><span class="wrong">Sorry, my English is bad...</span> <span class="hand">coba lagi, santai</span></p>
					<p class="muted">Di kelas atau kantor, salah sedikit rasanya semua orang memperhatikan. Di sini kamu boleh salah seratus kali, tidak ada yang menertawakan.</p>
				</li>
				<li>
					<h3>Materinya loncat-loncat</h3>
					<p class="example"><span class="wrong">Senin tenses, Selasa idiom, Rabu lupa semua</span></p>
					<p class="muted">Video pendek enak ditonton, tapi kamu tidak tahu sudah sampai mana. Di sini ada urutan jelas dari Level 0 sampai C2.</p>
				</li>
			</ul>
		</div>
	</section>

	<!-- Cara belajar: memang berurutan, jadi diberi nomor di margin -->
	<section class="band steps-band ruled" id="cara" aria-labelledby="h-cara">
		<div class="wrap">
			<h2 id="h-cara">Cara belajarnya</h2>
			<ol class="steps">
				<li><h3>Cek level</h3><p>30 soal grammar, kosakata, reading, dan listening, ditambah 5 pertanyaan yang dijawab dengan suara. Hasilnya level CEFR dan sertifikat.</p></li>
				<li><h3>Belajar sedikit tiap hari</h3><p>Satu pelajaran sekitar 18 menit, dibagi 5 tahap. Boleh dicicil di sela kerja atau kuliah.</p></li>
				<li><h3>Latihan ngomong</h3><p>Mulai dari mengulang kalimat, menjawab pertanyaan, roleplay, sampai telepon dengan AI soal wawancara atau rapat.</p></li>
				<li><h3>Naik level</h3><p>Lulus tes naik level kalau nilai total minimal 70% dan tidak ada skill di bawah 50%. Dapat sertifikat baru.</p></li>
			</ol>
		</div>
	</section>

	<!-- Pemeran: daftar absen kelas -->
	<section class="band" id="pemeran" aria-labelledby="h-pemeran">
		<div class="wrap">
			<h2 id="h-pemeran">Teman sekelasmu</h2>
			<p class="muted measure" style="margin-top:12px">Dialog, video, dan latihan telepon memakai enam pemeran yang sama dari level ke level, jadi lama-lama kamu hafal gaya bicara mereka. Wajah, suara, dan video mereka dibuat dengan AI.</p>
			<div class="absen-wrap">
				<table class="absen">
					<caption class="sr">Daftar pemeran</caption>
					<thead><tr><th scope="col">No</th><th scope="col">Nama</th><th scope="col">Peran</th><th scope="col">Keterangan</th></tr></thead>
					<tbody>
						{#each CAST as p, i (p.name)}
							<tr>
								<td class="no">{i + 1}</td>
								<td><span class="who"><span class="av" style="background:{p.c}">{p.i}</span><b>{p.name}</b></span></td>
								<td>{p.role}</td>
								<td class="muted">{p.note}</td>
							</tr>
						{/each}
					</tbody>
				</table>
			</div>
		</div>
	</section>

	<!-- Level: penggaris 0 sampai 16 -->
	<section class="band level-band" id="level" aria-labelledby="h-level">
		<div class="wrap">
			<h2 id="h-level">17 level, dari nol sampai mahir</h2>
			<p class="muted" style="margin-top:12px">Pilih bagian penggaris untuk melihat isinya.</p>
			<div class="ruler-scroll">
				<div class="ruler" role="group" aria-label="Tingkatan CEFR">
					{#each LEVELS as n (n)}
						<span class="tick" class:major={BANDS.some((x) => x.from === n)} style="grid-column:{n + 1}">{n}</span>
					{/each}
					{#each BANDS as x, j (x.cefr)}
						<button
							class="seg"
							class:on={j === band}
							style="grid-column:{x.from + 1} / {x.to + 2}"
							aria-pressed={j === band}
							onclick={() => (band = j)}
						>{x.cefr}</button>
					{/each}
				</div>
			</div>
			<div class="band-detail">
				<div>
					<h3>{b.title}</h3>
					<p class="muted small" style="margin-top:6px">{b.cefr}, {b.from === b.to ? `Level ${b.from}` : `Level ${b.from} sampai ${b.to}`}. {b.lang}</p>
				</div>
				<ul>
					{#each b.units as u (u)}<li>{u}</li>{/each}
				</ul>
			</div>
		</div>
	</section>

	<!-- Sertifikat -->
	<section class="band" id="sertifikat" aria-labelledby="h-sert">
		<div class="wrap certwrap">
			<div>
				<h2 id="h-sert">Sertifikat yang bisa kamu taruh di CV dan LinkedIn</h2>
				<p class="muted" style="margin:14px 0 22px">Setiap selesai tes level atau lulus tes naik level, kamu dapat sertifikat berisi nilai 4 skill dan kode yang bisa dicek siapa pun.</p>
				<label class="small" for="certName" style="font-weight:600">Coba tulis namamu</label>
				<input class="f" id="certName" bind:value={certName} maxlength="34" />
			</div>
			<div class="cert" aria-label="Contoh sertifikat">
				<div class="row" style="justify-content:space-between;align-items:flex-start">
					<div><p class="tiny muted">Sertifikat tes level, contoh</p><p style="font:700 22px var(--f-judul)">Lancar</p></div>
					<div class="stamp">B1<br />Level 6</div>
				</div>
				<p class="tiny muted" style="margin-top:20px">Diberikan kepada</p>
				<p class="cert-name">{certName.trim() || 'Nama kamu'}</p>
				<div class="sk"><div>Listening<b>58</b></div><div>Reading<b>76</b></div><div>Grammar<b>74</b></div><div>Speaking<b>71</b></div></div>
				<div class="row" style="justify-content:space-between"><span class="tiny">Kode cek LCR-XXXX-XXXX</span><span class="tiny muted">Bukan pengganti IELTS atau TOEFL resmi</span></div>
			</div>
		</div>
	</section>

	<!-- Harga -->
	<section class="band" id="harga" aria-labelledby="h-harga" style="padding-top:0">
		<div class="wrap">
			<h2 id="h-harga">Mulai gratis. Bayar kalau sudah merasa cocok.</h2>
			<div style="margin-top:14px"><Pricing prices={data.prices} /></div>
		</div>
	</section>

	<!-- Tanya jawab -->
	<section class="band" id="tanya" aria-labelledby="h-tanya" style="padding-top:0">
		<div class="wrap">
			<h2 id="h-tanya">Yang sering ditanyakan</h2>
			<div class="qa" style="margin-top:22px">
				{#each FAQ as [q, a] (q)}
					<details><summary>{q}</summary><p>{a}</p></details>
				{/each}
			</div>
		</div>
	</section>
</main>

<SiteFooter />

<style>
	.hero {
		display: grid; grid-template-columns: minmax(0, 1fr) minmax(0, 1fr);
		gap: clamp(32px, 5vw, 72px); align-items: center;
		padding-top: clamp(28px, 5vw, 64px); padding-bottom: clamp(48px, 6vw, 88px);
	}
	@media (max-width: 920px) { .hero { grid-template-columns: 1fr; } }
	.lead { font-size: 19px; color: var(--pensil); margin: 22px 0 30px; }

	.problems { list-style: none; padding: 0; margin: 36px 0 0; border-top: 1px solid var(--garis); }
	.problems li {
		display: grid; grid-template-columns: minmax(0, 0.8fr) minmax(0, 1.2fr) minmax(0, 1fr);
		gap: 12px 32px; padding: 26px 0; border-bottom: 1px solid var(--garis); align-items: baseline;
	}
	@media (max-width: 860px) { .problems li { grid-template-columns: 1fr; } }
	.example { font-size: 19px; }
	.example .hand { margin-left: 8px; font-size: 25px; white-space: nowrap; display: inline-block; transform: rotate(-2deg); }

	.steps { list-style: none; counter-reset: s; padding: 0; margin: 28px 0 0; position: relative; }
	.steps::before { content: ''; position: absolute; top: -12px; bottom: 0; left: 70px; width: 2px; background: var(--margin); }
	.steps li { counter-increment: s; position: relative; padding: 0 0 calc(var(--baris) / 2) 92px; max-width: 760px; line-height: var(--baris); }
	.steps li::before {
		content: counter(s); position: absolute; left: 0; top: -4px; width: 52px; text-align: right;
		font: 700 40px/1 var(--f-judul); color: var(--tinta);
	}
	.steps h3 { line-height: var(--baris); }
	.steps p { color: var(--pensil); }

	.absen-wrap { overflow-x: auto; margin-top: 28px; }
	.absen { width: 100%; min-width: 640px; border-collapse: collapse; font-size: 16px; }
	.absen th { text-align: left; font-weight: 600; color: var(--pensil); font-size: 14px; padding: 8px 14px 8px 0; border-bottom: 2px solid var(--arang); }
	.absen td { padding: 14px 14px 14px 0; border-bottom: 1px solid var(--garis); vertical-align: top; }
	.absen td.no { color: var(--pensil); width: 40px; }
	.who { display: inline-flex; align-items: center; gap: 10px; white-space: nowrap; }
	.who .av { width: 34px; height: 34px; font-size: 12.5px; }
	.who b { font: 650 19px var(--f-judul); }
	.sr { position: absolute; width: 1px; height: 1px; overflow: hidden; clip: rect(0 0 0 0); }

	.ruler-scroll { overflow-x: auto; margin-top: 26px; padding-bottom: 6px; }
	.ruler {
		display: grid; grid-template-columns: repeat(17, minmax(38px, 1fr)); min-width: 680px;
		border: 1.5px solid var(--arang); border-radius: 4px; background: var(--kertas2);
	}
	.tick {
		grid-row: 1; font-size: 13px; color: var(--pensil); padding: 26px 0 6px 6px; position: relative;
		border-left: 1px solid var(--garis);
	}
	.tick::before { content: ''; position: absolute; left: -1px; top: 0; width: 1.5px; height: 12px; background: var(--arang); }
	.tick.major::before { height: 20px; }
	.tick:first-child { border-left: 0; }
	.seg {
		grid-row: 2; margin: 0 3px 6px; min-height: 44px; border: 1.5px solid var(--garis); border-radius: 4px;
		background: var(--kertas); color: var(--arang); font: 600 15px var(--f-isi); cursor: pointer;
	}
	.seg:hover { border-color: var(--tinta); }
	.seg.on { background: var(--tinta); border-color: var(--tinta); color: var(--tinta-teks); }
	.band-detail { display: grid; grid-template-columns: minmax(0, 1fr) minmax(0, 1fr); gap: 16px 40px; margin-top: 24px; }
	@media (max-width: 760px) { .band-detail { grid-template-columns: 1fr; } }
	.band-detail h3 { font-size: 28px; }
	.band-detail ul { margin: 0; padding: 0; list-style: none; border-top: 1px solid var(--garis); }
	.band-detail li { padding: 10px 0; border-bottom: 1px solid var(--garis); }

	.certwrap { display: grid; grid-template-columns: minmax(0, 0.9fr) minmax(0, 1.1fr); gap: clamp(32px, 5vw, 64px); align-items: center; }
	@media (max-width: 860px) { .certwrap { grid-template-columns: 1fr; } }
	.cert { transform: rotate(-0.6deg); box-shadow: 0 22px 40px -30px rgba(35, 38, 45, 0.5); }
	.cert-name { font: 700 34px/1.1 var(--f-judul); margin-top: 4px; letter-spacing: -0.02em; overflow-wrap: anywhere; }
</style>
