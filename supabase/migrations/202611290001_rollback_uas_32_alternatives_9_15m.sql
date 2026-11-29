-- ============================================================================
-- ROLLBACK SCRIPT for 202611290001_uas_32_alternatives_9_15m_versioning.sql
-- WARNING: Execute ONLY if reverting the 32-alternative Rp9–15M migration.
-- Historical v1 (7-alt) & v2 (33-alt Rp9–11M) datasets & publications remain safe.
-- ============================================================================

-- Step 1: Restore previous active publication if a 32-alt snapshot was published
-- (Inspect first: select id, status, is_current, published_at from public.publications order by published_at desc;)
-- update public.publications set is_current = false, status = 'archived' where is_current = true;
-- update public.publications set is_current = true, status = 'provisional' where id = '<PREVIOUS_PUBLICATION_ID>';

-- Step 2: Restore criteria reference text back to Rp9–11M (26 Nov 2026)
update public.criteria
set
  definition = 'Harga penawaran ritel laptop dalam rentang anggaran penelitian Rp9.000.000–Rp11.000.000 inklusif. Semakin rendah harga, semakin menguntungkan.',
  measurement_source = 'Penawaran ritel terpilih pada snapshot audit 26 November 2026 (bukan harga real-time dan tidak termasuk ongkos kirim).'
where code = 'C1';

update public.criteria
set
  measurement_source = 'PassMark Software (cpubenchmark.net) skor model prosesor pada audit 26 November 2026 (bukan uji unit laptop).'
where code = 'C2';

update public.criteria
set
  measurement_source = 'Spesifikasi resmi pabrikan / dokumentasi SKU (audit 26 November 2026).'
where code = 'C6';

-- Step 3: Remove optional columns ONLY after deleting any >Rp11M alternatives / primary_32_consistent runs
-- drop index if exists public.idx_alt_datasets_key_unique;
-- alter table public.alternatives drop column if exists source_audit_note;
-- alter table public.alternatives drop column if exists legacy_research_code;
-- alter table public.alternative_datasets drop column if exists price_max_idr;
-- alter table public.alternative_datasets drop column if exists price_min_idr;
-- alter table public.alternative_datasets drop column if exists dataset_key;
-- alter table public.alternatives drop constraint if exists alternatives_price_idr_check;
-- alter table public.alternatives add constraint alternatives_price_idr_check check (price_idr >= 9000000 and price_idr <= 11000000);
