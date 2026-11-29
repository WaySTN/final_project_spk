# LaptopMatch — Sistem Pendukung Keputusan Pemilihan Laptop Mahasiswa (AHP–SAW)

**Judul Penelitian:**  
*Sistem Pendukung Keputusan Pemilihan Laptop bagi Mahasiswa pada Kisaran Harga Rp9.000.000–Rp15.000.000 Menggunakan Metode Analytical Hierarchy Process (AHP) dan Simple Additive Weighting (SAW).*

**Identitas Akademik:**  
Kelompok 13 (Kelas D) — Wahyu Setiawan (23082010142), Lingga Dwi Al Farizi (23082010146), M. Ahnaf Zaki (23082010147)  
Program Studi Sistem Informasi, Fakultas Ilmu Komputer, Universitas Pembangunan Nasional "Veteran" Jawa Timur (2026).

---

## Ringkasan Revisi Final UAS 2026 (32 Alternatif Rp9–15 Juta · 26 Responden)

Versi final UAS sistem telah diperbarui sesuai laporan akhir dan workbook 16-sheet sambil mempertahankan histori penelitian lama (**v1** 7 alternatif Lenovo & **v2** 33 alternatif Rp9–11 juta) secara terpisah dan aman:

- **Alternatif & Merek (`spk13-2026-11-28-9-15jt-32`):** **32 alternatif aktif (`A01`–`A32`)** lintas **8 merek** (ASUS 9, Acer 7, HP 5, Lenovo 4, Axioo 2, TECNO 2, Infinix 2, MSI 1) hasil seleksi dari **42 kandidat** pada rentang kelayakan **Rp9.000.000–Rp15.000.000** inklusif (harga observasi Rp9.099.000–Rp13.649.000; snapshot bukti **28 November 2026**). **10 kandidat dikeluarkan** disimpan terpisah sebagai arsip audit (`excluded_candidates`).
- **Responden AHP Terbaru (CSV 26 Respons):** **26 respons asli mahasiswa** (`8` lolos `CR ≤ 0,10`: `R04, R06, R09, R11, R13, R15, R16, R25`; `18` tidak lolos; **CR gabungan `0,00816214`**), digunakan tanpa wawancara tambahan sesuai laporan konsultasi kelompok dengan dosen.
- **Kriteria C6:** Menggunakan **kapasitas baterai (Wh)** sebagai indikator pendekatan (*proksi*) daya tahan baterai pada asumsi konsumsi daya setara (bukan durasi penggunaan aktual). Dataset historis v1 tetap mempertahankan satuan aslinya (`jam`).
- **Pemeringkatan & Analisis Sensitivitas Bobot (37 Skenario):**
  - Peringkat teratas: `#1 A30` Acer Swift Lite 14 Air Edition (`0,819239`), `#2 A29` Infinix XBook B14 Ryzen 7 (`0,783159`), `#3 A19` Axioo Hype 7 AMD X8-11 (`0,782575`), `#4 A20` TECNO Megabook T1 14 (`0,779928`), `#5 A18` Axioo Hype 5 AMD X6 (`0,768900`), hingga `#32 A09` ASUS Vivobook 14 (`0,545360`).
  - Uji sensitivitas **37 skenario** (1 baseline + 6 kriteria × 6 delta `±5%, ±10%, ±20%`, total bobot selalu `= 1`): `A30` bertahan di peringkat #1 pada **36/36 skenario (`100%`)** sementara posisi di bawahnya (seperti #2 antara `A29`, `A19`, `A20`) tetap bergeser sesuai bobot.

---

## Ringkasan Fitur

### Website Publik (Tanpa Login)
- **Beranda (`/`)**: Ringkasan penelitian dinamis 32 alternatif & 8 merek, rentang Rp9–15 juta, panel 8/26, CR `0,008162`, podium teratas (`A30`, `A29`, `A19`), gap aktual `#1` vs `#2`, grafik bobot AHP, dan disclaimer batasan ruang lingkup.
- **Rekomendasi (`/rekomendasi`)**: Pemeringkatan penuh 32 alternatif (`A01`–`A32`), pencarian & filter merek, batas harga hingga Rp15 juta, RAM, dan SSD (*tanpa mengubah ranking global*), panel **Evaluasi Hasil Keputusan**, grafik kontribusi berbobot, dan banner status publikasi (`provisional`/`final`).
- **Katalog (`/laptop`) & Detail (`/laptop/[code]`)**: Spesifikasi enam kriteria termasuk kapasitas baterai Wh (dengan catatan proksi), kode arsip riset lama (`legacy_research_code`), dekomposisi normalisasi ($r_{ij}$) & kontribusi bobot ($w_j r_{ij}$), serta 4 tautan sumber bukti audit.
- **Bandingkan (`/bandingkan`)**: Pencarian & filter merek untuk membandingkan maksimal 3 laptop berdampingan + dukungan cetak.
- **Metodologi (`/metodologi`) & Tentang (`/tentang`)**: Enam kriteria dinamis, skala pembobotan AHP lengkap (`1, 3, 5, 7, 9` & resiprokal), matriks AIJ, matriks X & R, **explorer interaktif 37 skenario sensitivitas** beserta contoh pergeseran non-pemenang, 9 referensi DOI, dan keterbatasan penelitian.

### Dashboard Administrator (`/admin`, Wajib Login)
- **Overview (`/admin`)**: Metrik aktual database per batch/dataset aktif (`26` respons / `8` lolos / `18` tidak lolos, `CR 0,00816214`, `32` alt + `10` arsip), alur kerja 5 tahap, shortcut cepat, dan log audit terbaru.
- **Kriteria (`/admin/kriteria`)**: Enam kriteria tetap (`C1`–`C6`) read-only sadar rentang harga & metrik C6, serta tabel **Skala Pembobotan AHP Lengkap**.
- **Responden (`/admin/responden`)**: Impor CSV/XLSX Google Forms dengan validasi 15 header & 390 token pecahan, isolasi versi batch (SHA-256), audit CR individual, dan inspeksi matriks 6×6 per responden.
- **Alternatif Laptop (`/admin/alternatif`)**: Impor JSON 32 alternatif / workbook 16-sheet XLSX / workbook arsip secara idempotent, filter merek, arsip 10 kandidat dikeluarkan, versioning (`draft` → `sealed`), duplikasi draft, dan CRUD dengan validasi batas harga per dataset.
- **Perhitungan AHP (`/admin/perhitungan/ahp`) & SAW (`/admin/perhitungan/saw`)**: Komputasi deterministik di server dengan transparansi penuh matriks X, nilai ekstrem, matriks R, kontribusi berbobot, dan peringkat.
- **Analisis Sensitivitas (`/admin/perhitungan/sensitivitas`)**: Matriks interaktif 6×6 (37 skenario), simulasi delta kustom (`-50%` s.d. `+50%`) secara read-only, serta tabel perbandingan 32 alternatif.
- **Riwayat & Publikasi (`/admin/riwayat`)**: Histori run immutable lintas versi (v1, v2, v3 terpisah), publikasi `provisional` vs gerbang verifikasi manusia untuk `final`, dan sanitasi payload publik.
- **Laporan & Ekspor (`/admin/laporan`)**: Unduh workbook Excel `.xlsx` **8-sheet** (termasuk `Sensitivitas Bobot 37`) ter-sanitasi formula injection (ekspor dinamis aplikasi, dibedakan dari workbook penelitian resmi 16-sheet).

---

## Persyaratan Lingkungan

- Node.js 20+ LTS (diuji pada Node.js 24 LTS) & npm 10+
- Akun/proyek **Supabase** (PostgreSQL + Auth + RLS) untuk penggunaan penuh & production
- (Opsional) **Vercel** untuk deployment aplikasi Next.js

---

## Instalasi & Konfigurasi Lokal

1. **Instal dependensi:**
   ```bash
   npm ci
   ```
2. **Siapkan berkas penelitian privat (jangan commit ke Git):**
   Tempatkan berkas penelitian di `research/private/` (sudah terdaftar di `.gitignore`).
3. **Salin dan isi environment variables:**
   ```bash
   cp .env.example .env.local
   ```
   Isi `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`, dan (khusus CLI lokal) `SUPABASE_SERVICE_ROLE_KEY`.
4. **Terapkan migrasi database non-destruktif di Supabase secara berurutan:**
   - `supabase/migrations/202611250001_initial_schema.sql`
   - `supabase/migrations/202611250002_rls_and_seed.sql`
   - `supabase/migrations/202611250003_table_grants.sql`
   - `supabase/migrations/202611260001_uas_33_alternatives_and_sensitivity.sql`
   - `supabase/migrations/202611290001_uas_32_alternatives_9_15m_versioning.sql` *(revisi final 32 alternatif Rp9–15 juta — rollback tersedia pada `202611290001_rollback_uas_32_alternatives_9_15m.sql`)*
5. **Impor dataset final 32 alternatif + CSV 26 responden secara idempotent via CLI:**
   ```bash
   npm run import:research -- \
     --survey "research/private/Paket_Revisi_LaptopMatch_UAS_32_9-15Juta_PRIVAT/DATA RESPON KUESIONER AHP — SPK KELOMPOK 13 - Jawaban Formulir 1.csv" \
     --laptops "research/private/Paket_Revisi_LaptopMatch_UAS_32_9-15Juta_PRIVAT/LaptopMatch_Dataset_32_9-15Juta_Regression.json" \
     --observed-at 2026-11-28 \
     --publish-provisional
   ```
6. **Jalankan server pengembangan:**
   ```bash
   npm run dev
   ```

---

## Perintah Pengujian & Kualitas Kode

```bash
npm run typecheck   # Pemeriksaan TypeScript strict mode
npm run lint        # Pemeriksaan ESLint (Next.js + React Hooks)
npm run test        # Unit test & regression test 32 alt + 33 alt + 7 alt (Vitest)
npm run build       # Production build Next.js
npm run test:e2e    # Pengujian End-to-End Playwright (desktop & mobile 360px)
```

---

## Dokumentasi Proyek

- [`AGENTS.md`](./AGENTS.md) — Aturan pengembangan & kontrak integritas penelitian versi final UAS.
- [`docs/UAS_REVISION_STATUS.md`](./docs/UAS_REVISION_STATUS.md) — Status lengkap revisi final 32 alternatif Rp9–15 juta, migrasi DB, panduan deployment & rollback.
- [`docs/UAS_TEST_RESULTS.md`](./docs/UAS_TEST_RESULTS.md) — Laporan hasil pengujian aktual lengkap (PASS/FAIL/NOT RUN) & regression tolerance `1e-7`.
- [`docs/UAS_SCREENSHOT_CHECKLIST.md`](./docs/UAS_SCREENSHOT_CHECKLIST.md) — Daftar lengkap 16 screenshot bukti nyata aplikasi terbaru di `docs/uas-evidence/`.
- [`docs/IMPLEMENTATION_PLAN.md`](./docs/IMPLEMENTATION_PLAN.md) · [`docs/ARCHITECTURE.md`](./docs/ARCHITECTURE.md) · [`docs/DATA_DICTIONARY.md`](./docs/DATA_DICTIONARY.md) · [`docs/CALCULATION_METHOD.md`](./docs/CALCULATION_METHOD.md) · [`docs/DEPLOYMENT.md`](./docs/DEPLOYMENT.md)
