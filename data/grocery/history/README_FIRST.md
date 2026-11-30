# FrontierMinds — Historical backfill batches (existing importer-compatible)

These files were derived from the user-supplied `files.zip`; no prices, units, dates or
source references were fabricated. The transformation removes ONLY the 3 extra research
columns from import CSVs, preserves them in `source_provenance_manifest.csv`,
and keeps original source row IDs. No production data was changed.

## Import order and dates

Each folder has EXACTLY the 25-column `wpb_grocery_prices.csv` and 12-column
`wpb_grocery_stores.csv` matching the current admin importer. Use the
**snapshot date in the folder name** as the date in the admin form. Never upload
all five folders at once. Never tick `replace_published`.

- `2026-10-30` — 99 price rows, 6 store records, 594 expanded listings
- `2026-11-06` — 58 price rows, 4 store records, 232 expanded listings
- `2026-11-11` — 98 price rows, 6 store records, 588 expanded listings
- `2026-11-13` — 57 price rows, 4 store records, 228 expanded listings
- `2026-11-27` — 78 price rows, 5 store records, 252 expanded listings

A historical snapshot may contain only one supermarket source. That's expected.
Its source flyer validity and claimed publication date remain in the CSV and
provenance manifest. The 2026-10-28 El Bodegon flyer claimed publication on
2026-10-30, so its import snapshot is dated 2026-10-30 (conservative evidence
timing), with its original 2026-10-28 offer-validity date unchanged. A published
date earlier than offer start is not treated as the offer's valid date.

## EXISTING NOVEMBER 25 PRODUCTION SNAPSHOT: DO NOT REPLACE

The previous 482-row batch includes the following **already represented editions**:
- Presidente PRES-A 2026-11-25
- Presidente PRES-B 2026-11-25
- El Bodegon BOD 2026-11-25
- Tapatia TAP 2026-11-20
- Bravo BRAVO 2026-11-19

These are intentionally NOT included in the five backfill imports.
The 441-row `wpb_grocery_prices.csv` in the uploaded ZIP is NOT a replacement
for the complete published Nov-25 dataset. Do NOT upload it.

## Before publishing

1. Deploy the compatible FrontierMinds code first, including the fix to current
   offer selection across partial snapshot batches. Otherwise importing a new
   partial batch would hide other supermarkets from `current()`.
2. Inspect source claims (especially the 99 El Bodegon Oct 28 offers,
   first reported available Oct 30) and historical store applicability.
3. In `/admin/grocery-prices`, select a snapshot date and upload the matching
   price/store CSV pair, **without** `replace_published`, to stage a draft.
4. Review row counts and matching store counts for that draft.
5. Publish only after that verification. Recheck current listings and archive.
6. Repeat the process for the next historical snapshot.

**Security:** This archive contains no Supabase credentials. Admin authentication
is required to import. The original historical flyer PDFs are not in the ZIP;
this process verifies internal consistency, not real-world prices.

**Research:** Historical advertised sale prices are not verified checkout
prices or regular shelf-price observations. These records cannot justify
calibrated uncertainty, missing-week backfilling, or consumer-savings claims.
