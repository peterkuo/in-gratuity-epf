# LAW-SPEC: India Statutory Gratuity (15/26, ₹20 Lakh Cap) & EPF/EPS Split (12% / 8.33% / 3.67%) (`in-gratuity-epf`)

## 1. Metadata & Effective Window
- **App Slug**: `in-gratuity-epf`
- **Jurisdiction**: India (IN — Ministry of Labour & Employment / EPFO)
- **Statute / Scheme**: Payment of Gratuity Act 1972 (15/26 × (Basic + DA) × Rounded Years, >= 5 Years Eligibility, ₹20 Lakh Tax-Free Cap) & EPF Act 1952 (12% Employee EPF; Employer 12% Split Into 8.33% EPS Capped at Statutory Wage Ceiling + Remaining EPF)
- **Active Law Window**: `2026-01-01` to `2026-12-31`
- **Review Due (`reviewDue`)**: `2027-01-15`
- **Currency & Rounding**: INR (₹); rounded half-up to 2 decimal places (`r2`).
- **R0 Status**: `DRAFT`

## 2. Official Primary Sources
| ID | Authority | Document / Page | Official URL |
|---|---|---|---|
| S1 | Chief Labour Commissioner / Ministry of Labour & Employment | Payment of Gratuity Act, 1972 (15/26 Formula, >6 Months Round-Up Rule, 5-Year Eligibility, ₹20,00,000 Statutory Tax-Free Ceiling) | https://labour.gov.in/ |
| S2 | Employees' Provident Fund Organisation (EPFO / epfindia.gov.in) | EPF & EPS Contribution Rates (12% Employee; Employer 8.33% EPS Capped at ₹15,000 Wage Ceiling = ₹1,250/mo + Remainder to EPF) | https://www.epfindia.gov.in/ |

## 3. Statutory Parameters, Rules & Exact Formula

### 3.1 Input Fields & Cross-Field Guards
| Field | Type | Range / Enum | Default | Guard / Validation Rule |
|---|---|---|---|---|
| `monthlyBasicDaInr` | number | `> 0` | `52000` | Last drawn monthly Basic Salary + Dearness Allowance (DA) in INR. |
| `completedYears` | integer | `>= 0` | `5` | Completed years of continuous service. |
| `extraMonths` | integer | `0..11` | `0` | Additional months (`> 6` rounds up `+1` year under Payment of Gratuity Act). |

### 3.2 Core Statutory Constants (2026, S1, S2)
1. **Gratuity Eligibility**: `completedYears >= 5` (or `4 years 7 months` -> rounded to `5`).
2. **Gratuity Formula**: `gratuity = (monthlyBasicDaInr × 15 × roundedYears) / 26`; statutory tax-free ceiling **`₹20,00,000`** (`₹20 lakh`).
3. **EPF / EPS Split (on Basic + DA)**:
   - Employee EPF: **`12%`** (`0.12 × basicDa`).
   - Employer EPS: **`8.33%`** capped at statutory ₹15,000 wage ceiling (`max ₹1,250/mo`); Employer EPF = `12% × basicDa - employerEps`.

### 3.3 Exact Calculation Algorithm
```text
roundedYears = completedYears + ((extraMonths > 6) ? 1 : 0)
gratuityEligible = (roundedYears >= 5)
rawGratuityInr = gratuityEligible ? round2((monthlyBasicDaInr * 15 * roundedYears) / 26) : 0
taxFreeGratuityInr = min(rawGratuityInr, 2000000)
employeeEpfMonthlyInr = round2(monthlyBasicDaInr * 0.12)
employerEpsMonthlyInr = round2(min(monthlyBasicDaInr, 15000) * 0.0833) # ₹1,250 at ₹15k cap
employerEpfMonthlyInr = round2(employeeEpfMonthlyInr - employerEpsMonthlyInr)
```

## 4. Independent Ground-Truth Spot Checks (5 Cases)
1. **Case 1 (Basic+DA ₹52,000, 5 years 0 months -> 52,000 × 15 × 5 / 26 = ₹1,50,000.00)**: `monthlyBasicDaInr=52000, completedYears=5, extraMonths=0, rawGratuityInr=150000` (S1).
2. **Case 2 (Round-up rule: Basic+DA ₹52,000, 5 years 7 months -> 6 years -> ₹1,80,000.00)**: `monthlyBasicDaInr=52000, completedYears=5, extraMonths=7, roundedYears=6, rawGratuityInr=180000` (S1).
3. **Case 3 (Under 5 years: 4 years 5 months -> 4 years < 5 -> ineligible ₹0.00)**: `monthlyBasicDaInr=52000, completedYears=4, extraMonths=5, gratuityEligible=false, rawGratuityInr=0` (S1).
4. **Case 4 (₹20 Lakh tax-free cap hit: Basic+DA ₹2,60,000, 20 years -> raw ₹30,00,000, tax-free capped at ₹20,00,000.00)**: `monthlyBasicDaInr=260000, completedYears=20, extraMonths=0, rawGratuityInr=3000000, taxFreeGratuityInr=2000000` (S1).
5. **Case 5 (EPF/EPS split on ₹50,000 Basic+DA -> Employee EPF ₹6,000/mo; Employer EPS capped at ₹1,250/mo; Employer EPF ₹4,750/mo)**: `monthlyBasicDaInr=50000, employeeEpfMonthlyInr=6000, employerEpsMonthlyInr=1250, employerEpfMonthlyInr=4750` (S2).

## 5. Uncertainties & Open Questions
- Runtime discrepancy (`MISMATCH`, `MED`): `calc.js` (`computeGratuity`, `computeMonthlyEpfSplit`) matches Cases 1–5 (`150,000`, `180,000`, `0`, `3,000,000/2,000,000`, and `6,000/1,250/4,750`), but line 46 checks `c.serviceYears >= 5` instead of `roundedYears >= 5`, returning `eligible: false` (`₹0`) for 4 years 7 months instead of 5 rounded years (`₹1,50,000`).

## 6. Change Verification Gate Log
| Date | Verified By | Status | Summary | Sources Checked |
|---|---|---|---|---|
| 2026-12-31 | codex-law-backfill | `verified-enacted-in-force` | Verified India Gratuity (15/26 formula, >6m round-up, 5y floor, ₹20L cap) and EPF/EPS (12% / 8.33% capped at ₹1,250) across 5 independent spot checks before runtime audit. | S1, S2 |
| 2026-12-31 | R0 Auditor P2-T4-B6 IN | `implementation-bug` | MISMATCH (MED): calc.js matches Cases 1-5, but checks raw serviceYears >= 5 instead of roundedYears >= 5 (rejecting 4y 7m boundary). | S1, S2 |
