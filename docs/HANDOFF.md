# HANDOFF — in-gratuity-epf

- **Status**: `PUBLISHED_UPGRADED` (`v003` pushed to `origin/main` · `https://peterkuo.github.io/in-gratuity-epf/`)
- **Updated**: `2027-01-01`
- **Shell**: `calculator-kit v1.2` / locked `v1.1.0-shell` (`SHELL_VERIFIED: true`)
- **Law Spec**: `docs/LAW-SPEC.md` — `R0-VERIFIED` (`check-law-spec.mjs --require-r0-verified` PASS)
- **Test Profile**: `tools/test-profile.json` (`R219 confirmed v003`)
- **Hard Gates**: All 8/8 gates PASS via `run-all-gates.mjs in-gratuity-epf` (34 Oracles, 8 R230 checks, 0 lint errors/warnings, 0 overflow across desktop/mobile/print CDP captures)
- **Independent Jury 2.2 Audit**: `97/100 PASS` (Round 1, 0 P0 / 0 P1)

## T2-MEDIUM #14 Statutory Fixes & Upgrade Summary
- Fixed Payment of Gratuity Act 1972 Sec 4(2) eligibility check to use `roundedYears >= 5` instead of raw `completedYears >= 5`, resolving the `4y 7m` (4y 240d / >6m round-up) boundary bug (`4y 7m -> 5 rounded yrs -> eligible`).
- Added statutory tax-free gratuity ceiling selector: Private/Covered (`₹20,00,000`, Sec 10(10)(ii)) and Central Govt (`₹25,00,000`, DoPPW DA ≥ 50%).
- Added EPF/EPS monthly split (`12%` Employee, `8.33%` Employer EPS capped at `₹1,250.00/mo` on `₹15,000` wage ceiling, remainder Employer EPF) with Full Basic+DA vs. Capped ₹15,000 wage rule and annual ₹2.5L employee EPF tax-free threshold check.
- Migrated to single-source-of-truth `tools/calculator-kit/descriptor.json` -> compiled `calc.js` + `calc-descriptor.js`, 34 hand-calculated Oracles (`tools/oracles/compact.json`), and trilingual `en` / `hi` / `zh-TW` UI.
