# LAW-SPEC: India Statutory Gratuity (15/26, ₹20L / ₹25L Cap) & EPF/EPS Split (12% / 8.33% / 3.67%) (`in-gratuity-epf`)

## 1. Metadata & Effective Window
- **App Slug**: `in-gratuity-epf`
- **Jurisdiction**: India (IN — Ministry of Labour & Employment / EPFO / DoPPW)
- **Statute / Scheme**: Payment of Gratuity Act 1972 Sec 4(2) (15/26 × (Basic + DA) × Rounded Years, ≥ 5 Rounded Years Eligibility including 4y 7m / 4y 240d round-up, ₹20,00,000 Private/Covered Sec 10(10)(ii) Tax-Free Cap & ₹25,00,000 Central Govt DA ≥ 50% Cap) & EPF & MP Act 1952 (12% Employee EPF; Employer 12% Split into 8.33% EPS Capped at ₹15,000 Wage Ceiling = ₹1,250/mo + Remaining Employer EPF)
- **Active Law Window**: `2026-01-01` to `2026-12-31`
- **Review Due (`reviewDue`)**: `2027-01-15`
- **Currency & Rounding**: INR (₹); rounded HALF_UP to 2 decimal places (paise).
- **R0 Status**: `R0-VERIFIED`

## 2. Official Primary Sources
| ID | Authority | Document / Page | Official URL |
|---|---|---|---|
| S1 | Chief Labour Commissioner / Ministry of Labour & Employment | Payment of Gratuity Act, 1972 (Sec 4(2) 15/26 Formula, >6 Months Round-Up Rule, 5-Year Eligibility, ₹20,00,000 Statutory Tax-Free Ceiling S.O. 1420(E)) | https://labour.gov.in/ |
| S2 | Employees' Provident Fund Organisation (EPFO / epfindia.gov.in) | EPF & EPS Contribution Rates (12% Employee; Employer 8.33% EPS Capped at ₹15,000 Wage Ceiling = ₹1,250/mo + Remainder to EPF) | https://www.epfindia.gov.in/ |
| S3 | Department of Pension & Pensioners' Welfare (DoPPW) | O.M. on Enhancement of Maximum Limit of Retirement Gratuity and Death Gratuity by 25% to ₹25,00,000 (on DA reaching 50%, effective 01-01-2024, in force 2026) | https://pensionersportal.gov.in/ |

## 3. Statutory Parameters, Rules & Exact Formula

### 3.1 Input Fields & Cross-Field Guards
| Field | Type | Range / Enum | Default | Guard / Validation Rule |
|---|---|---|---|---|
| `monthlyBasicDaInr` | money | `0.00..10000000.00` | `52000.00` | Last drawn monthly Basic Salary + Dearness Allowance (DA) in INR (ungrouped, ≤ 2 decimals). |
| `completedYears` | integer | `0..50` | `5` | Completed years of continuous service. |
| `extraMonths` | integer | `0..11` | `0` | Additional completed months (`> 6` rounds up `+1` year under Sec 4(2) of Payment of Gratuity Act). |
| `sectorCap` | enum | `private`, `central_govt` | `private` | Statutory tax-free gratuity ceiling: `private` = ₹20,00,000 (Sec 10(10)(ii)); `central_govt` = ₹25,00,000 (7th CPC DA ≥ 50%). |
| `epfWageRule` | enum | `full_basic`, `capped_15k` | `full_basic` | EPF contribution wage basis: `full_basic` (12% on full Basic+DA) or `capped_15k` (12% capped at ₹15,000 statutory wage ceiling). |

### 3.2 Core Statutory Constants (2026, S1, S2, S3)
1. **Gratuity Eligibility & Round-Up**:
   - `roundedYears = completedYears + (extraMonths > 6 ? 1 : 0)`.
   - Eligible when `roundedYears >= 5` (including `4 years 7 months` / judicial 4y 240d rule -> `roundedYears = 5`).
2. **Gratuity Formula & Tax-Exempt Ceilings**:
   - `rawGratuityInr = gratuityEligible ? roundHalfUp((monthlyBasicDaInr × 15 × roundedYears) / 26) : 0`.
   - `gratuityCapInr`: **`₹20,00,000`** (`private`, S1) or **`₹25,00,000`** (`central_govt`, S3).
   - `taxFreeGratuityInr = min(rawGratuityInr, gratuityCapInr)`; `taxableGratuityInr = max(0, rawGratuityInr - taxFreeGratuityInr)`.
3. **EPF / EPS Split (on Basic + DA, S2)**:
   - `epfWage = (epfWageRule === 'capped_15k') ? min(monthlyBasicDaInr, 15000) : monthlyBasicDaInr`.
   - Employee EPF: **`12%`** (`roundHalfUp(epfWage × 12 / 100)`).
   - Employer EPS: **`8.33%`** capped at statutory ₹15,000 wage ceiling (`epfWage >= 15000 ? ₹1,250.00 : roundHalfUp(epfWage × 833 / 10000)`).
   - Employer EPF: `employeeEpfMonthlyInr - employerEpsMonthlyInr` (exact `3.67%` on wages ≤ ₹15,000; `₹550` at ₹15,000 cap + `12%` of excess above ₹15,000 under `full_basic`).
   - Total Monthly EPF Deposit: `employeeEpfMonthlyInr + employerEpfMonthlyInr`.
   - Annual Employee EPF: `employeeEpfMonthlyInr × 12` (Finance Act 2021 Sec 10(11)/10(12) flags interest on employee EPF > ₹2,50,000/yr as taxable).

### 3.3 Exact Calculation Algorithm
```text
roundedYears = completedYears + ((extraMonths > 6) ? 1 : 0)
gratuityEligible = (roundedYears >= 5)
rawGratuityInr = gratuityEligible ? roundHalfUp((monthlyBasicDaInr * 15 * roundedYears) / 26) : 0
gratuityCapInr = (sectorCap == 'central_govt') ? 2500000.00 : 2000000.00
taxFreeGratuityInr = min(rawGratuityInr, gratuityCapInr)
taxableGratuityInr = max(0, rawGratuityInr - taxFreeGratuityInr)

epfWage = (epfWageRule == 'capped_15k') ? min(monthlyBasicDaInr, 15000.00) : monthlyBasicDaInr
employeeEpfMonthlyInr = roundHalfUp(epfWage * 12 / 100)
employerEpsMonthlyInr = (epfWage >= 15000.00) ? 1250.00 : roundHalfUp(epfWage * 833 / 10000)
employerEpfMonthlyInr = employeeEpfMonthlyInr - employerEpsMonthlyInr
totalMonthlyEpfInr = employeeEpfMonthlyInr + employerEpfMonthlyInr
annualEmployeeEpfInr = employeeEpfMonthlyInr * 12
```

## 4. Independent Ground-Truth Spot Checks (7 Cases)
1. **Case 1 (Basic+DA ₹52,000, 5 years 0 months -> 52,000 × 15 × 5 / 26 = ₹1,50,000.00)**: `monthlyBasicDaInr=52000, completedYears=5, extraMonths=0, roundedYears=5, gratuityEligible=true, rawGratuityInr=150000.00, taxFreeGratuityInr=150000.00` (S1).
2. **Case 2 (Round-up rule: Basic+DA ₹52,000, 5 years 7 months -> 6 years -> ₹1,80,000.00)**: `monthlyBasicDaInr=52000, completedYears=5, extraMonths=7, roundedYears=6, gratuityEligible=true, rawGratuityInr=180000.00` (S1).
3. **Case 3 (Under 5 years: 4 years 5 months -> 4 years < 5 -> ineligible ₹0.00)**: `monthlyBasicDaInr=52000, completedYears=4, extraMonths=5, roundedYears=4, gratuityEligible=false, rawGratuityInr=0.00` (S1).
4. **Case 4 (₹20 Lakh tax-free cap hit: Basic+DA ₹2,60,000, 20 years, private -> raw ₹30,00,000, tax-free capped at ₹20,00,000.00, taxable ₹10,00,000.00)**: `monthlyBasicDaInr=260000, completedYears=20, extraMonths=0, sectorCap=private, rawGratuityInr=3000000.00, taxFreeGratuityInr=2000000.00, taxableGratuityInr=1000000.00` (S1).
5. **Case 5 (EPF/EPS split on ₹50,000 Basic+DA -> Employee EPF ₹6,000/mo; Employer EPS capped at ₹1,250/mo; Employer EPF ₹4,750/mo)**: `monthlyBasicDaInr=50000, epfWageRule=full_basic, employeeEpfMonthlyInr=6000.00, employerEpsMonthlyInr=1250.00, employerEpfMonthlyInr=4750.00, totalMonthlyEpfInr=10750.00` (S2).
6. **Case 6 (T2 Fix — 4y 7m boundary rounds up to 5 years -> eligible ₹1,50,000.00)**: `monthlyBasicDaInr=52000, completedYears=4, extraMonths=7, roundedYears=5, gratuityEligible=true, rawGratuityInr=150000.00` (S1).
7. **Case 7 (Central Govt ₹25 Lakh cap: Basic+DA ₹2,60,000, 20 years, central_govt -> raw ₹30,00,000, tax-free ₹25,00,000.00, taxable ₹5,00,000.00)**: `monthlyBasicDaInr=260000, completedYears=20, extraMonths=0, sectorCap=central_govt, rawGratuityInr=3000000.00, taxFreeGratuityInr=2500000.00, taxableGratuityInr=500000.00` (S3).

## 5. Uncertainties & Open Questions
- None.

## 6. Change Verification Gate Log
| Date | Verified By | Status | Summary | Sources Checked |
|---|---|---|---|---|
| 2026-12-31 | codex-law-backfill | `verified-enacted-in-force` | Verified India Gratuity (15/26 formula, >6m round-up, 5y floor, ₹20L cap) and EPF/EPS (12% / 8.33% capped at ₹1,250) across 5 independent spot checks before runtime audit. | S1, S2 |
| 2026-12-31 | R0 Auditor P2-T4-B6 IN | `implementation-bug` | MISMATCH (MED): calc.js matches Cases 1-5, but checks raw serviceYears >= 5 instead of roundedYears >= 5 (rejecting 4y 7m boundary). | S1, S2 |
| 2027-01-01 | T2-MEDIUM #14 Upgrade | `verified-enacted-in-force` | Resolved 4y 7m eligibility bug (`roundedYears >= 5`), added ₹25L Central Govt cap option & ₹15k EPF wage cap option, migrated to `calculator-kit v1.2` single-engine `descriptor.json` with 34 independent hand-calculated Oracles. | S1, S2, S3 |
