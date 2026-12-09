# Desh Solar — Phase 6.1 verification foundation

## What this release does

Adds a pure TypeScript equipment compatibility engine, an intentionally empty verified-specification registry, and 12 repeatable synthetic regression tests. It does NOT change the Build Your System UI or product auto-selection; the existing Phase 6 guard must remain active.

## Important limitations

- No real catalog model has yet been approved. The registry starts empty deliberately.
- A manufacturer product name and power rating cannot prove compatibility.
- No output is an installation approval. `PASS_PRELIMINARY` is reserved for additional validated records but is not possible for a complete PV system with this conservative MPPT review gate.
- Per-MPPT string allocation, hot-cell Vmp based on module temperature coefficient, parallel battery busbar/fuse limits, surge duration, motor startup, battery BMS communications, local grid codes, protection, grounding, ventilation, and wire sizing still require qualified engineering review.
- The tests use fabricated **synthetic fixtures** only, not actual Desh Solar products.

## Before approving any real model

1. Confirm exact maker, full model/SKU and suffix against the catalog row.
2. Obtain official manufacturer datasheet/manual with direct source URL and revision.
3. Extract inverter phase, AC continuous/surge rating, PV Voc/MPPT/input power and per-input current limits, battery voltage and charge/discharge restrictions.
4. Extract battery usable energy, voltage range, charge/discharge BMS limits, chemistry, protocol, and manufacturer's inverter support list.
5. Extract PV Voc/Vmp/Isc/Imp/W and temperature coefficients; engineer strings for site minimum ambient and maximum cell temperature.
6. Record reviewer/date; run checks. Require a second reviewer before importing an approved record.
7. Only then wire reviewed catalog IDs to specs and render review findings. NEVER silently infer missing fields.

## Commands (Windows PowerShell)

```powershell
cd D:\desh-solar-website\frontend
node --experimental-strip-types scripts/test-equipment-compatibility.mjs
npm run build
git status -sb
```

Do not push if production build fails or source integration is unreviewed.
