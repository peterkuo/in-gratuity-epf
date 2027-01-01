'use strict';
// Auto-generated calculator-kit descriptor payload for classic script & CommonJS adapters.
(function (root) {
  const descriptor = Object.freeze({
  "schemaVersion": "1.0.0",
  "id": "in-gratuity-epf",
  "revision": "1.2.0",
  "mode": "production",
  "templates": [
    "A",
    "B",
    "D"
  ],
  "crossPeriodPolicy": "eventDate",
  "LAW_META": {
    "region": "IN",
    "jurisdiction": "India (Ministry of Labour & Employment / EPFO / DoPPW)",
    "taxYear": 2026,
    "effectiveFrom": "2026-01-01",
    "effectiveTo": "2026-12-31",
    "reviewDue": "2027-01-15",
    "authority": "Ministry of Labour & Employment / EPFO / DoPPW (Payment of Gratuity Act 1972 & EPF Act 1952)",
    "officialUrl": "https://labour.gov.in/",
    "checkedAt": "2027-01-01",
    "timeZone": "Asia/Kolkata",
    "sources": [
      "Chief Labour Commissioner / Ministry of Labour & Employment — Payment of Gratuity Act, 1972 (Sec 4(2): 15/26 × (Basic+DA) × Rounded Years, >6m round-up, >=5 rounded years eligibility, ₹20,00,000 tax-free cap under Sec 10(10)(ii)): https://labour.gov.in/",
      "Employees' Provident Fund Organisation (EPFO) — EPF & EPS Contribution Rates (12% Employee EPF; Employer 8.33% EPS capped at ₹15,000 wage ceiling = ₹1,250/mo + remainder to Employer EPF): https://www.epfindia.gov.in/",
      "Department of Pension & Pensioners' Welfare (DoPPW) — Central Govt Retirement/Death Gratuity Ceiling enhanced to ₹25,00,000 on DA reaching 50%: https://pensionersportal.gov.in/"
    ],
    "exclusions": [
      "Uncovered establishments under Sec 10(10)(iii) (15/30 completed-years formula) and multi-year EPF interest compounding projections are excluded from the statutory snapshot.",
      "Employer EDLI (0.5% capped at ₹75/mo) and EPF administrative charges (0.5%) are not deducted from employee take-home pay and are excluded from the EPF/EPS split."
    ],
    "assumptions": [
      "All INR amounts are rounded HALF_UP to 2 decimal places (paise).",
      "Service extraMonths > 6 rounds up +1 year (including 4y 7m -> 5 rounded years, satisfying the 5-year / 4y 240d statutory eligibility rule).",
      "Employer EPS is 8.33% of EPF wage capped at the statutory ₹15,000 wage ceiling (exact ₹1,250.00/mo at or above ₹15,000); Employer EPF receives the remaining balance of the 12% employer contribution."
    ]
  },
  "privacy": {
    "storage": "optIn",
    "share": "none",
    "shareFields": [],
    "allowSensitiveShare": false
  },
  "ruleSets": [
    {
      "id": "in-gratuity-epf-2026",
      "from": "2026-01-01",
      "toExclusive": "2027-01-01",
      "paramsRef": "in2026"
    }
  ],
  "format": {
    "currency": "INR",
    "moneyDigits": 2,
    "decimal": ".",
    "group": ",",
    "date": "YYYY-MM-DD",
    "rounding": "HALF_UP"
  },
  "inputs": [
    {
      "id": "monthlyBasicDaInr",
      "type": "money",
      "min": "0",
      "max": "1000000000",
      "default": "52000.00",
      "allowGrouping": false,
      "privacy": "private",
      "required": true
    },
    {
      "id": "completedYears",
      "type": "integer",
      "min": "0",
      "max": "50",
      "default": "5",
      "allowGrouping": false,
      "privacy": "private",
      "required": true
    },
    {
      "id": "extraMonths",
      "type": "integer",
      "min": "0",
      "max": "11",
      "default": "0",
      "allowGrouping": false,
      "privacy": "private",
      "required": true
    },
    {
      "id": "sectorCap",
      "type": "enum",
      "options": [
        "private",
        "central_govt"
      ],
      "default": "private",
      "privacy": "private",
      "required": true
    },
    {
      "id": "epfWageRule",
      "type": "enum",
      "options": [
        "full_basic",
        "capped_15k"
      ],
      "default": "full_basic",
      "privacy": "private",
      "required": true
    }
  ],
  "params": {
    "in2026": {
      "zero": "0",
      "one": "1",
      "five": "5",
      "six": "6",
      "twelve": "12",
      "fifteen": "15",
      "twentySix": "26",
      "hundred": "100",
      "epsRateBps": "833",
      "tenThousand": "10000",
      "epsWageCeilingPaise": "1500000",
      "epsMaxMonthlyPaise": "125000",
      "privateCapPaise": "200000000",
      "centralGovtCapPaise": "250000000",
      "validSectorTable": {
        "private": "1",
        "central_govt": "1"
      },
      "isCentralGovtTable": {
        "private": "0",
        "central_govt": "1"
      },
      "validEpfRuleTable": {
        "full_basic": "1",
        "capped_15k": "1"
      },
      "isEpfCappedTable": {
        "full_basic": "0",
        "capped_15k": "1"
      }
    }
  },
  "nodes": [
    {
      "id": "guardBasicDa",
      "op": "round.clamp",
      "args": [
        "$in.monthlyBasicDaInr"
      ],
      "hardMin": "0",
      "hardMax": "1000000000",
      "errorField": "monthlyBasicDaInr"
    },
    {
      "id": "guardYears",
      "op": "round.clamp",
      "args": [
        "$in.completedYears"
      ],
      "hardMin": "0",
      "hardMax": "50",
      "errorField": "completedYears"
    },
    {
      "id": "guardMonths",
      "op": "round.clamp",
      "args": [
        "$in.extraMonths"
      ],
      "hardMin": "0",
      "hardMax": "11",
      "errorField": "extraMonths"
    },
    {
      "id": "sectorValidRaw",
      "op": "lookup.exact",
      "args": [
        "$p.validSectorTable",
        "$in.sectorCap"
      ]
    },
    {
      "id": "guardSector",
      "op": "round.clamp",
      "args": [
        "$n.sectorValidRaw"
      ],
      "hardMin": "1",
      "hardMax": "1",
      "errorField": "sectorCap"
    },
    {
      "id": "epfRuleValidRaw",
      "op": "lookup.exact",
      "args": [
        "$p.validEpfRuleTable",
        "$in.epfWageRule"
      ]
    },
    {
      "id": "guardEpfRule",
      "op": "round.clamp",
      "args": [
        "$n.epfRuleValidRaw"
      ],
      "hardMin": "1",
      "hardMax": "1",
      "errorField": "epfWageRule"
    },
    {
      "id": "monthsRoundUp",
      "op": "logic.gt",
      "args": [
        "$n.guardMonths",
        "$p.six"
      ]
    },
    {
      "id": "roundBonus",
      "op": "logic.if",
      "args": [
        "$n.monthsRoundUp",
        "$p.one",
        "$p.zero"
      ]
    },
    {
      "id": "roundedYears",
      "op": "math.add",
      "args": [
        "$n.guardYears",
        "$n.roundBonus"
      ]
    },
    {
      "id": "gratuityEligible",
      "op": "logic.gte",
      "args": [
        "$n.roundedYears",
        "$p.five"
      ]
    },
    {
      "id": "gratuityDaysFactor",
      "op": "math.mul",
      "args": [
        "$p.fifteen",
        "$n.roundedYears"
      ]
    },
    {
      "id": "gratuityNum",
      "op": "math.mul",
      "args": [
        "$n.guardBasicDa",
        "$n.gratuityDaysFactor"
      ]
    },
    {
      "id": "formulaGratuityInr",
      "op": "math.divRound",
      "args": [
        "$n.gratuityNum",
        "$p.twentySix"
      ],
      "rounding": "HALF_UP"
    },
    {
      "id": "rawGratuityBranch",
      "op": "logic.if",
      "args": [
        "$n.gratuityEligible",
        "$n.formulaGratuityInr",
        "$p.zero"
      ]
    },
    {
      "id": "rawGratuityInr",
      "op": "math.add",
      "args": [
        "$n.rawGratuityBranch",
        "$p.zero"
      ]
    },
    {
      "id": "isCentralGovtInt",
      "op": "lookup.exact",
      "args": [
        "$p.isCentralGovtTable",
        "$in.sectorCap"
      ]
    },
    {
      "id": "isCentralGovt",
      "op": "logic.eq",
      "args": [
        "$n.isCentralGovtInt",
        "$p.one"
      ]
    },
    {
      "id": "gratuityCapRaw",
      "op": "logic.if",
      "args": [
        "$n.isCentralGovt",
        "$p.centralGovtCapPaise",
        "$p.privateCapPaise"
      ]
    },
    {
      "id": "gratuityCapInr",
      "op": "math.add",
      "args": [
        "$n.gratuityCapRaw",
        "$p.zero"
      ]
    },
    {
      "id": "taxFreeGratuityInr",
      "op": "math.min",
      "args": [
        "$n.rawGratuityInr",
        "$n.gratuityCapInr"
      ]
    },
    {
      "id": "taxableGratuityInr",
      "op": "math.sub",
      "args": [
        "$n.rawGratuityInr",
        "$n.taxFreeGratuityInr"
      ]
    },
    {
      "id": "isEpfCappedInt",
      "op": "lookup.exact",
      "args": [
        "$p.isEpfCappedTable",
        "$in.epfWageRule"
      ]
    },
    {
      "id": "isEpfCapped",
      "op": "logic.eq",
      "args": [
        "$n.isEpfCappedInt",
        "$p.one"
      ]
    },
    {
      "id": "cappedBasicDa",
      "op": "math.min",
      "args": [
        "$n.guardBasicDa",
        "$p.epsWageCeilingPaise"
      ]
    },
    {
      "id": "epfWageInr",
      "op": "logic.if",
      "args": [
        "$n.isEpfCapped",
        "$n.cappedBasicDa",
        "$n.guardBasicDa"
      ]
    },
    {
      "id": "empEpfNum",
      "op": "math.mul",
      "args": [
        "$n.epfWageInr",
        "$p.twelve"
      ]
    },
    {
      "id": "employeeEpfMonthlyInr",
      "op": "math.divRound",
      "args": [
        "$n.empEpfNum",
        "$p.hundred"
      ],
      "rounding": "HALF_UP"
    },
    {
      "id": "reachesEpsCeiling",
      "op": "logic.gte",
      "args": [
        "$n.epfWageInr",
        "$p.epsWageCeilingPaise"
      ]
    },
    {
      "id": "epsRawNum",
      "op": "math.mul",
      "args": [
        "$n.epfWageInr",
        "$p.epsRateBps"
      ]
    },
    {
      "id": "epsUncappedInr",
      "op": "math.divRound",
      "args": [
        "$n.epsRawNum",
        "$p.tenThousand"
      ],
      "rounding": "HALF_UP"
    },
    {
      "id": "employerEpsRaw",
      "op": "logic.if",
      "args": [
        "$n.reachesEpsCeiling",
        "$p.epsMaxMonthlyPaise",
        "$n.epsUncappedInr"
      ]
    },
    {
      "id": "employerEpsMonthlyInr",
      "op": "math.add",
      "args": [
        "$n.employerEpsRaw",
        "$p.zero"
      ]
    },
    {
      "id": "employerEpfMonthlyInr",
      "op": "math.sub",
      "args": [
        "$n.employeeEpfMonthlyInr",
        "$n.employerEpsMonthlyInr"
      ]
    },
    {
      "id": "totalMonthlyEpfInr",
      "op": "math.add",
      "args": [
        "$n.employeeEpfMonthlyInr",
        "$n.employerEpfMonthlyInr"
      ]
    },
    {
      "id": "annualEmployeeEpfInr",
      "op": "math.mul",
      "args": [
        "$n.employeeEpfMonthlyInr",
        "$p.twelve"
      ]
    }
  ],
  "outputs": [
    {
      "id": "rawGratuityInr",
      "ref": "$n.rawGratuityInr",
      "type": "money",
      "primary": true
    },
    {
      "id": "taxFreeGratuityInr",
      "ref": "$n.taxFreeGratuityInr",
      "type": "money",
      "primary": false
    },
    {
      "id": "taxableGratuityInr",
      "ref": "$n.taxableGratuityInr",
      "type": "money",
      "primary": false
    },
    {
      "id": "gratuityCapInr",
      "ref": "$n.gratuityCapInr",
      "type": "money",
      "primary": false
    },
    {
      "id": "roundedYears",
      "ref": "$n.roundedYears",
      "type": "integer",
      "primary": false
    },
    {
      "id": "gratuityEligible",
      "ref": "$n.gratuityEligible",
      "type": "boolean",
      "primary": false
    },
    {
      "id": "employeeEpfMonthlyInr",
      "ref": "$n.employeeEpfMonthlyInr",
      "type": "money",
      "primary": false
    },
    {
      "id": "employerEpsMonthlyInr",
      "ref": "$n.employerEpsMonthlyInr",
      "type": "money",
      "primary": false
    },
    {
      "id": "employerEpfMonthlyInr",
      "ref": "$n.employerEpfMonthlyInr",
      "type": "money",
      "primary": false
    },
    {
      "id": "totalMonthlyEpfInr",
      "ref": "$n.totalMonthlyEpfInr",
      "type": "money",
      "primary": false
    },
    {
      "id": "annualEmployeeEpfInr",
      "ref": "$n.annualEmployeeEpfInr",
      "type": "money",
      "primary": false
    }
  ],
  "layout": {
    "blocks": [
      {
        "type": "header"
      },
      {
        "type": "quickInputs"
      },
      {
        "type": "advanced"
      },
      {
        "type": "kpi"
      },
      {
        "type": "breakdown"
      },
      {
        "type": "actions"
      },
      {
        "type": "sources"
      }
    ]
  },
  "oracles": {
    "file": "tools/oracles/index.json"
  },
  "acceptance": {
    "desktopMaxWidth": 1280,
    "mobileMinWidth": 360,
    "capabilities": [
      "amount",
      "boundary",
      "field"
    ]
  }
});
  if (typeof module !== 'undefined' && module.exports) {
    module.exports = descriptor;
  } else {
    root.CalculatorDescriptor = descriptor;
  }
})(typeof globalThis !== 'undefined' ? globalThis : (typeof self !== 'undefined' ? self : this));
