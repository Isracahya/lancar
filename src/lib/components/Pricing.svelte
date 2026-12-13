<script lang="ts">
	import { PROMO_END_LABEL, rupiah, type PriceView } from '#lib/pricing';
	let { prices }: { prices: { premium: PriceView; ai_exam: PriceView; fast20: PriceView } } = $props();
	const promo = $derived(prices.premium.strike !== null);
</script>

{#if promo}
	<div class="promo">Harga promo pembukaan berlaku sampai {PROMO_END_LABEL}. Setelah itu kembali ke harga normal.</div>
{/if}
<div class="plans">
	<div class="card plan">
		<h3>Gratis</h3>
		<div class="price">Rp0</div>
		<ul><li>Tes level dan sertifikat</li><li>Semua pelajaran Level 0</li><li>5 menit telepon latihan</li><li>1 menit coba telepon cepat</li></ul>
		<a class="btn line" style="margin-top:auto" href="/tes-level">Mulai gratis</a>
	</div>
	<div class="card plan main">
		<div class="row" style="justify-content:space-between"><h3>Premium</h3>{#if prices.premium.discountPct}<span class="save">Hemat {prices.premium.discountPct}%</span>{/if}</div>
		<div>
			{#if prices.premium.strike}<span class="old">{rupiah(prices.premium.strike)}</span>{/if}
			<div class="price">{rupiah(prices.premium.price)} <small>/ bulan</small></div>
		</div>
		<ul><li>Semua level dan pelajaran</li><li>60 menit telepon latihan per bulan</li><li>15 menit penilaian pengucapan per bulan</li><li>8 koreksi tulisan per bulan</li><li>Tes naik level dan sertifikat</li><li>Laporan mingguan dari coach</li></ul>
		<a class="btn blue" style="margin-top:auto" href="/bayar?paket=premium">Pilih Premium</a>
	</div>
	<div class="card plan">
		<div class="row" style="justify-content:space-between"><h3>Ngobrol AI + Ujian</h3>{#if prices.ai_exam.discountPct}<span class="save">Hemat {prices.ai_exam.discountPct}%</span>{/if}</div>
		<div>
			{#if prices.ai_exam.strike}<span class="old">{rupiah(prices.ai_exam.strike)}</span>{/if}
			<div class="price">{rupiah(prices.ai_exam.price)} <small>/ bulan</small></div>
		</div>
		<ul><li>Semua isi Premium</li><li>120 menit telepon latihan per bulan</li><li>40 menit penilaian pengucapan</li><li>25 koreksi tulisan dengan perkiraan band IELTS</li><li>Simulasi IELTS, TOEFL ITP, TOEIC</li></ul>
		<a class="btn" style="margin-top:auto" href="/bayar?paket=ai_exam">Pilih paket ini</a>
	</div>
</div>
<p class="small muted" style="text-align:center;margin-top:16px">
	Butuh telepon yang responnya lebih cepat? Top-up telepon cepat 20 menit {rupiah(prices.fast20.price)}, bisa dibeli kapan saja. Langganan tidak diperpanjang otomatis.
</p>
