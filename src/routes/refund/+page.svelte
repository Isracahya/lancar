<script lang="ts">
	import Legal from '#lib/components/Legal.svelte';
	let { data } = $props();
</script>

<Legal title="Kebijakan Refund" user={data.user}>
	<h2>Pembelian pertama: refund penuh 7 hari</h2>
	<p>Kalau ini pembelian paket pertamamu dan ternyata tidak cocok, kamu bisa minta uang kembali penuh dalam 7 hari sejak pembayaran berhasil, tanpa perlu alasan.</p>
	<h2>Cara meminta</h2>
	<ol>
		<li>Chat CS lewat WhatsApp di halaman <a href="/bantuan">Bantuan</a>.</li>
		<li>Sebutkan email akun dan nomor pesanan (ada di email struk).</li>
		<li>Uang dikembalikan ke metode pembayaran asal atau ke rekening atas nama pemilik akun, paling lambat 14 hari kerja.</li>
	</ol>
	<h2>Yang tidak bisa direfund</h2>
	<ul>
		<li>Pembelian kedua dan seterusnya, kecuali ada kesalahan dari pihak kami (misalnya terpotong dua kali atau paket tidak aktif).</li>
		<li>Top-up telepon cepat yang sudah terpakai lebih dari 5 menit.</li>
	</ul>
	<h2>Setelah refund</h2>
	<p>Paket berhenti saat refund disetujui. Akun, progres, dan sertifikat tetap ada, dan kamu kembali ke paket Gratis.</p>
</Legal>
