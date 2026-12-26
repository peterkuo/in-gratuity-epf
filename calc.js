'use strict';

// Official India statutory constants (2025–2026):
// - Payment of Gratuity Act, 1972 Sec 4(2) & (Amendment) Act, 2018 / IT Act Sec 10(10): ₹20,00,000 cap
// - EPFO interest rate (FY 2024–25 / 2025–26): 8.25% p.a. on monthly running balance, credited annually
// - EPS wage ceiling: ₹15,000/month (8.33% capped at ₹1,250/month)
// - Finance Act 2021 Sec 10(11)/10(12) proviso: ₹2,50,000/yr employee EPF tax-free interest cap
const GRATUITY_TAX_FREE_CAP = 2000000;
const GRATUITY_MIN_YEARS = 5;
const EPF_RATE_PCT = 8.25;
const EPF_ANNUAL_RATE = 0.0825;
const EPS_WAGE_CAP = 15000;
const EPS_MAX_MONTHLY = 1250;
const EPF_EMP_TAX_CAP_YEARLY = 250000;

function clampInt(value, min, max, fallback) {
  const n = Number(value);
  if (!Number.isFinite(n)) return fallback;
  return Math.min(max, Math.max(min, Math.round(n)));
}

function normalizeConfig(raw = {}) {
  return {
    schemaVersion: 1,
    basicDA: clampInt(raw.basicDA, 5000, 1000000, 50000),
    serviceYears: clampInt(raw.serviceYears, 0, 45, 5),
    serviceMonths: clampInt(raw.serviceMonths, 0, 11, 7),
    existingEpf: clampInt(raw.existingEpf, 0, 50000000, 350000),
    projectYears: clampInt(raw.projectYears, 1, 40, 10),
    salaryGrowthPct: clampInt(raw.salaryGrowthPct, 0, 20, 5),
    gratuityMode: raw.gratuityMode === 'uncovered' ? 'uncovered' : 'covered',
    epfMode: raw.epfMode === 'capped15k' ? 'capped15k' : 'full',
    inspectYear: clampInt(raw.inspectYear, 0, 40, 10)
  };
}

function computeGratuity(cfg) {
  const c = normalizeConfig(cfg);
  const totalMonths = c.serviceYears * 12 + c.serviceMonths;
  // Covered establishments (Sec 4(2)): > 6 months in last year rounds up.
  // Uncovered establishments (Sec 10(10)(iii)): only completed years count.
  const roundedYears = c.gratuityMode === 'covered'
    ? (c.serviceMonths > 6 ? c.serviceYears + 1 : c.serviceYears)
    : c.serviceYears;
  const divisor = c.gratuityMode === 'covered' ? 26 : 30;
  const formulaAmount = Math.round((15 / divisor) * c.basicDA * roundedYears);
  const eligible = c.serviceYears >= GRATUITY_MIN_YEARS;
  // Judicial 4y 240d interpretation (~56 months) for awareness when under 5 full years
  const nearFiveYr = !eligible && totalMonths >= 56;
  const statutoryPayable = eligible ? formulaAmount : 0;
  const taxFreeAmount = eligible ? Math.min(GRATUITY_TAX_FREE_CAP, statutoryPayable) : 0;
  const taxableExcess = eligible ? Math.max(0, statutoryPayable - GRATUITY_TAX_FREE_CAP) : 0;
  const capExceeded = statutoryPayable > GRATUITY_TAX_FREE_CAP;
  const projectedAtFiveYears = Math.round((15 / divisor) * c.basicDA * GRATUITY_MIN_YEARS);
  const status = capExceeded
    ? 'capped'
    : eligible
      ? 'eligible'
      : nearFiveYr
        ? 'near'
        : 'ineligible';

  return {
    basicDA: c.basicDA,
    years: c.serviceYears,
    months: c.serviceMonths,
    roundedYears,
    divisor,
    eligible,
    nearFiveYr,
    formulaAmount,
    statutoryPayable,
    taxFreeAmount,
    taxableExcess,
    capExceeded,
    projectedAtFiveYears,
    status
  };
}

function computeMonthlyEpfSplit(basicDA, epfMode) {
  const wage = epfMode === 'capped15k' ? Math.min(basicDA, EPS_WAGE_CAP) : basicDA;
  const employeeMonthly = Math.round(wage * 0.12);
  const employerTotal12 = Math.round(wage * 0.12);
  const epsMonthly = wage > EPS_WAGE_CAP
    ? EPS_MAX_MONTHLY
    : Math.min(EPS_MAX_MONTHLY, Math.round(wage * 0.0833));
  const employerEpfMonthly = Math.max(0, employerTotal12 - epsMonthly);
  const totalEpfMonthly = employeeMonthly + employerEpfMonthly;
  const annualEmployeeEpf = employeeMonthly * 12;
  return {
    wage,
    employeeMonthly,
    epsMonthly,
    employerEpfMonthly,
    totalEpfMonthly,
    annualEmployeeEpf,
    exceedsTaxFreeEmpCap: annualEmployeeEpf > EPF_EMP_TAX_CAP_YEARLY
  };
}

function computeEpfProjection(cfg) {
  const c = normalizeConfig(cfg);
  const currentSplit = computeMonthlyEpfSplit(c.basicDA, c.epfMode);
  const currentGratuity = computeGratuity(c);
  const monthlyRate = EPF_ANNUAL_RATE / 12;

  let balance = c.existingEpf;
  let totalEmployeeAdded = 0;
  let totalEmployerAdded = 0;
  let totalInterest = 0;

  const series = [{
    year: 0,
    basicDA: c.basicDA,
    balance,
    principal: c.existingEpf,
    interest: 0,
    gratuity: currentGratuity.statutoryPayable
  }];

  let lastFutureGratuity = currentGratuity;

  for (let y = 1; y <= c.projectYears; y++) {
    const yearBasicDA = Math.round(c.basicDA * Math.pow(1 + c.salaryGrowthPct / 100, y - 1));
    const split = computeMonthlyEpfSplit(yearBasicDA, c.epfMode);
    let running = balance;
    let yearInterest = 0;
    let yearEmp = 0;
    let yearEr = 0;
    for (let m = 0; m < 12; m++) {
      running += split.totalEpfMonthly;
      yearInterest += running * monthlyRate;
      yearEmp += split.employeeMonthly;
      yearEr += split.employerEpfMonthly;
    }
    const creditedInterest = Math.round(yearInterest);
    balance = running + creditedInterest;
    totalEmployeeAdded += yearEmp;
    totalEmployerAdded += yearEr;
    totalInterest += creditedInterest;

    const endBasicDA = Math.round(c.basicDA * Math.pow(1 + c.salaryGrowthPct / 100, y));
    lastFutureGratuity = computeGratuity({
      ...c,
      basicDA: endBasicDA,
      serviceYears: c.serviceYears + y
    });

    series.push({
      year: y,
      basicDA: endBasicDA,
      balance,
      principal: c.existingEpf + totalEmployeeAdded + totalEmployerAdded,
      interest: totalInterest,
      gratuity: lastFutureGratuity.statutoryPayable
    });
  }

  return {
    currentSplit,
    openingBalance: c.existingEpf,
    finalBalance: balance,
    totalPrincipal: c.existingEpf + totalEmployeeAdded + totalEmployerAdded,
    totalEmployeeAdded,
    totalEmployerAdded,
    totalInterest,
    futureGratuity: lastFutureGratuity,
    series
  };
}

function computeCalculation(raw = {}) {
  const config = normalizeConfig(raw);
  config.inspectYear = Math.min(config.projectYears, config.inspectYear);
  const gratuity = computeGratuity(config);
  const epf = computeEpfProjection(config);
  const inspected = epf.series[config.inspectYear] || epf.series[epf.series.length - 1];
  return {
    config,
    gratuity,
    epf,
    inspected,
    combinedNow: gratuity.statutoryPayable + config.existingEpf,
    combinedProjected: epf.finalBalance + epf.futureGratuity.statutoryPayable
  };
}

if (typeof module !== 'undefined') {
  module.exports = {
    GRATUITY_TAX_FREE_CAP,
    GRATUITY_MIN_YEARS,
    EPF_RATE_PCT,
    EPF_ANNUAL_RATE,
    EPS_WAGE_CAP,
    EPS_MAX_MONTHLY,
    EPF_EMP_TAX_CAP_YEARLY,
    normalizeConfig,
    computeGratuity,
    computeMonthlyEpfSplit,
    computeEpfProjection,
    computeCalculation
  };
}
