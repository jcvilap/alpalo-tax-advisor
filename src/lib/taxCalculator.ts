// Core Tax Calculation Engine
// Pure functions for computing all tax scenarios

import type {
  ScenarioInputs,
  TaxBreakdown,
  BusinessPL,
  PersonSummary,
  ScenarioResult,
  TaxBracket,
  FilingStatus,
  Business,
} from '@/types/tax';
import { getTaxConfig, type TaxConfig } from '@/config';

// Generate unique ID
export function generateId(): string {
  return Math.random().toString(36).substring(2, 11);
}

// Calculate tax using progressive brackets
export function calculateProgressiveTax(
  income: number,
  brackets: TaxBracket[]
): { total: number; breakdown: { bracket: TaxBracket; amount: number; tax: number }[] } {
  const breakdown: { bracket: TaxBracket; amount: number; tax: number }[] = [];
  let remainingIncome = Math.max(0, income);
  let totalTax = 0;

  for (const bracket of brackets) {
    if (remainingIncome <= 0) break;

    const taxableInBracket = Math.min(remainingIncome, bracket.max - bracket.min);
    const taxInBracket = taxableInBracket * bracket.rate;

    breakdown.push({
      bracket,
      amount: taxableInBracket,
      tax: taxInBracket,
    });

    totalTax += taxInBracket;
    remainingIncome -= taxableInBracket;
  }

  return { total: totalTax, breakdown };
}

// Get marginal tax rate for a given income level
export function getMarginalRate(income: number, brackets: TaxBracket[]): number {
  for (const bracket of brackets) {
    if (income <= bracket.max) {
      return bracket.rate;
    }
  }
  return brackets[brackets.length - 1].rate;
}

// Calculate capital gains tax
export function calculateCapitalGainsTax(
  longTermGains: number,
  ordinaryTaxableIncome: number,
  filingStatus: FilingStatus,
  config: TaxConfig
): number {
  if (longTermGains <= 0) return 0;

  const brackets = config.capitalGainsBrackets[filingStatus];
  let tax = 0;
  let remainingGains = longTermGains;
  let currentLevel = ordinaryTaxableIncome;

  for (const bracket of brackets) {
    if (remainingGains <= 0) break;
    if (currentLevel >= bracket.max) continue;

    const startInBracket = Math.max(currentLevel, bracket.min);
    const spaceInBracket = bracket.max - startInBracket;
    const gainsInBracket = Math.min(remainingGains, spaceInBracket);

    tax += gainsInBracket * bracket.rate;
    remainingGains -= gainsInBracket;
    currentLevel += gainsInBracket;
  }

  return tax;
}

// Calculate self-employment tax for sole proprietors/single-member LLCs
export function calculateSelfEmploymentTax(
  netSEIncome: number,
  filingStatus: FilingStatus,
  config: TaxConfig
): { socialSecurity: number; medicare: number; additionalMedicare: number; total: number; deductibleHalf: number } {
  // Net SE income is multiplied by 0.9235
  const adjustedNetSE = netSEIncome * config.selfEmploymentTax.netEarningsMultiplier;

  // Social Security portion (up to wage base)
  const ssTaxable = Math.min(adjustedNetSE, config.socialSecurity.wageBase);
  const socialSecurity = ssTaxable * config.socialSecurity.selfEmployedRate;

  // Medicare portion (on all SE income)
  const medicare = adjustedNetSE * config.medicare.selfEmployedRate;

  // Additional Medicare tax for high earners
  const medicareThreshold = config.medicare.additionalMedicareThreshold[filingStatus];
  const additionalMedicare =
    adjustedNetSE > medicareThreshold
      ? (adjustedNetSE - medicareThreshold) * config.medicare.additionalMedicareRate
      : 0;

  const total = socialSecurity + medicare + additionalMedicare;

  return {
    socialSecurity,
    medicare,
    additionalMedicare,
    total,
    deductibleHalf: total * config.selfEmploymentTax.deductibleHalf,
  };
}

// Calculate W-2 payroll taxes (employee side)
export function calculateEmployeePayrollTax(
  wages: number,
  totalW2InHousehold: number,
  filingStatus: FilingStatus,
  config: TaxConfig
): { socialSecurity: number; medicare: number; additionalMedicare: number; total: number } {
  // Social Security (up to wage base, considering other W-2 income)
  const remainingSSBase = Math.max(0, config.socialSecurity.wageBase - (totalW2InHousehold - wages));
  const ssTaxable = Math.min(wages, remainingSSBase);
  const socialSecurity = ssTaxable * config.socialSecurity.employeeRate;

  // Medicare (on all wages)
  const medicare = wages * config.medicare.employeeRate;

  // Additional Medicare for high earners
  const medicareThreshold = config.medicare.additionalMedicareThreshold[filingStatus];
  const additionalMedicare =
    totalW2InHousehold > medicareThreshold
      ? Math.min(wages, totalW2InHousehold - medicareThreshold) * config.medicare.additionalMedicareRate
      : 0;

  return {
    socialSecurity,
    medicare,
    additionalMedicare: Math.max(0, additionalMedicare),
    total: socialSecurity + medicare + Math.max(0, additionalMedicare),
  };
}

// Calculate employer payroll taxes (for S-corps)
export function calculateEmployerPayrollTax(
  wages: number,
  config: TaxConfig
): { socialSecurity: number; medicare: number; total: number } {
  // Social Security (up to wage base)
  const ssTaxable = Math.min(wages, config.socialSecurity.wageBase);
  const socialSecurity = ssTaxable * config.socialSecurity.employerRate;

  // Medicare (on all wages)
  const medicare = wages * config.medicare.employerRate;

  return {
    socialSecurity,
    medicare,
    total: socialSecurity + medicare,
  };
}

// Calculate home office deduction (simplified method)
export function calculateHomeOfficeDeduction(
  squareFootage: number,
  config: TaxConfig
): number {
  const cappedSqFt = Math.min(squareFootage, config.homeOffice.maxSquareFootage);
  return cappedSqFt * config.homeOffice.ratePerSquareFoot;
}

// Calculate vehicle mileage deduction
export function calculateVehicleDeduction(
  totalBusinessMiles: number,
  config: TaxConfig
): number {
  return totalBusinessMiles * config.vehicleMileage.ratePerMile;
}

// Calculate QBI deduction
export function calculateQBIDeduction(
  qualifiedBusinessIncome: number,
  taxableIncome: number,
  filingStatus: FilingStatus,
  config: TaxConfig
): number {
  const threshold = config.qbiDeduction.taxableIncomeThreshold[filingStatus];
  const phaseOut = config.qbiDeduction.phaseOutRange[filingStatus];

  if (taxableIncome <= threshold) {
    // Full 20% deduction
    return qualifiedBusinessIncome * config.qbiDeduction.rate;
  } else if (taxableIncome <= threshold + phaseOut) {
    // Phased out deduction
    const phaseOutPercent = (taxableIncome - threshold) / phaseOut;
    return qualifiedBusinessIncome * config.qbiDeduction.rate * (1 - phaseOutPercent);
  }

  // Above threshold - simplified: no deduction
  return 0;
}

// Calculate max retirement contributions
export function calculateMaxRetirementContributions(
  compensation: number, // W-2 wages or net SE income
  age: number,
  planType: 'solo_401k' | 'sep_ira',
  isW2: boolean,
  config: TaxConfig
): { employeeDeferral: number; employerContribution: number; total: number } {
  const limits = config.retirementLimits;
  const is50Plus = age >= 50;

  if (planType === 'sep_ira') {
    // SEP IRA: employer contributions only
    const rate = isW2 ? limits.sepIra.contributionRate : limits.sepIra.selfEmployedEffectiveRate;
    const maxContrib = Math.min(compensation * rate, limits.sepIra.maxContribution);
    return { employeeDeferral: 0, employerContribution: maxContrib, total: maxContrib };
  }

  // Solo 401(k)
  const employeeDeferral = is50Plus
    ? limits.solo401k.employeeDeferral + limits.solo401k.catchUpContribution
    : limits.solo401k.employeeDeferral;

  const totalLimit = is50Plus ? limits.solo401k.totalLimitWithCatchUp : limits.solo401k.totalLimit;

  // Employer contribution (25% of compensation)
  const employerContribution = Math.min(
    compensation * limits.solo401k.employerContributionRate,
    totalLimit - employeeDeferral
  );

  return {
    employeeDeferral: Math.min(employeeDeferral, compensation),
    employerContribution: Math.max(0, employerContribution),
    total: Math.min(employeeDeferral + Math.max(0, employerContribution), totalLimit),
  };
}

// Check for reasonable compensation warnings
export function checkReasonableCompensation(
  business: Business,
  netIncome: number,
  config: TaxConfig
): string[] {
  const warnings: string[] = [];

  if (business.structure !== 's_corp') return warnings;

  const totalW2 = business.userW2Wages + business.spouseW2Wages;

  if (netIncome > 0 && totalW2 < netIncome * config.reasonableCompensation.minimumPercentOfNetIncome) {
    warnings.push(
      `${business.name}: W-2 wages (${formatCurrency(totalW2)}) are less than 30% of net income. Consider increasing for reasonable compensation.`
    );
  }

  if (netIncome > config.reasonableCompensation.minimumAmount && totalW2 < config.reasonableCompensation.minimumAmount) {
    warnings.push(
      `${business.name}: Profitable S-Corp with W-2 wages under $40,000 may trigger IRS scrutiny.`
    );
  }

  return warnings;
}

// Calculate NIIT (Net Investment Income Tax)
export function calculateNIIT(
  investmentIncome: number,
  magi: number,
  filingStatus: FilingStatus,
  config: TaxConfig
): number {
  const threshold = config.niit.threshold[filingStatus];
  if (magi <= threshold) return 0;

  const excessIncome = magi - threshold;
  const taxableAmount = Math.min(investmentIncome, excessIncome);

  return taxableAmount * config.niit.rate;
}

// Main tax calculation function
export function calculateTaxes(inputs: ScenarioInputs): TaxBreakdown {
  const config = getTaxConfig(inputs.taxYear);
  const warnings: string[] = [];

  // ========== INCOME CALCULATIONS ==========

  // Calculate total gross income from all businesses
  const totalGrossRevenue = inputs.businesses.reduce((sum, b) => sum + b.grossRevenue, 0);
  const totalExpenses = inputs.businesses.reduce((sum, b) => sum + b.ordinaryExpenses, 0);
  const totalBusinessIncome = totalGrossRevenue - totalExpenses;

  // Calculate total W-2 wages
  const totalUserW2 = inputs.businesses.reduce((sum, b) => sum + b.userW2Wages, 0);
  const totalSpouseW2 = inputs.hasSpouse
    ? inputs.businesses.reduce((sum, b) => sum + b.spouseW2Wages, 0)
    : 0;
  const totalW2Wages = totalUserW2 + totalSpouseW2;

  // Calculate pass-through income (business income after W-2 wages)
  const totalPassThrough = Math.max(0, totalBusinessIncome - totalW2Wages);

  // Apply income allocation
  const ordinaryBusinessIncome =
    totalPassThrough * (inputs.incomeAllocation.ordinaryIncomePercent / 100);
  const shortTermCapitalGains =
    totalPassThrough * (inputs.incomeAllocation.shortTermCapitalGainsPercent / 100);
  const longTermCapitalGains =
    totalPassThrough * (inputs.incomeAllocation.longTermCapitalGainsPercent / 100);

  // Total ordinary income (W-2 + ordinary business + short-term CG)
  const totalOrdinaryIncome = totalW2Wages + ordinaryBusinessIncome + shortTermCapitalGains;

  // ========== BUSINESS DEDUCTIONS ==========

  // Home office deduction
  const homeOfficeDeduction = inputs.homeOffice.enabled
    ? calculateHomeOfficeDeduction(inputs.homeOffice.squareFootage, config)
    : 0;

  // Vehicle deduction
  const totalBusinessMiles = inputs.vehicleDeduction.enabled
    ? inputs.vehicleDeduction.vehicles.reduce((sum, v) => sum + v.businessMiles, 0)
    : 0;
  const vehicleDeduction = calculateVehicleDeduction(totalBusinessMiles, config);

  const totalBusinessDeductions = homeOfficeDeduction + vehicleDeduction + totalExpenses;

  // ========== SELF-EMPLOYMENT TAX ==========

  // Calculate SE tax for sole proprietors
  let totalSelfEmploymentTax = 0;
  let seTaxDeductible = 0;
  let seTaxSocialSecurity = 0;
  let seTaxMedicare = 0;
  let seTaxAdditionalMedicare = 0;

  for (const business of inputs.businesses) {
    if (business.structure === 'sole_proprietor') {
      const netSE = business.grossRevenue - business.ordinaryExpenses - business.userW2Wages - business.spouseW2Wages;
      if (netSE > 0) {
        const seTax = calculateSelfEmploymentTax(netSE, inputs.filingStatus, config);
        totalSelfEmploymentTax += seTax.total;
        seTaxDeductible += seTax.deductibleHalf;
        seTaxSocialSecurity += seTax.socialSecurity;
        seTaxMedicare += seTax.medicare;
        seTaxAdditionalMedicare += seTax.additionalMedicare;
      }
    }

    // Check reasonable compensation for S-corps
    const netIncome = business.grossRevenue - business.ordinaryExpenses;
    const compWarnings = checkReasonableCompensation(business, netIncome, config);
    warnings.push(...compWarnings);
  }

  // ========== PAYROLL TAX (W-2) ==========

  // Calculate employee payroll taxes
  const userPayrollTax = calculateEmployeePayrollTax(
    totalUserW2,
    totalW2Wages,
    inputs.filingStatus,
    config
  );

  const spousePayrollTax = inputs.hasSpouse
    ? calculateEmployeePayrollTax(totalSpouseW2, totalW2Wages, inputs.filingStatus, config)
    : { socialSecurity: 0, medicare: 0, additionalMedicare: 0, total: 0 };

  // Calculate employer payroll taxes for S-corps
  let totalEmployerPayrollTax = 0;
  for (const business of inputs.businesses) {
    if (business.structure === 's_corp') {
      const employerTax = calculateEmployerPayrollTax(
        business.userW2Wages + business.spouseW2Wages,
        config
      );
      totalEmployerPayrollTax += employerTax.total;
    }
  }

  const totalPayrollTax =
    userPayrollTax.total +
    spousePayrollTax.total +
    totalEmployerPayrollTax +
    totalSelfEmploymentTax;

  // ========== RETIREMENT CONTRIBUTIONS ==========

  const userEmployeeDeferral = inputs.user.employeeDeferral;
  const spouseEmployeeDeferral = inputs.hasSpouse && inputs.spouse ? inputs.spouse.employeeDeferral : 0;

  const totalEmployerContributions = inputs.businesses.reduce((sum, b) => sum + b.employerContribution, 0);

  const totalRetirementContributions =
    userEmployeeDeferral + spouseEmployeeDeferral + totalEmployerContributions;

  // ========== ADJUSTED GROSS INCOME ==========

  const adjustedGrossIncome =
    totalOrdinaryIncome +
    longTermCapitalGains -
    seTaxDeductible -
    userEmployeeDeferral -
    spouseEmployeeDeferral -
    totalEmployerContributions;

  // ========== STANDARD DEDUCTION ==========

  let standardDeduction = config.standardDeduction[inputs.filingStatus];

  // Add additional deduction for age 65+
  if (inputs.user.age >= 65) {
    standardDeduction +=
      inputs.filingStatus === 'married_jointly'
        ? config.additionalStandardDeduction.married
        : config.additionalStandardDeduction.single;
  }
  if (inputs.hasSpouse && inputs.spouse && inputs.spouse.age >= 65) {
    standardDeduction += config.additionalStandardDeduction.married;
  }

  // ========== QBI DEDUCTION ==========

  // QBI is based on qualified business income from pass-through entities
  const qbi = ordinaryBusinessIncome; // Simplified: all ordinary business income qualifies
  const qbiDeduction = calculateQBIDeduction(qbi, adjustedGrossIncome - standardDeduction, inputs.filingStatus, config);

  // ========== TAXABLE INCOME ==========

  const taxableOrdinaryIncome = Math.max(
    0,
    totalOrdinaryIncome - seTaxDeductible - totalRetirementContributions - standardDeduction - qbiDeduction
  );

  const taxableCapitalGains = longTermCapitalGains;

  // ========== FEDERAL INCOME TAX ==========

  const { total: federalIncomeTax, breakdown: bracketBreakdown } = calculateProgressiveTax(
    taxableOrdinaryIncome,
    config.federalBrackets[inputs.filingStatus]
  );

  // Capital gains tax
  const federalCapitalGainsTax = calculateCapitalGainsTax(
    taxableCapitalGains,
    taxableOrdinaryIncome,
    inputs.filingStatus,
    config
  );

  // ========== NIIT ==========

  const niit = calculateNIIT(
    longTermCapitalGains + shortTermCapitalGains,
    adjustedGrossIncome,
    inputs.filingStatus,
    config
  );

  // ========== TOTAL TAX ==========

  const totalFederalTax = federalIncomeTax + federalCapitalGainsTax + totalPayrollTax + niit;

  // State income tax (simplified - not calculating for no-tax states)
  const stateIncomeTax = inputs.noStateIncomeTax ? 0 : 0; // Would add state calculation here

  const totalTax = totalFederalTax + stateIncomeTax;

  // ========== RESULTS ==========

  const totalGrossIncome = totalBusinessIncome;
  const afterTaxCash = totalGrossIncome - totalTax - totalRetirementContributions - totalEmployerPayrollTax;
  const keptValue = afterTaxCash + totalRetirementContributions;

  const effectiveTaxRate = totalGrossIncome > 0 ? totalTax / totalGrossIncome : 0;
  const marginalRate = getMarginalRate(taxableOrdinaryIncome, config.federalBrackets[inputs.filingStatus]);

  return {
    // Income
    totalGrossIncome,
    totalBusinessIncome,
    ordinaryIncome: totalOrdinaryIncome,
    shortTermCapitalGains,
    longTermCapitalGains,

    // Deductions
    totalBusinessDeductions,
    homeOfficeDeduction,
    vehicleDeduction,
    standardDeduction,
    retirementDeductions: totalRetirementContributions,
    qbiDeduction,

    // Taxable amounts
    taxableOrdinaryIncome,
    taxableCapitalGains,

    // Taxes
    federalIncomeTax,
    federalCapitalGainsTax,
    socialSecurityTax: seTaxSocialSecurity + userPayrollTax.socialSecurity + spousePayrollTax.socialSecurity,
    medicareTax: seTaxMedicare + userPayrollTax.medicare + spousePayrollTax.medicare,
    additionalMedicareTax: seTaxAdditionalMedicare + userPayrollTax.additionalMedicare + spousePayrollTax.additionalMedicare,
    selfEmploymentTax: totalSelfEmploymentTax,
    employerPayrollTax: totalEmployerPayrollTax,
    totalPayrollTax,
    totalFederalTax,
    stateIncomeTax,
    totalTax,

    // Rates
    effectiveTaxRate,
    marginalTaxRate: marginalRate,

    // Results
    afterTaxCash,
    totalRetirementContributions,
    keptValue,

    // Bracket breakdown
    bracketBreakdown,

    // Warnings
    warnings,
  };
}

// Calculate per-business P&L
export function calculateBusinessPLs(inputs: ScenarioInputs): BusinessPL[] {
  const config = getTaxConfig(inputs.taxYear);

  return inputs.businesses.map((business) => {
    const netIncome = business.grossRevenue - business.ordinaryExpenses;
    const w2Wages = business.userW2Wages + business.spouseW2Wages;

    let selfEmploymentTax = 0;
    let employerPayrollTax = 0;

    if (business.structure === 'sole_proprietor') {
      const netSE = netIncome - w2Wages;
      if (netSE > 0) {
        selfEmploymentTax = calculateSelfEmploymentTax(netSE, inputs.filingStatus, config).total;
      }
    } else if (business.structure === 's_corp') {
      employerPayrollTax = calculateEmployerPayrollTax(w2Wages, config).total;
    }

    return {
      businessId: business.id,
      businessName: business.name,
      grossRevenue: business.grossRevenue,
      expenses: business.ordinaryExpenses,
      w2Wages,
      netIncome,
      selfEmploymentTax,
      employerPayrollTax,
      retirementContributions: business.employerContribution,
    };
  });
}

// Calculate per-person summaries
export function calculatePersonSummaries(inputs: ScenarioInputs): PersonSummary[] {
  const config = getTaxConfig(inputs.taxYear);
  const summaries: PersonSummary[] = [];

  // User summary
  const userW2 = inputs.businesses.reduce((sum, b) => sum + b.userW2Wages, 0);
  const totalW2 = userW2 + (inputs.hasSpouse ? inputs.businesses.reduce((sum, b) => sum + b.spouseW2Wages, 0) : 0);
  const userPayrollTax = calculateEmployeePayrollTax(userW2, totalW2, inputs.filingStatus, config);

  const userEmployerContrib = inputs.businesses
    .filter((b) => b.owner === 'user')
    .reduce((sum, b) => sum + b.employerContribution, 0);

  summaries.push({
    person: 'user',
    totalW2Wages: userW2,
    employeeDeferral: inputs.user.employeeDeferral,
    employerContributions: userEmployerContrib,
    totalRetirement: inputs.user.employeeDeferral + userEmployerContrib,
    socialSecurityTax: userPayrollTax.socialSecurity,
    medicareTax: userPayrollTax.medicare + userPayrollTax.additionalMedicare,
  });

  // Spouse summary
  if (inputs.hasSpouse && inputs.spouse) {
    const spouseW2 = inputs.businesses.reduce((sum, b) => sum + b.spouseW2Wages, 0);
    const spousePayrollTax = calculateEmployeePayrollTax(spouseW2, totalW2, inputs.filingStatus, config);

    const spouseEmployerContrib = inputs.businesses
      .filter((b) => b.owner === 'spouse')
      .reduce((sum, b) => sum + b.employerContribution, 0);

    summaries.push({
      person: 'spouse',
      totalW2Wages: spouseW2,
      employeeDeferral: inputs.spouse.employeeDeferral,
      employerContributions: spouseEmployerContrib,
      totalRetirement: inputs.spouse.employeeDeferral + spouseEmployerContrib,
      socialSecurityTax: spousePayrollTax.socialSecurity,
      medicareTax: spousePayrollTax.medicare + spousePayrollTax.additionalMedicare,
    });
  }

  return summaries;
}

// Create a complete scenario result
export function evaluateScenario(
  name: string,
  description: string,
  inputs: ScenarioInputs
): ScenarioResult {
  return {
    id: generateId(),
    name,
    description,
    inputs,
    taxBreakdown: calculateTaxes(inputs),
    businessPLs: calculateBusinessPLs(inputs),
    personSummaries: calculatePersonSummaries(inputs),
  };
}

// Format currency
export function formatCurrency(amount: number): string {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(amount);
}

// Format percentage
export function formatPercent(value: number, decimals = 1): string {
  return new Intl.NumberFormat('en-US', {
    style: 'percent',
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  }).format(value);
}

// Format number with commas
export function formatNumber(value: number): string {
  return new Intl.NumberFormat('en-US').format(Math.round(value));
}
