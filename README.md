# Lancar

Web belajar ngomong English untuk orang Indonesia. SvelteKit di Cloudflare Workers, dengan D1, KV, dan R2.

Repo ini **private**. Jangan pernah commit `.dev.vars`, kunci API, atau data pengguna.

## Yang sudah jadi (tahap 1 sampai 3)

- Halaman depan, harga dengan harga coret yang otomatis kembali normal setelah 31 Januari 2027, bantuan, Syarat, Privasi, Refund (draf).
- Akun: daftar, verifikasi email, masuk, kode OTP untuk perangkat baru, lupa dan ganti kata sandi, keluar dari semua perangkat, unduh data, hapus akun.
- Tes level: 3 set soal, penilaian di server, kunci jawaban dan transkrip listening tidak pernah dikirim ke browser, speaking dinilai Azure lalu rekaman dibuang, tes ulang tidak menurunkan level.
- Sertifikat dengan kode cek dan halaman verifikasi publik.

Listening aktif otomatis setelah file audio ada di R2 (`audio/placement/<id soal>.mp3`). Speaking aktif setelah `AZURE_SPEECH_KEY` diisi.

## Keamanan yang sudah terpasang

- Kata sandi: PBKDF2-SHA256 600.000 iterasi, daftar sandi umum ditolak.
- Sesi: token acak di cookie `__Host-` HttpOnly, Secure, SameSite=Lax. Di database hanya disimpan HMAC-nya.
- Perangkat baru wajib kode OTP lewat email. Akun dikunci 15 menit setelah 8 kali salah. Rate limit per IP dan per email.
- CSRF: cek Origin untuk semua permintaan yang mengubah data, ditambah pengecekan bawaan SvelteKit.
- Header: CSP ketat (tanpa script pihak ketiga), HSTS, X-Frame-Options DENY, Permissions-Policy.
- Tes keamanan otomatis di CI, termasuk memastikan kunci jawaban tidak ikut ke bundle browser.

## Menjalankan di komputer sendiri

```bash
npm install
cp .dev.vars.example .dev.vars   # isi SESSION_PEPPER dengan 64 karakter acak: openssl rand -hex 32
npm run dev
```

Database lokal dibuat dan dimigrasi otomatis saat halaman pertama dibuka (hanya di mode dev). Email tidak dikirim di lokal; isinya muncul di terminal.

```bash
npm run check   # cek tipe
npm test        # tes otomatis
npm run build
```

## Deploy ke Cloudflare (dikerjakan pemilik)

1. Hubungkan repo ini ke Cloudflare: Workers & Pages → Create → Import a repository → pilih `lancar`. Build command `npm run build`.
2. D1, KV, dan R2 dibuat otomatis saat deploy pertama (lihat `cloudflare.config.ts`).
3. Isi secret di Workers → lancar → Settings → Variables and Secrets: `SESSION_PEPPER`, `RESEND_API_KEY`, `EMAIL_FROM`, `AZURE_SPEECH_KEY`, `AZURE_SPEECH_REGION`, `GEMINI_KEY_TEXT`, `GEMINI_KEY_VOICE`, `AI_GATEWAY_URL`, `MIDTRANS_SERVER_KEY`, `ADMIN_EMAILS`.
4. Jalankan migrasi database: `npx cf d1 migrations apply <id database>` (id ada di dashboard D1).

## Struktur

- `src/routes`: halaman dan API.
- `src/lib/server`: kode yang hanya jalan di server (auth, kripto, database, AI).
- `migrations`: skema D1.
- `content/placement`: soal tes level.
- `tests`: tes otomatis.
