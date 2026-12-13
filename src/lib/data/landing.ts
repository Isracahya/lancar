// Pemeran tetap. Wajah, suara, dan video dibuat dengan AI dan diberi label jujur.
export const CAST = [
	{ i: 'KI', c: '#1c3d99', name: 'Kirana', role: 'Guru utama', note: 'Membuka setiap unit, menulis catatan merah di jawabanmu, dan mengirim laporan mingguan.' },
	{ i: 'RF', c: '#1d7048', name: 'Rafael', role: 'Teman sekantor', note: 'Staf marketing di Jakarta yang baru naik jabatan. Lawan bicaramu untuk rapat, email, dan urusan kantor.' },
	{ i: 'AL', c: '#a2481f', name: 'Alya', role: 'Mahasiswi', note: 'Semester akhir, lagi siapin beasiswa ke luar negeri. Teman latihan wawancara dan ujian.' },
	{ i: 'LI', c: '#5b3a94', name: 'Liam', role: 'Konsultan dari Australia', note: 'Baru pindah ke Jakarta. Ngomongnya cepat dengan logat Australia, pas buat melatih telinga.' },
	{ i: 'SE', c: '#0d6573', name: 'Selena', role: 'Resepsionis hotel di Bali', note: 'Melayani tamu dari banyak negara. Ketemu dia di skenario hotel, bandara, dan restoran.' },
	{ i: 'MI', c: '#7f2944', name: 'Michel', role: 'Manajer', note: 'Atasan Rafael. Tegas tapi adil. Dia yang mewawancaraimu dan jadi lawan negosiasi.' }
] as const;

/** Pembagian CEFR di penggaris level 0 sampai 16. */
export const BANDS = [
	{ cefr: 'Pra-A1', from: 0, to: 0, title: 'Mulai dari nol', lang: 'Penjelasan penuh dalam bahasa Indonesia.', units: ['Alfabet dan bunyi yang sering tertukar', 'Angka, hari, dan jam', 'Memperkenalkan diri'] },
	{ cefr: 'A1', from: 1, to: 2, title: 'Percakapan dasar', lang: 'Penjelasan penuh dalam bahasa Indonesia.', units: ['Pesan makanan dan minuman', 'Kegiatan sehari-hari', 'Tanya arah dan waktu'] },
	{ cefr: 'A2', from: 3, to: 4, title: 'Cerita pengalaman', lang: 'Penjelasan penuh dalam bahasa Indonesia.', units: ['Cerita kejadian kemarin', 'Rencana liburan', 'Chat dan email kerja singkat'] },
	{ cefr: 'B1', from: 5, to: 7, title: 'Mandiri di kantor', lang: 'Campuran Indonesia dan English.', units: ['Minta tolong dan minta izin', 'Wawancara kerja', 'Menyampaikan pendapat'] },
	{ cefr: 'B2', from: 8, to: 10, title: 'Diskusi dan persiapan IELTS', lang: 'English, kamus Indonesia selalu tersedia.', units: ['Presentasi dan negosiasi', 'Esai argumentasi', 'Rapat dengan logat berbeda'] },
	{ cefr: 'C1', from: 11, to: 13, title: 'Kerja dan kuliah tingkat lanjut', lang: 'English.', units: ['Idiom dan nada bicara', 'Membaca laporan rumit', 'Debat terstruktur'] },
	{ cefr: 'C2', from: 14, to: 16, title: 'Setara pengguna mahir', lang: 'English.', units: ['Membujuk dan bernegosiasi', 'Menulis untuk publikasi', 'Bicara spontan topik apa pun'] }
] as const;

/** Isi satu pelajaran, ditampilkan sebagai daftar isi. Contoh diambil dari unit pilot Level 6. */
export const CONTENTS = [
	{ name: 'Grammar', level: 'Level 0 sampai 16', what: 'Dijelaskan pakai bahasa Indonesia, fokus ke kesalahan yang khas orang Indonesia, lalu langsung dipakai dalam kalimat.', example: '"Can you" ke teman, "could you" ke rekan kerja, "would you mind" ke atasan. Bedanya di mana?' },
	{ name: 'Kosakata', level: '6 sampai 11 kata per pelajaran', what: 'Setiap kata ada arti, contoh kalimat, dan jadwal ulang otomatis supaya tidak lupa.', example: 'borrow dan lend, lalu ungkapan "I owe you one".' },
	{ name: 'Listening', level: 'Mulai Level 1', what: 'Dialog orisinal dengan logat berbeda, dari Jakarta sampai Australia, ditambah soal setelah mendengar.', example: 'Rafael minta tolong pinjam laptop ke Liam karena slide harus dikirim jam tiga.' },
	{ name: 'Speaking', level: 'Semua level', what: 'Ucapkan ulang dengan skor per kata, jawab pertanyaan, roleplay, sampai telepon dengan AI.', example: 'Minta izin pulang lebih awal ke Michel tanpa terdengar kasar.' },
	{ name: 'Menulis', level: 'Mulai Level 3', what: 'Email kerja, cerita, dan esai dikoreksi per kata, lengkap dengan versi yang lebih wajar.', example: 'Email singkat minta perpanjangan deadline ke klien.' },
	{ name: 'Persiapan ujian', level: 'Paket Ngobrol AI + Ujian', what: 'Simulasi IELTS, TOEFL ITP, dan TOEIC dengan timer. Writing dan speaking dinilai, bukan pilihan ganda.', example: 'IELTS Speaking part 2: ceritakan orang yang pernah membantumu.' }
] as const;

export const FAQ = [
	['Saya benar-benar mulai dari nol. Bisa?', 'Bisa. Level 0 sampai A2 dijelaskan penuh dalam bahasa Indonesia, mulai dari cara baca huruf dan bunyi.'],
	['Apa bedanya telepon hemat dan telepon cepat?', 'Telepon hemat sudah termasuk di paket, 60 menit sebulan untuk Premium. Ada jeda 1 sampai 2 detik sebelum AI menjawab. Telepon cepat responnya hampir tanpa jeda dan bisa dipotong seperti telepon biasa, dibeli lewat top-up 20 menit Rp25.900.'],
	['Sertifikatnya bisa menggantikan IELTS atau TOEFL?', 'Tidak. Sertifikat ini menunjukkan level CEFR kamu menurut tes kami. Untuk syarat beasiswa atau kerja tetap perlu tes resmi.'],
	['Bayarnya harus pakai kartu kredit?', 'Tidak perlu. Bisa QRIS, e-wallet, atau virtual account bank.'],
	['Kalau ternyata tidak cocok?', 'Pembelian pertama bisa refund penuh dalam 7 hari. Chat CS di WhatsApp, nanti dibantu.'],
	['Pemeran di video itu orang sungguhan?', 'Bukan. Wajah, suara, dan video pemeran dibuat dengan AI. Materinya disusun dan diperiksa manusia sebelum terbit.'],
	['Rekaman suara saya disimpan?', 'Tidak. Rekaman dinilai lalu langsung dihapus. Yang disimpan hanya skornya.']
] as const;
