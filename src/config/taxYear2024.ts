// 2024 Federal Tax Year Configuration
// All values are based on IRS guidelines for tax year 2024

import type { TaxBracket, FilingStatus } from '@/types/tax';

export const TAX_YEAR = 2024;

// Federal Income Tax Brackets (Ordinary Income)
export const FEDERAL_TAX_BRACKETS: Record<FilingStatus, TaxBracket[]> = {
  single: [
    { min: 0, max: 11600, rate: 0.10 },
    { min: 11600, max: 47150, rate: 0.12 },
    { min: 47150, max: 100525, rate: 0.22 },
    { min: 100525, max: 191950, rate: 0.24 },
    { min: 191950, max: 243725, rate: 0.32 },
    { min: 243725, max: 609350, rate: 0.35 },
    { min: 609350, max: Infinity, rate: 0.37 },
  ],
  married_jointly: [
    { min: 0, max: 23200, rate: 0.10 },
    { min: 23200, max: 94300, rate: 0.12 },
    { min: 94300, max: 201050, rate: 0.22 },
    { min: 201050, max: 383900, rate: 0.24 },
    { min: 383900, max: 487450, rate: 0.32 },
    { min: 487450, max: 731200, rate: 0.35 },
    { min: 731200, max: Infinity, rate: 0.37 },
  ],
};

// Long-Term Capital Gains Tax Brackets
export const CAPITAL_GAINS_BRACKETS: Record<FilingStatus, TaxBracket[]> = {
  single: [
    { min: 0, max: 47025, rate: 0 },
    { min: 47025, max: 518900, rate: 0.15 },
    { min: 518900, max: Infinity, rate: 0.20 },
  ],
  married_jointly: [
    { min: 0, max: 94050, rate: 0 },
    { min: 94050, max: 583750, rate: 0.15 },
    { min: 583750, max: Infinity, rate: 0.20 },
  ],
};

// Standard Deduction
export const STANDARD_DEDUCTION: Record<FilingStatus, number> = {
  single: 14600,
  married_jointly: 29200,
};

// Additional standard deduction for age 65+
export const ADDITIONAL_STANDARD_DEDUCTION = {
  single: 1950,
  married: 1550, // per person
};

// Social Security / FICA
export const SOCIAL_SECURITY = {
  wageBase: 168600, // Maximum wages subject to SS tax
  employeeRate: 0.062, // 6.2%
  employerRate: 0.062, // 6.2%
  selfEmployedRate: 0.124, // 12.4% (both halves)
};

// Medicare
export const MEDICARE = {
  employeeRate: 0.0145, // 1.45%
  employerRate: 0.0145, // 1.45%
  selfEmployedRate: 0.029, // 2.9% (both halves)
  additionalMedicareRate: 0.009, // 0.9% additional
  additionalMedicareThreshold: {
    single: 200000,
    married_jointly: 250000,
  },
};

// Self-Employment Tax
export const SELF_EMPLOYMENT_TAX = {
  netEarningsMultiplier: 0.9235, // 92.35% of net SE income
  deductibleHalf: 0.5, // Deduct half of SE tax from income
  rate: 0.153, // 15.3% (12.4% SS + 2.9% Medicare)
};

// Retirement Contribution Limits
export const RETIREMENT_LIMITS = {
  // Solo 401(k)
  solo401k: {
    employeeDeferral: 23000,
    catchUpContribution: 7500, // Age 50+
    totalLimit: 69000, // Including employer contributions
    totalLimitWithCatchUp: 76500,
    employerContributionRate: 0.25, // 25% of compensation (W-2 or net SE)
  },

  // SEP IRA
  sepIra: {
    contributionRate: 0.25, // 25% of compensation
    maxContribution: 69000,
    // For self-employed: effectively ~20% of net SE income after adjustment
    selfEmployedEffectiveRate: 0.20,
  },

  // Traditional IRA (for reference)
  traditionalIra: {
    limit: 7000,
    catchUp: 1000, // Age 50+
  },
};

// QBI (Qualified Business Income) Deduction - Section 199A
export const QBI_DEDUCTION = {
  rate: 0.20, // 20% deduction
  taxableIncomeThreshold: {
    single: 191950,
    married_jointly: 383900,
  },
  phaseOutRange: {
    single: 50000,
    married_jointly: 100000,
  },
};

// Net Investment Income Tax (NIIT)
export const NIIT = {
  rate: 0.038, // 3.8%
  threshold: {
    single: 200000,
    married_jointly: 250000,
  },
};

// Home Office Simplified Method
export const HOME_OFFICE = {
  ratePerSquareFoot: 5, // $5 per sq ft
  maxSquareFootage: 300, // 300 sq ft max
  maxDeduction: 1500, // $5 x 300 = $1,500 max
};

// Standard Mileage Rate (Business)
export const VEHICLE_MILEAGE = {
  ratePerMile: 0.67, // 67 cents per mile for 2024
};

// Reasonable Compensation Thresholds (for S-Corp warnings)
export const REASONABLE_COMPENSATION = {
  // These are rough guidelines - not IRS rules
  minimumPercentOfNetIncome: 0.30, // Flag if W-2 < 30% of net
  minimumAmount: 40000, // Flag if profitable business pays < $40k
};

// States with no income tax
export const NO_INCOME_TAX_STATES = [
  'FL', // Florida
  'TX', // Texas
  'NV', // Nevada
  'WA', // Washington
  'WY', // Wyoming
  'SD', // South Dakota
  'AK', // Alaska
  'NH', // New Hampshire (no tax on wages)
  'TN', // Tennessee
];

// State list for dropdown
export const STATES = [
  { code: 'AL', name: 'Alabama' },
  { code: 'AK', name: 'Alaska' },
  { code: 'AZ', name: 'Arizona' },
  { code: 'AR', name: 'Arkansas' },
  { code: 'CA', name: 'California' },
  { code: 'CO', name: 'Colorado' },
  { code: 'CT', name: 'Connecticut' },
  { code: 'DE', name: 'Delaware' },
  { code: 'FL', name: 'Florida' },
  { code: 'GA', name: 'Georgia' },
  { code: 'HI', name: 'Hawaii' },
  { code: 'ID', name: 'Idaho' },
  { code: 'IL', name: 'Illinois' },
  { code: 'IN', name: 'Indiana' },
  { code: 'IA', name: 'Iowa' },
  { code: 'KS', name: 'Kansas' },
  { code: 'KY', name: 'Kentucky' },
  { code: 'LA', name: 'Louisiana' },
  { code: 'ME', name: 'Maine' },
  { code: 'MD', name: 'Maryland' },
  { code: 'MA', name: 'Massachusetts' },
  { code: 'MI', name: 'Michigan' },
  { code: 'MN', name: 'Minnesota' },
  { code: 'MS', name: 'Mississippi' },
  { code: 'MO', name: 'Missouri' },
  { code: 'MT', name: 'Montana' },
  { code: 'NE', name: 'Nebraska' },
  { code: 'NV', name: 'Nevada' },
  { code: 'NH', name: 'New Hampshire' },
  { code: 'NJ', name: 'New Jersey' },
  { code: 'NM', name: 'New Mexico' },
  { code: 'NY', name: 'New York' },
  { code: 'NC', name: 'North Carolina' },
  { code: 'ND', name: 'North Dakota' },
  { code: 'OH', name: 'Ohio' },
  { code: 'OK', name: 'Oklahoma' },
  { code: 'OR', name: 'Oregon' },
  { code: 'PA', name: 'Pennsylvania' },
  { code: 'RI', name: 'Rhode Island' },
  { code: 'SC', name: 'South Carolina' },
  { code: 'SD', name: 'South Dakota' },
  { code: 'TN', name: 'Tennessee' },
  { code: 'TX', name: 'Texas' },
  { code: 'UT', name: 'Utah' },
  { code: 'VT', name: 'Vermont' },
  { code: 'VA', name: 'Virginia' },
  { code: 'WA', name: 'Washington' },
  { code: 'WV', name: 'West Virginia' },
  { code: 'WI', name: 'Wisconsin' },
  { code: 'WY', name: 'Wyoming' },
  { code: 'DC', name: 'District of Columbia' },
];

// Export a unified config object
export const TAX_CONFIG_2024 = {
  year: TAX_YEAR,
  federalBrackets: FEDERAL_TAX_BRACKETS,
  capitalGainsBrackets: CAPITAL_GAINS_BRACKETS,
  standardDeduction: STANDARD_DEDUCTION,
  additionalStandardDeduction: ADDITIONAL_STANDARD_DEDUCTION,
  socialSecurity: SOCIAL_SECURITY,
  medicare: MEDICARE,
  selfEmploymentTax: SELF_EMPLOYMENT_TAX,
  retirementLimits: RETIREMENT_LIMITS,
  qbiDeduction: QBI_DEDUCTION,
  niit: NIIT,
  homeOffice: HOME_OFFICE,
  vehicleMileage: VEHICLE_MILEAGE,
  reasonableCompensation: REASONABLE_COMPENSATION,
  noIncomeTaxStates: NO_INCOME_TAX_STATES,
  states: STATES,
};

export type TaxConfig = typeof TAX_CONFIG_2024;
