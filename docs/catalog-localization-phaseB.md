# Desh Solar — Phase B foundation

This is **not** the completed website translation. It adds a central, deterministic, type-safe field translation module, an explicit review status for unapproved titles, and regression tests. Existing pages remain unchanged.

## Audit baseline (2026-12-14)
- 605 merged catalog products; 6,555 text field instances.
- 3,316 review-required instances, represented by 724 unique field values.
- Eight legacy exact-dictionary conflicts require consolidation (see conflict report).
- Catalog name field has 605 unique review candidates; *do not blindly translate model strings*.

## Integration contract
- Import `localizeCatalogField` in a single presentation adapter with product data and locale.
- For names, use `localizeCatalogTitle(name, id, locale, approvedTitleOverrides)` after approved per-ID translations exist.
- Keep IDs, models, brands, price data, numeric calculations and technical units unchanged.
- `needs_review` is not equivalent to automatically untranslated in the existing UI because legacy regex transforms still exist.
- Existing disconnected translators remain in service until Phase C swaps them; avoid double translation.
- Audit report CSVs and images embedded in product artwork are out of scope for automated text mapping.

## Eight conflict pairs to review
1. Two forms of `Use panel wattage...` with different Bangla versions.
2. `Large Backup` (বড় ব্যাকআপ / দীর্ঘ ব্যাকআপ).
3. Two different translations of `A complete package is a planning path...`.
4. Two different translations of `A solar pump package is a planning path...`.
5. `Portable` (বহনযোগ্য / পোর্টেবল).
6. `Confirm exact model` (সঠিক মডেল নিশ্চিত করুন / নির্দিষ্ট মডেল যাচাই করুন).
7. `Loads` (ব্যবহার / বিদ্যুৎ ব্যবহারকারী যন্ত্র).

Do not delete or overwrite the legacy entries before agreeing on terminology and checking the UI.

## Verification
1. `node --experimental-strip-types scripts/test-catalog-localization.mjs`
2. `npm run build`
3. `git diff --check`
4. After manual QA, stage exactly the three new files and commit/push.

## Next step
Phase B.2: approved per-product title overrides, coverage thresholds, and unified presentation adapter. Phase C then replaces legacy translations incrementally, with browser tests across seven product categories.
