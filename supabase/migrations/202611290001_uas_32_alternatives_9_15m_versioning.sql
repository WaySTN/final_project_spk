-- ============================================================================
-- LaptopMatch SPK AHP–SAW — Final UAS Revision Migration
-- (32 Alternatives A01–A32, Price Range Rp9.000.000–Rp15.000.000, 26 Responses,
-- Dataset Key Versioning & Legacy Research Code Audit Mapping)
-- Safe, non-destructive, fully backwards-compatible with historical v1 (7-alt)
-- and v2 (33-alt Rp9–11M) datasets, respondents, runs, and publications.
-- ============================================================================

-- 1. Extend alternative_datasets with dataset_key & per-dataset price range bounds
--    Existing historical datasets (v1 7-alt, v2 33-alt) keep 9.000.000–11.000.000.
alter table public.alternative_datasets
  add column if not exists dataset_key text,
  add column if not exists price_min_idr integer not null default 9000000
    check (price_min_idr > 0),
  add column if not exists price_max_idr integer not null default 11000000
    check (price_max_idr >= price_min_idr);

create unique index if not exists idx_alt_datasets_key_unique
  on public.alternative_datasets(dataset_key)
  where dataset_key is not null and dataset_key <> '';

-- 2. Expand alternatives.price_idr ceiling from 11.000.000 to 15.000.000
--    and store legacy_research_code + source_audit_note as non-PK audit metadata.
--    Note: composite unique (dataset_id, code) and UUID id isolate codes across versions.
alter table public.alternatives
  drop constraint if exists alternatives_price_idr_check;

alter table public.alternatives
  add constraint alternatives_price_idr_check
    check (price_idr >= 9000000 and price_idr <= 15000000);

alter table public.alternatives
  add column if not exists legacy_research_code text not null default '',
  add column if not exists source_audit_note text not null default '';

-- 3. Expand saw_runs.scenario constraint to include 32-alternative UAS final scenarios
alter table public.saw_runs
  drop constraint if exists saw_runs_scenario_check;

alter table public.saw_runs
  add constraint saw_runs_scenario_check
    check (
      scenario in (
        'primary_32_consistent',
        'sensitivity_32_all',
        'primary_33_consistent',
        'sensitivity_33_all',
        'primary_7_consistent',
        'sensitivity_7_all',
        'sensitivity_5_no_a6_a7',
        'custom'
      )
    );

-- 4. Update read-only criteria reference table to reflect latest UAS Rp9–15M scope
--    (Historical datasets & runs preserve their own price_min_idr/price_max_idr/c6_metric.)
update public.criteria
set
  definition = 'Harga penawaran ritel laptop dalam rentang anggaran penelitian Rp9.000.000–Rp15.000.000 inklusif. Semakin rendah harga, semakin menguntungkan.',
  measurement_source = 'Penawaran ritel/katalog terpilih pada snapshot audit 28 November 2026 (bukan harga real-time dan tidak termasuk ongkos kirim).'
where code = 'C1';

update public.criteria
set
  measurement_source = 'PassMark Software (cpubenchmark.net) daftar skor model prosesor terindeks pada audit 28 November 2026 (bukan uji unit laptop).'
where code = 'C2';

update public.criteria
set
  measurement_source = 'Spesifikasi resmi pabrikan / dokumentasi penjual sesuai konfigurasi SKU lintas 8 merek (1 TB dicatat sebagai 1.000 GB desimal).',
  notes = 'Pada dataset final 32 alternatif kapasitas SSD bervariasi (256 GB, 512 GB, dan 1.000 GB).'
where code = 'C4';

update public.criteria
set
  measurement_source = 'Spesifikasi resmi pabrikan / dokumentasi SKU lintas 8 merek (snapshot audit 28 November 2026).',
  notes = 'Kapasitas energi (Wh) digunakan sebagai indikator pendekatan (proksi) daya tahan dengan asumsi konsumsi daya setara; bukan jam penggunaan aktual. Dataset historis v1 (7 alternatif) tetap mempertahankan satuan jam.'
where code = 'C6';
