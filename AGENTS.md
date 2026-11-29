# AGENTS.md — Instruksi Pengembangan LaptopMatch (SPK AHP–SAW)

Dokumen ini menjadi panduan wajib bagi setiap AI coding agent atau pengembang yang melanjutkan proyek **LaptopMatch**.

## 1. Identitas dan Prinsip Akademik

- **Aplikasi:** LaptopMatch — Sistem Pendukung Keputusan Pemilihan Laptop bagi Mahasiswa pada Kisaran Harga Rp9.000.000–Rp15.000.000 Menggunakan Metode AHP dan SAW.
- **Pemilik:** Kelompok 13 — Wahyu Setiawan (23082010142), Lingga Dwi Al Farizi (23082010146), M. Ahnaf Zaki (23082010147), Kelas D, Program Studi Sistem Informasi, Fakultas Ilmu Komputer, UPN "Veteran" Jawa Timur.
- **Bahasa:** Bahasa Indonesia untuk antarmuka pengguna, komunikasi, dan dokumentasi; bahasa Inggris untuk penamaan kode (variabel, fungsi, tipe, komponen, file).

## 2. Kontrak Data dan Integritas Penelitian (Versi Final UAS — 32 Alternatif Rp9–15 Juta)

1. **Versi Dataset Aktif (`spk13-2026-11-28-9-15jt-32` — 32 Alternatif Lintas 8 Merek):**
   - Total **42 kandidat** penelitian dievaluasi: **32 alternatif aktif** (`A01`–`A32` berurutan) masuk pemeringkatan SAW utama lintas **8 merek** (ASUS 9, Acer 7, HP 5, Lenovo 4, Axioo 2, TECNO 2, Infinix 2, MSI 1) dan **10 kandidat dikeluarkan** disimpan terpisah sebagai arsip audit (`excluded_candidates`, dilarang dimasukkan ke pemeringkatan utama).
   - **Isolasi kode lintas versi:** kode `A01`–`A32` hanya unik per `dataset_id` (identitas komposit `(dataset_id, code)` & UUID stabil). Kode riset lama (`legacy_research_code`, mis. `A47` → `A30`, `A14` → `A09`) disimpan semata sebagai metadata audit dan bukan primary key global.
   - **Histori dataset & responden lama wajib aman:** arsip **v1** (7 alternatif Lenovo, Rp9–11 juta, C6 satuan `jam`) dan **v2** (33 alternatif Rp9–11 juta, 33 responden / 17 konsisten) tetap tersimpan terpisah tanpa dihapus atau dicampurkan dengan versi terbaru.
2. **Enam kriteria tetap (C1–C6):**
   - `C1` Harga laptop (IDR integer, `cost`) — rentang filter kelayakan per versi dataset (`Rp9.000.000–Rp15.000.000` inklusif untuk v3; `Rp9.000.000–Rp11.000.000` untuk arsip v1/v2). Harga observasi v3: `Rp9.099.000–Rp13.649.000`.
   - `C2` Performa prosesor (PassMark CPU Mark, `benefit`)
   - `C3` Kapasitas RAM terpasang (GB, `benefit`)
   - `C4` Kapasitas SSD terpasang (GB, `benefit` — 1 TB dicatat sebagai `1.000` GB; variasi `256`, `512`, `1.000` GB)
   - `C5` Berat laptop (kg, `cost`)
   - `C6` **Versi UAS (v2 & v3):** Kapasitas baterai dalam satuan **Wh** (`battery_wh`, `benefit`) sebagai indikator pendekatan (*proksi*) daya tahan baterai dengan asumsi konsumsi daya setara. Dilarang menampilkan Wh sebagai jam, dilarang mengklaim Wh selalu menjamin durasi pemakaian aktual lebih lama, dan dilarang mengonversi satuan jam historis menjadi Wh tanpa sumber. **Dataset historis v1** mempertahankan satuan aslinya (`battery_hours`, jam video lokal 1080p PSREF).
3. **Panel Responden AHP Terbaru (CSV 26 Respons):**
   - Sumber primer AHP terbaru: CSV 26 respons mahasiswa (`8` lolos `CR ≤ 0,10`: `R04, R06, R09, R11, R13, R15, R16, R25`; `18` tidak lolos; `CR` gabungan `0,00816214132142`). Seleksi selalu dihitung dinamis, bukan hardcode ID.
   - Skala AHP: `{1, 3, 5, 7, 9, 1/3, 1/5, 1/7, 1/9}` (nilai genap `2, 4, 6, 8` tidak digunakan pada instrumen kuesioner). Parser wajib membaca pecahan numerik secara eksak (tanpa `eval`, tanpa `parseInt('1/3')`).
   - Berdasarkan hasil konsultasi yang dilaporkan kelompok dengan dosen, data kuesioner digunakan tanpa wawancara tambahan.
4. **Algoritma AHP:**
   - Matriks 6×6 resiprokal positif.
   - Eigenvector utama melalui **power iteration** (konvergensi `maxAbsDelta < 1e-12`, maks 10.000 iterasi). Jangan diganti dengan metode rata-rata baris normalisasi.
   - `RI = 1.24` untuk `n = 6`, ambang konsistensi `CR <= 0.10` tanpa pembulatan.
   - Agregasi kelompok dengan rata-rata geometrik (AIJ: `exp(mean(log(a_ij)))`).
5. **Algoritma SAW & Analisis Sensitivitas Bobot (37 Skenario):**
   - Normalisasi benefit `x_ij / max(x_j)`, cost `min(x_j) / x_ij`, presisi penuh (tie tolerance `1e-12`), normalisasi ulang wajib saat himpunan alternatif berubah.
   - Analisis sensitivitas perubahan satu bobot (*One-At-A-Time*): `w'_k = w_k * (1 + delta)`, `w'_j = w_j * (1 - w'_k) / (1 - w_k)` untuk `j != k`, `sum(w') = 1`, matriks `R` tetap, pada `delta ∈ {-20%, -10%, -5%, +5%, +10%, +20%}` untuk `C1..C6` (36 skenario + 1 baseline = 37 skenario). Pada v3, `A30` (Acer Swift Lite 14 Air Edition) bertahan di peringkat #1 pada 36/36 skenario yang diuji sementara peringkat non-pemenang (seperti #2 antara `A29`, `A19`, `A20`) tetap bergeser. Simulasi sensitivitas **dilarang** mengubah bobot AHP asli atau menimpa snapshot aktif.
6. **Larangan keras:**
   - Jangan pernah memodifikasi atau menghapus file asli di `research/private/`.
   - Jangan menaruh data mentah responden di `public/` atau commit ke Git.
   - Jangan menggunakan bagian `expected_regression` pada JSON sebagai input aplikasi atau hardcode bobot, skor, maupun peringkat.
   - Jangan mengarang responden, harga, spesifikasi, stok, gambar SKU, hasil wawancara, atau URL sumber.
   - Jangan mengubah jawaban responden untuk menurunkan CR atau menyembunyikan responden tidak konsisten.
   - Jangan mempublikasikan dataset baseline secara otomatis sebagai `final` (wajib `provisional` sampai verifikasi manusia).

## 3. Arsitektur dan Standar Kode

- `src/lib/decision/*` harus **pure TypeScript** (tanpa dependensi React, database, atau HTTP) agar deterministik dan mudah diuji.
- Validasi dan komputasi selalu dijalankan di sisi server (`Route Handlers` / `Server Actions`).
- Semua akses `/admin` (kecuali `/admin/login`) dan `/api/admin/*` wajib diverifikasi di server-side + RLS PostgreSQL.
- Desain UI: **Nordic Slate & Deep Navy Ink** minimalis (`#ffffff`, `#f8fafc`, `#f1f5f9`, `#e2e8f0`, `#cbd5e1`, `#1e293b`, `#475569`, `#64748b`, aksen `#1e3a5f`, hover `#162d4a`, tint `#eff4fa`), tanpa blok hitam berat, warna semantik hanya untuk status validasi, tanpa emoji sebagai ikon, angka tabel menggunakan `tabular-nums` dan format `id-ID`.

## 4. Perintah Verifikasi Wajib

Sebelum menyatakan perubahan selesai, jalankan:
```bash
npm run typecheck
npm run lint
npm run test
npm run build
```
Untuk E2E (Playwright):
```bash
npm run test:e2e
```
