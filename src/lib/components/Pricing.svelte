<script lang="ts">
	import { PROMO_END_LABEL, rupiah, type PriceView } from '#lib/pricing';
	let { prices }: { prices: { premium: PriceView; ai_exam: PriceView; fast20: PriceView } } = $props();
	const promo = $derived(prices.premium.strike !== null);
</script>

{#if promo}
	<p class="promo">Harga promo pembukaan sampai {PROMO_END_LABEL}. Setelah itu kembali ke harga normal yang dicoret.</p>
{/if}
<div class="price-grid">
	<article class="sheet ruled margined main">
		<div class="head">
			<h3>Premium</h3>
			{#if prices.premium.discountPct}<span class="hand off">hemat {prices.premium.discountPct}%</span>{/if}
		</div>
		<p class="amount">
			{#if prices.premium.strike}<s>{rupiah(prices.premium.strike)}</s>{/if}
			<b>{rupiah(prices.premium.price)}</b><span>per bulan</span>
		</p>
		<ul>
			<li>Semua level dan pelajaran</li>
			<li>60 menit telepon latihan per bulan</li>
			<li>15 menit penilaian pengucapan per bulan</li>
			<li>8 koreksi tulisan per bulan</li>
			<li>Tes naik level dan sertifikat</li>
			<li>Laporan mingguan dari Kirana</li>
		</ul>
		<a class="btn" href="/bayar?paket=premium">Pilih Premium</a>
	</article>

	<div class="side">
		<article>
			<div class="head">
				<h3>Ngobrol AI + Ujian</h3>
				{#if prices.ai_exam.discountPct}<span class="hand off">hemat {prices.ai_exam.discountPct}%</span>{/if}
			</div>
			<p class="amount sm">
				{#if prices.ai_exam.strike}<s>{rupiah(prices.ai_exam.strike)}</s>{/if}
				<b>{rupiah(prices.ai_exam.price)}</b><span>per bulan</span>
			</p>
			<p class="small muted">Semua isi Premium, ditambah 120 menit telepon latihan, 40 menit penilaian pengucapan, 25 koreksi tulisan dengan perkiraan band IELTS, dan simulasi IELTS, TOEFL ITP, TOEIC.</p>
			<a class="btn line sm" href="/bayar?paket=ai_exam">Pilih paket ini</a>
		</article>
		<article>
			<div class="head"><h3>Gratis</h3></div>
			<p class="small muted">Tes level dan sertifikat, semua pelajaran Level 0, 5 menit telepon latihan, dan 1 menit coba telepon cepat.</p>
			<a class="btn line sm" href="/tes-level">Mulai gratis</a>
		</article>
		<p class="small muted topup">
			Telepon cepat, yang responnya hampir tanpa jeda, dijual terpisah: {rupiah(prices.fast20.price)} untuk 20 menit. Langganan tidak diperpanjang otomatis.
		</p>
	</div>
</div>

<style>
	.promo { display: inline; background: linear-gradient(transparent 50%, var(--stabilo) 50%, var(--stabilo) 90%, transparent 90%); font-weight: 600; }
	.price-grid { display: grid; grid-template-columns: minmax(0, 1.15fr) minmax(0, 1fr); gap: clamp(24px, 4vw, 56px); margin-top: 28px; align-items: start; }
	@media (max-width: 860px) { .price-grid { grid-template-columns: 1fr; } }
	.main { padding: 26px 28px 30px 56px; }
	.head { display: flex; align-items: baseline; justify-content: space-between; gap: 12px; }
	.main h3 { font-size: 28px; }
	.off { font-size: 26px; transform: rotate(-4deg); display: inline-block; }
	.amount { display: flex; flex-wrap: wrap; align-items: baseline; gap: 4px 12px; margin: 14px 0 10px; }
	.amount s { color: var(--pensil); text-decoration-color: var(--koreksi); text-decoration-thickness: 2px; font-size: 18px; flex-basis: 100%; }
	.amount b { font: 700 clamp(44px, 5vw, 60px)/1 var(--f-judul); letter-spacing: -0.03em; color: var(--tinta); }
	.amount span { color: var(--pensil); }
	.amount.sm b { font-size: 34px; }
	.amount.sm s { font-size: 16px; }
	ul { list-style: none; padding: 0; margin: 0 0 22px; line-height: var(--baris); }
	li::before { content: '✓'; color: var(--tinta); font-weight: 700; margin-right: 10px; }
	.side article { padding: 4px 0 24px; border-bottom: 1px solid var(--garis); margin-bottom: 22px; display: grid; gap: 10px; justify-items: start; }
	.topup { border-left: 3px solid var(--tinta); padding-left: 14px; }
</style>
