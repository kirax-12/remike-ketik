# KetikCepat — Tes Kecepatan Mengetik Bahasa Indonesia

Satu kalimat, 60 detik, langsung ketahuan kecepatan mengetikmu. KetikCepat
menampilkan satu kalimat Bahasa Indonesia dari kumpulan 24 kalimat wajar
sehari-hari, lalu menilai ketikanmu persis per karakter secara langsung:
yang benar menyala gelap, yang salah ditandai merah, dan ada karet penanda
di posisi karakter yang sedang diketik.

## Cara penilaian

- **Aturan karakter:** persis sama dengan kalimat yang tampil — huruf
  besar/kecil dan tanda baca ikut dinilai. Backspace boleh dipakai untuk
  memperbaiki.
- **WPM (words per minute):** `(karakter benar / 5) / menit berlalu`.
  Satu "kata" standar dihitung 5 karakter benar. Contoh: 250 karakter benar
  dalam 60 detik = 50 WPM; 125 karakter benar dalam 30 detik = 50 WPM.
- **Akurasi:** `karakter benar / total karakter yang diketik × 100%`.
- **Waktu:** timer 60 detik mulai pada ketikan pertama. Kalau kalimat
  selesai lebih dulu, tes langsung berakhir dan WPM dihitung dari waktu
  tempuh sebenarnya. Kalau waktu habis, input terkunci.
- **Kejujuran:** menempel teks (paste) dimatikan di area ketik.

Rumus penilaian ada di `src/lib/scoring.ts` dan bisa dicek dengan skrip di
`scripts/check-scoring.ts`.

## Fitur

- 24 kalimat Bahasa Indonesia yang wajar dan bervariasi (bukan pengucapan
  sulit atau kalimat jebakan).
- Penilaian langsung per karakter dengan penanda posisi (caret) yang
  berkedip, plus HUD sisa waktu, WPM langsung, dan akurasi saat mengetik.
- Hasil akhir: WPM besar, akurasi, karakter benar/salah/total, waktu tempuh.
- Tombol **Ulangi kalimat ini** dan **Kalimat baru**.
- Riwayat 10 hasil terakhir beserta rekor WPM terbaik, tersimpan di
  `localStorage` lengkap dengan tanggal — tetap ada setelah halaman ditutup.
- Tampilan responsif, area ketik monospace yang fokus untuk dibaca lama.

## Teknologi

- React 19 + TypeScript
- Vite 8
- CSS biasa (tanpa framework), variabel warna di `src/index.css`
- Tanpa backend dan tanpa API eksternal — semua berjalan di browser

## Menjalankan

```bash
npm install
npm run dev      # server pengembangan
npm run build    # build produksi ke dist/
npm run preview  # pratinjau hasil build
```

## Struktur

```
src/
  App.tsx            — alur tes, timer, HUD, hasil, dan riwayat
  index.css          — seluruh gaya
  lib/
    sentences.ts     — kumpulan kalimat + pemilih acak
    scoring.ts       — hitungan WPM dan akurasi (fungsi murni)
scripts/
  check-scoring.ts   — cek hitungan WPM dengan kasus tetap
```

---

Dibuat oleh **Remike Dev (Wiranata Sutoyo)** sebagai bagian dari portofolio
pengembangan web.
