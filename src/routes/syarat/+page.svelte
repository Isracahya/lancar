<script lang="ts">
	import Legal from '#lib/components/Legal.svelte';
	let { data } = $props();
</script>

<Legal title="Syarat dan Ketentuan" user={data.user}>
	<h2>1. Tentang layanan</h2>
	<p>Lancar adalah layanan belajar bahasa Inggris daring untuk pengguna di Indonesia. Dengan membuat akun, kamu setuju dengan syarat ini dan dengan Kebijakan Privasi.</p>
	<h2>2. Akun</h2>
	<ul>
		<li>Kamu harus berusia minimal 13 tahun. Pengguna di bawah 18 tahun perlu izin orang tua atau wali.</li>
		<li>Satu akun untuk satu orang. Jaga kerahasiaan kata sandi dan kode masuk. Kami tidak pernah meminta keduanya lewat chat, telepon, atau email.</li>
		<li>Kami boleh menangguhkan akun yang dipakai untuk penipuan, berbagi akun secara massal, mengganggu sistem, atau melanggar hukum.</li>
	</ul>
	<h2>3. Konten dan AI</h2>
	<ul>
		<li>Skor pengucapan, koreksi tulisan, perkiraan band, dan level adalah perkiraan otomatis, bukan nilai ujian resmi.</li>
		<li>Pemeran di video dan audio dibuat dengan AI. Materi disusun dan diperiksa manusia sebelum terbit.</li>
		<li>Sertifikat menunjukkan hasil tes di Lancar dan tidak menggantikan sertifikat lembaga ujian resmi.</li>
		<li>Semua materi adalah milik Lancar dan hanya untuk pemakaian pribadi. Dilarang menyalin atau menjual ulang.</li>
	</ul>
	<h2>4. Paket berbayar</h2>
	<ul>
		<li>Harga tertera dalam rupiah. Harga coret adalah harga normal yang berlaku setelah masa promo berakhir.</li>
		<li>Langganan berlaku 30 hari sejak pembayaran berhasil dan tidak diperpanjang otomatis.</li>
		<li>Kuota bulanan (menit telepon latihan, menit penilaian pengucapan, koreksi tulisan) tidak terbawa ke bulan berikutnya. Top-up telepon cepat berlaku sampai habis.</li>
		<li>Refund mengikuti Kebijakan Refund.</li>
	</ul>
	<h2>5. Batas tanggung jawab</h2>
	<p>Kami berusaha agar layanan berjalan baik, tetapi tidak menjamin layanan selalu tersedia tanpa gangguan. Tanggung jawab kami paling besar sebesar jumlah yang kamu bayar dalam 30 hari terakhir.</p>
	<h2>6. Perubahan</h2>
	<p>Kalau syarat ini berubah, kami kabari lewat email atau di aplikasi paling lambat 14 hari sebelum berlaku.</p>
	<h2>7. Hukum dan kontak</h2>
	<p>Syarat ini tunduk pada hukum Republik Indonesia. Pertanyaan dan keluhan dapat disampaikan lewat halaman <a href="/bantuan">Bantuan</a>.</p>
</Legal>
