# Arah desain Lancar

Subjek: pelatih ngomong English untuk orang Indonesia umur 18 sampai 30 (pejuang beasiswa, pencari kerja, karyawan muda).
Tugas utama halaman depan: bikin pengunjung mulai tes level gratis.

## Ide

Buku tulis bergaris yang dikoreksi guru. Semua elemen meminjam benda di buku tulis: garis biru, garis margin merah,
coretan pulpen merah, stabilo kuning, sampul biru. Satu bagian yang berani: hero berisi lembar koreksi yang hidup.
Sisanya tenang dan rapi.

## Warna (masing-masing satu arti)

| Nama | Hex | Dipakai untuk |
| --- | --- | --- |
| kertas | #FFFFFF | latar |
| garis | #DCE6F7 | garis buku, pembatas tipis |
| margin | #F0B4B4 | garis margin merah muda di kiri lembar |
| tinta | #1C3D99 | tombol utama, tautan, angka penting (pulpen biru) |
| arang | #23262D | teks utama |
| pensil | #5D6372 | teks pendukung |
| koreksi | #CC2F2B | hanya untuk coretan dan catatan guru, juga pesan salah |
| stabilo | #FFE45C | hanya untuk menandai versi yang benar |

Mode gelap: "papan tulis", latar #1B2027, garis #2B3340, tinta #9DB4FF, koreksi #FF8A80, stabilo tetap kuning redup.

## Huruf

- Fraunces 600 sampai 700, ukuran optik besar, untuk judul. Tracking sedikit rapat di ukuran besar.
- Figtree 400/600 untuk isi, 17px dengan jarak baris 1.6, panjang baris maksimal 68 karakter.
- Caveat 600 hanya untuk tulisan tangan guru (warna koreksi). Tidak dipakai untuk hiasan lain.
- Skala: 14, 17, 21, 27, 36, 52, 68.

## Tata letak

Rata kiri semua, seperti menulis dari garis margin. Tidak ada judul rata tengah.

```
| margin merah | judul besar, rata kiri          | lembar bergaris: koreksi hidup |
|              | kalimat pendukung               |  pilih kalimat → coretan merah |
|              | [Cek level gratis]              |  muncul satu per satu          |
```

- Masalah: tiga kalimat yang salah, dicoret, dengan catatan guru di sampingnya. Tanpa kartu.
- Cara belajar: urutan 1 sampai 4 ditulis di kolom margin, isinya di baris bergaris.
- Pemeran: daftar absen kelas (tabel nama, peran, keterangan).
- Level: penggaris 0 sampai 16 dengan pembagian CEFR.
- Harga: Premium besar di atas kertas, dua pilihan lain sebagai catatan di sampingnya.
- Penutup: pita warna sampul buku.

## Prinsip

1. Satu momen gerak: coretan di hero. Selain itu hanya respons klik.
2. Kartu hanya kalau isinya memang benda terpisah (paket harga, sertifikat).
3. Tidak ada label kecil di atas judul, tidak ada titik tengah sebagai pemisah, tidak ada huruf kapital semua.
4. Merah = salah, kuning = benar, biru = bisa diklik. Tidak ada warna dekorasi lain.
