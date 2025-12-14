// Core type definitions for the tax optimization app

export type FilingStatus = 'single' | 'married_jointly';

export type BusinessStructure = 'sole_proprietor' | 's_corp';

export type RetirementPlanType = 'solo_401k' | 'sep_ira' | 'none';

export interface TaxBracket {
  min: number;
  max: number;
  rate: number;
}

export interface CapitalGainsBracket {
  min: number;
  max: number;
  rate: number;
}

// Business definition
export interface Business {
  id: string;
  name: string;
  owner: 'user' | 'spouse';
  structure: BusinessStructure;
  grossRevenue: number;
  ordinaryExpenses: number;
  userW2Wages: number;
  spouseW2Wages: number;
  retirementPlanType: RetirementPlanType;
  employerContribution: number;
}

// Person (user or spouse)
export interface Person {
  age: number;
  employeeDeferral: number; // Total across all jobs
  catchUpEnabled: boolean;
}

// Home office deduction (simplified method)
export interface HomeOfficeDeduction {
  enabled: boolean;
  squareFootage: number; // Max 300 sq ft for simplified method
}

// Vehicle deduction (standard mileage)
export interface VehicleDeduction {
  enabled: boolean;
  vehicles: {
    id: string;
    businessMiles: number;
  }[];
}

// Income allocation between ordinary and capital gains
export interface IncomeAllocation {
  ordinaryIncomePercent: number;
  shortTermCapitalGainsPercent: number;
  longTermCapitalGainsPercent: number;
}

// Complete user inputs for a scenario
export interface ScenarioInputs {
  // Basic info
  taxYear: number;
  filingStatus: FilingStatus;
  state: string;
  noStateIncomeTax: boolean;

  // Household
  user: Person;
  hasSpouse: boolean;
  spouse: Person | null;

  // Businesses
  businesses: Business[];

  // Income allocation
  incomeAllocation: IncomeAllocation;

  // Standard deductions for business
  homeOffice: HomeOfficeDeduction;
  vehicleDeduction: VehicleDeduction;
}

// Computed results for a scenario
export interface TaxBreakdown {
  // Income
  totalGrossIncome: number;
  totalBusinessIncome: number;
  ordinaryIncome: number;
  shortTermCapitalGains: number;
  longTermCapitalGains: number;

  // Deductions
  totalBusinessDeductions: number;
  homeOfficeDeduction: number;
  vehicleDeduction: number;
  standardDeduction: number;
  retirementDeductions: number;
  qbiDeduction: number;

  // Taxable amounts
  taxableOrdinaryIncome: number;
  taxableCapitalGains: number;

  // Taxes
  federalIncomeTax: number;
  federalCapitalGainsTax: number;
  socialSecurityTax: number;
  medicareTax: number;
  additionalMedicareTax: number;
  selfEmploymentTax: number;
  employerPayrollTax: number;
  totalPayrollTax: number;
  totalFederalTax: number;
  stateIncomeTax: number;
  totalTax: number;

  // Rates
  effectiveTaxRate: number;
  marginalTaxRate: number;

  // Results
  afterTaxCash: number;
  totalRetirementContributions: number;
  keptValue: number; // after-tax + retirement

  // Bracket breakdown
  bracketBreakdown: {
    bracket: TaxBracket;
    amount: number;
    tax: number;
  }[];

  // Warnings
  warnings: string[];
}

// Per-business P&L summary
export interface BusinessPL {
  businessId: string;
  businessName: string;
  grossRevenue: number;
  expenses: number;
  w2Wages: number;
  netIncome: number;
  selfEmploymentTax: number;
  employerPayrollTax: number;
  retirementContributions: number;
}

// Per-person summary
export interface PersonSummary {
  person: 'user' | 'spouse';
  totalW2Wages: number;
  employeeDeferral: number;
  employerContributions: number;
  totalRetirement: number;
  socialSecurityTax: number;
  medicareTax: number;
}

// Full scenario result
export interface ScenarioResult {
  id: string;
  name: string;
  description: string;
  inputs: ScenarioInputs;
  taxBreakdown: TaxBreakdown;
  businessPLs: BusinessPL[];
  personSummaries: PersonSummary[];
}

// Optimization constraints
export interface OptimizationConstraints {
  userW2WagesRange: { min: number; max: number };
  spouseW2WagesRange: { min: number; max: number };
  capitalGainsMixRange: { min: number; max: number };
  allowedRetirementPlans: RetirementPlanType[];
  minimumCashNeeded: number;
  optimizationGoal: 'minimize_tax' | 'maximize_retirement' | 'balanced';
}

// Optimization result
export interface OptimizationResult {
  bestScenario: ScenarioResult;
  topScenarios: ScenarioResult[];
  sensitivityAnalysis: {
    lever: string;
    values: number[];
    keptValues: number[];
  }[];
  drivers: string[];
}

// Export formats
export interface ExportData {
  scenarioName: string;
  timestamp: string;
  inputs: ScenarioInputs;
  results: TaxBreakdown;
  businessPLs: BusinessPL[];
  personSummaries: PersonSummary[];
}
