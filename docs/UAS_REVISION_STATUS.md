# Status Revisi Final UAS — LaptopMatch (32 Alternatif · Rp9–15 Juta · 26 Responden)

**Judul Penelitian:** Sistem Pendukung Keputusan Pemilihan Laptop bagi Mahasiswa pada Kisaran Harga Rp9.000.000–Rp15.000.000 Menggunakan Metode *Analytical Hierarchy Process* (AHP) dan *Simple Additive Weighting* (SAW)  
**Tim Peneliti:** Kelompok 13 — Wahyu Setiawan (23082010142), Lingga Dwi Al Farizi (23082010146), M. Ahnaf Zaki (23082010147)  
**Institusi:** Program Studi Sistem Informasi, Fakultas Ilmu Komputer, UPN "Veteran" Jawa Timur (Kelas D, 2026)  
**Dataset Aktif:** `spk13-2026-11-28-9-15jt-32` (Audit 28 November 2026)  
**Status Lingkungan Lokal:** **SELESAI & TERVERIFIKASI PENUH**  
**Status Supabase Produksi:** **SELESAI & TERVERIFIKASI** (migrasi `202611290001`, backup 9 tabel pra-impor, impor idempotent v3 `response_batches=2 / survey_responses=59 / alternative_datasets=3 [v1+v2+v3] / alternatives=72 / publications=3 [v3 provisional aktif 37 skenario]`, serta verifikasi RLS `anon` ditolak `42501`)  
**Status Deployment Vercel:** **LIVE & TERVERIFIKASI** (`https://finalprojectspk.vercel.app/` — seluruh halaman publik & API terkonfirmasi menayangkan v3 `A30` / Rp9–15 juta serta proteksi admin `401`/`307`)

---

## 1. Ringkasan Perubahan Versi Penelitian

Revisi ini memutakhirkan LaptopMatch agar selaras dengan laporan akhir UAS dan enam berkas sumber terbaru di `research/private/Paket_Revisi_LaptopMatch_UAS_32_9-15Juta_PRIVAT/`, tanpa membangun ulang proyek, tanpa mengubah tech stack, tanpa merombak desain **Nordic Slate & Deep Navy Ink**, dan tanpa menghapus histori versi sebelumnya.

| Aspek Penelitian | Arsip v1 (7 Alt) | Arsip v2 (33 Alt) | **Versi Final UAS v3 (32 Alt)** |
|---|---|---|---|
| Kunci dataset | `v1` | `v2` | **`spk13-2026-11-28-9-15jt-32` (`v3`)** |
| Rentang harga kelayakan | Rp9–11 juta | Rp9–11 juta | **Rp9.000.000–Rp15.000.000** (observasi Rp9.099.000–Rp13.649.000) |
| Alternatif aktif / kandidat | 7 / 7 (Lenovo) | 33 / 42 (9 arsip) | **32 / 42 (10 arsip `excluded_candidates`)** |
| Cakupan merek | 1 merek | 8 merek | **8 merek** (ASUS 9, Acer 7, HP 5, Lenovo 4, Axioo 2, TECNO 2, Infinix 2, MSI 1) |
| Pengkodean alternatif | `A1`–`A7` | Non-berurutan `A1`–`A42` | **Berurutan `A01`–`A32`** + metadata audit `legacy_research_code` (mis. `A47→A30`, `A14→A09`) |
| Panel responden AHP | 33 XLSX (17 lolos / 16 tidak) | 33 XLSX (17 / 16) | **26 CSV asli (8 lolos `CR ≤ 0,10`: `R04, R06, R09, R11, R13, R15, R16, R25`; 18 tidak lolos)** |
| CR gabungan (AIJ) | `0,00127449` | `0,00127449` | **`0,00816214132142`** (`λmax = 6,05060528`, `CI = 0,01012106`) |
| Bobot AHP (C1–C6) | `C1` tertinggi (`21,32%`) | `C1` tertinggi (`21,32%`) | **`C2` tertinggi (`23,10%`)**, `C3` (`20,38%`), `C4` (`17,47%`), `C1` (`15,67%`), `C6` (`15,60%`), `C5` (`7,78%`) |
| Kriteria C6 | Durasi video 1080p (`jam`) | Kapasitas baterai (`Wh`) | **Kapasitas baterai (`Wh`)** sebagai proksi daya tahan |
| Peringkat #1 & Terakhir | `#1 A7` (`0,953349`) | `#1 A33` (`0,834354`) / `#33 A11` | **`#1 A30` Acer Swift Lite 14 (`0,819239`)**, `#2 A29` (`0,783159`), `#3 A19` (`0,782575`), `#4 A20` (`0,779928`), `#5 A18` (`0,768900`), **`#32 A09` (`0,545360`)** |
| Sensitivitas 37 skenario | Legacy S1–S3 | `A33` 31/36 (`86,11%`) | **`A30` bertahan 36/36 (`100%`)** pada skenario yang diuji; peringkat #2 bergeser antara `A29`, `A19`, `A20` |
| Status publikasi | `provisional` | `provisional` | **`provisional`** (bersyarat sampai verifikasi akhir sumber oleh peneliti) |

---

## 2. Verifikasi Integritas Berkas & Kecocokan Hash SHA-256 (Phase 0)

Seluruh berkas sumber pada `research/private/Paket_Revisi_LaptopMatch_UAS_32_9-15Juta_PRIVAT/` cocok 100% terhadap `source_sha256` & `verification.source_hashes` pada JSON regresi:
- `SPK_Kelompok_13_AHP_SAW_9-15Juta_Rapi_32_Alternatif.xlsx` (16 sheet): `8c41232396c1f9d0187fc288091f058212cf448a816027ad172827e899ec8b6c` (**COCOK**)
- `DATA RESPON KUESIONER AHP — SPK KELOMPOK 13 - Jawaban Formulir 1.csv` (26 respons): `c0cc266fd482c00717f4e13af025bb43444757c14c15aa8e6a49080f36f5ebd8` (**COCOK**)
- `Laporan_Akhir_UAS_SPK_Kelompok_13_9-15Juta.docx`: `efbc400887e8491d6e1609fe741887c30cb87b42f4f844c52e8c407314935264` (**COCOK**)
- `Naskah UAS FP SPK D 2026.pdf`: `7fa5d9f358b7c19ecff37c04760d89e04ad1c8561312347eb9e3475be6d9c79e` (**COCOK**)
- Pemeriksaan Git (`git ls-files research/private/`): **0 berkas privat ter-track**; `.env.local` dan `research/private/` aman di `.gitignore`.

---

## 3. Daftar Berkas yang Ditambahkan & Diperbarui

### Basis Data & Migrasi Non-Destruktif
- `supabase/migrations/202611290001_uas_32_alternatives_9_15m_versioning.sql`: menambah `dataset_key`, `price_min_idr`, `price_max_idr` pada `alternative_datasets` (baris lama tetap Rp9–11 juta), memperluas batas check `alternatives.price_idr` ke Rp9–15 juta + kolom audit `legacy_research_code` & `source_audit_note`, menambah skenario `primary_32_consistent` & `sensitivity_32_all` pada `saw_runs`, dan memutakhirkan tabel referensi `criteria`.
- `supabase/migrations/202611290001_rollback_uas_32_alternatives_9_15m.sql`: prosedur rollback aman untuk publikasi, referensi kriteria, dan kolom baru.

### Engine, Parser, Repository, API, Ekspor & CLI
- `src/lib/decision/types.ts`, `criteria.ts` (`ahp-saw-v2.1.0`), `saw.ts`, `sensitivity.ts`: rentang harga dinamis per dataset (`priceMinIdr..priceMaxIdr`), skenario `primary_32_consistent` / `sensitivity_32_all`, dan ringkasan pergeseran peringkat non-pemenang pada `buildDecisionEvaluation`.
- `src/lib/import/laptops.ts`, `validation.ts`: parser JSON v3 (`dataset_version`, `scope.price_min..max`, `legacy_research_code`, `source_audit_note`, 10 `excluded_candidates`; mengabaikan `expected_regression`), parser **Workbook XLSX 16-sheet** (`Data_Alternatif` + `Lampiran_Sumber` + `Pemetaan_Kode` + `Kandidat` + `Sumber`), dan parser timestamp CSV Indonesia `DD/MM/YYYY HH:mm:ss`.
- `src/lib/repositories/types.ts`, `local-repository.ts`, `supabase-repository.ts`: isolasi penuh batch responden & versi dataset (`getAdminOverview` mencocokkan AHP run dengan `latestBatch.id`), preservasi `datasetKey`, `priceMinIdr..priceMaxIdr`, `legacyResearchCode`, dan `sourceAuditNote`.
- `src/lib/publication/sanitize.ts`, `src/lib/export/excel.ts`, `scripts/import-research.ts`, dan API routes (`alternatives`, `alternatives/import`, `saw/runs`, `publications`).

### Website Publik & Dashboard Admin
- Layout & Shell: `src/app/layout.tsx`, `src/components/public/public-shell.tsx`.
- Publik: `src/app/(public)/page.tsx`, `rekomendasi/page.tsx`, `laptop/page.tsx`, `laptop/[code]/page.tsx`, `metodologi/page.tsx`, `tentang/page.tsx`, `src/components/public/recommendation-explorer.tsx`, `catalog-explorer.tsx`, `compare-workbench.tsx`.
- Admin & Visualisasi: `src/app/admin/(protected)/kriteria/page.tsx`, `alternatif/page.tsx`, `perhitungan/sensitivitas/page.tsx`, `src/components/admin/alternatif-workbench.tsx`, `responden-workbench.tsx`, `saw-workbench.tsx`, `riwayat-workbench.tsx`, `src/components/decision/charts.tsx`, `weight-sensitivity-explorer.tsx`.

### Pengujian & Dokumentasi
- `tests/integration/uas-32-regression.test.ts` (baru), `tests/unit/saw.test.ts`, `tests/e2e/full-workflow.spec.ts`.
- `AGENTS.md`, `README.md`, `docs/UAS_REVISION_STATUS.md`, `docs/UAS_TEST_RESULTS.md`, `docs/UAS_SCREENSHOT_CHECKLIST.md`, dan 16 tangkapan layar aktual di `docs/uas-evidence/`.

---

## 4. Keterbatasan Penelitian & Kejujuran Akademik

1. **Snapshot Bukti 28 November 2026:** Harga, skor benchmark PassMark terindeks, dan spesifikasi bersumber dari arsip bukti halaman/katalog/indeks; sebagian bukti lama belum diverifikasi ulang independen. Bukan harga real-time dan bukan jaminan stok checkout.
2. **Status Publikasi `Provisional`:** Tidak pernah otomatis ditandai `final` sebelum peneliti memverifikasi bukti sumber akhir.
3. **Konteks Kuesioner Awal:** Kuesioner 26 responden semula membahas konteks Rp9–11 juta; perluasan alternatif ke Rp9–15 juta mempertahankan bobot panel eksploratif yang sama (bukan representasi seluruh mahasiswa Indonesia). Tanpa wawancara tambahan berdasarkan laporan konsultasi dosen.
4. **Proksi Kapasitas Baterai (`Wh`):** Kapasitas energi `Wh` adalah pendekatan pada asumsi konsumsi daya setara, bukan jaminan durasi jam pemakaian aktual.
5. **Batas 6 Kriteria:** GPU diskrit, kualitas panel layar, sistem operasi, garansi, dan ergonomi berada di luar perhitungan SAW.

---

## 5. Status Rollout Produksi, Backup & Rollback

- **Tahap 1–3 (Backup, Migrasi `202611290001`, Impor Idempotent v3 & Verifikasi RLS Supabase Produksi):** **SELESAI & LULUS** pada 29 November 2026 (`response_batches=2`, `survey_responses=59`, `alternative_datasets=3 [v1+v2+v3]`, `alternatives=72`, `publications=3 [v3 provisional aktif]`, kunci `anon` ditolak `42501` pada seluruh tabel sensitif).
- **Tahap 4 (Commit, Push GitHub & Verifikasi Live Vercel):** **SELESAI & LULUS** pada 29 November 2026 (`commit 1007a94` live di `https://finalprojectspk.vercel.app/`: seluruh rute publik `200 OK`, `/api/public/recommendation` bebas PII, `/api/admin/*` `401`, `/admin` `307 → /admin/login`).
- **Tahap 5 (Prosedur Rollback Jika Diperlukan):**
  1. **Rollback publikasi cepat:** aktifkan kembali publikasi v2 (`6a40d1e5-2fc8-4d57-94da-94d3106bc85f`) atau v1 melalui SQL/Riwayat.
  2. **Rollback kode Vercel:** *Instant Rollback* ke commit `b38244c` di dashboard Vercel.
  3. **Rollback skema:** jalankan `supabase/migrations/202611290001_rollback_uas_32_alternatives_9_15m.sql`.
