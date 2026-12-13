<script lang="ts">
	import Legal from '#lib/components/Legal.svelte';
	let { data } = $props();
</script>

<Legal title="Kebijakan Privasi" user={data.user}>
	<p>Kebijakan ini menjelaskan data apa yang kami kumpulkan, untuk apa, dan hakmu sesuai Undang-Undang Nomor 27 Tahun 2022 tentang Pelindungan Data Pribadi.</p>
	<h2>Data yang kami kumpulkan</h2>
	<ul>
		<li>Data akun: nama, email, kata sandi (disimpan dalam bentuk hash, tidak bisa dibaca siapa pun).</li>
		<li>Data belajar: jawaban tes, skor, progres pelajaran, kosakata, koreksi tulisan.</li>
		<li>Rekaman suara: dikirim ke penyedia penilaian pengucapan, dinilai, lalu dihapus. Kami hanya menyimpan skornya.</li>
		<li>Data teknis: alamat IP, jenis perangkat dan browser, untuk keamanan akun dan mencegah penyalahgunaan.</li>
		<li>Data pembayaran: nomor pesanan, paket, jumlah, metode, dan status. Data kartu atau rekening diproses oleh payment gateway dan tidak kami simpan.</li>
	</ul>
	<h2>Untuk apa data dipakai</h2>
	<ul>
		<li>Menjalankan layanan: menentukan level, menyusun pelajaran, memberi koreksi, menerbitkan sertifikat.</li>
		<li>Keamanan: kode masuk perangkat baru, mendeteksi tebak kata sandi, mencatat aktivitas penting.</li>
		<li>Mengirim email layanan (verifikasi, struk, pengingat masa paket). Email promo hanya kalau kamu setuju, dan bisa berhenti kapan saja.</li>
		<li>Memperbaiki layanan dengan data statistik yang tidak menyebut nama.</li>
	</ul>
	<h2>Pihak yang memproses data</h2>
	<p>Kami memakai penyedia hosting dan database, penyedia AI untuk koreksi dan percakapan, penyedia penilaian pengucapan, penyedia email, dan payment gateway. Mereka hanya memproses data sesuai perintah kami. Sebagian server penyedia berada di luar Indonesia. Kami tidak menjual data pribadimu.</p>
	<h2>Berapa lama disimpan</h2>
	<p>Data akun dan belajar disimpan selama akun aktif. Saat akun dihapus, data belajar dihapus dan sertifikat dicabut. Catatan transaksi disimpan tanpa nama dan email selama 10 tahun karena kewajiban perpajakan.</p>
	<h2>Hakmu</h2>
	<ul>
		<li>Mengakses dan mengunduh datamu dari halaman Akun.</li>
		<li>Memperbaiki data yang salah, misalnya nama.</li>
		<li>Menghapus akun beserta datanya dari halaman Akun.</li>
		<li>Menarik persetujuan email promo kapan saja.</li>
	</ul>
	<h2>Cookie</h2>
	<p>Kami hanya memakai cookie yang diperlukan: sesi login, penanda perangkat untuk keamanan, dan penanda tes level sebelum kamu punya akun. Tidak ada cookie iklan atau pelacak pihak ketiga.</p>
	<h2>Kalau terjadi kebocoran</h2>
	<p>Kami akan memberi tahu pengguna yang terdampak dan otoritas terkait paling lambat 3 x 24 jam setelah mengetahuinya, sesuai UU PDP.</p>
	<h2>Kontak</h2>
	<p>Pertanyaan tentang data pribadi bisa disampaikan lewat halaman <a href="/bantuan">Bantuan</a>.</p>
</Legal>
