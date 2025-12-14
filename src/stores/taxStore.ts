// Zustand store for tax optimization state management

import { create } from 'zustand';
import type {
  ScenarioInputs,
  ScenarioResult,
  OptimizationResult,
  OptimizationConstraints,
  Business,
  FilingStatus,
} from '@/types/tax';
import { evaluateScenario, generateId } from '@/lib/taxCalculator';
import { optimizeTaxStrategy, getDefaultConstraints } from '@/lib/optimizer';
import { NO_INCOME_TAX_STATES } from '@/config/taxYear2024';

// Default business
function createDefaultBusiness(name: string, owner: 'user' | 'spouse' = 'user'): Business {
  return {
    id: generateId(),
    name,
    owner,
    structure: 's_corp',
    grossRevenue: 0,
    ordinaryExpenses: 0,
    userW2Wages: 0,
    spouseW2Wages: 0,
    retirementPlanType: 'solo_401k',
    employerContribution: 0,
  };
}

// Default inputs
function createDefaultInputs(): ScenarioInputs {
  return {
    taxYear: 2024,
    filingStatus: 'married_jointly',
    state: 'FL',
    noStateIncomeTax: true,
    user: {
      age: 45,
      employeeDeferral: 0,
      catchUpEnabled: false,
    },
    hasSpouse: true,
    spouse: {
      age: 45,
      employeeDeferral: 0,
      catchUpEnabled: false,
    },
    businesses: [createDefaultBusiness('Business A', 'user')],
    incomeAllocation: {
      ordinaryIncomePercent: 100,
      shortTermCapitalGainsPercent: 0,
      longTermCapitalGainsPercent: 0,
    },
    homeOffice: {
      enabled: false,
      squareFootage: 0,
    },
    vehicleDeduction: {
      enabled: false,
      vehicles: [],
    },
  };
}

// Wizard steps
export type WizardStep =
  | 'filing'
  | 'household'
  | 'businesses'
  | 'income'
  | 'retirement'
  | 'deductions'
  | 'review'
  | 'results';

interface TaxStore {
  // Wizard state
  currentStep: WizardStep;
  setCurrentStep: (step: WizardStep) => void;
  nextStep: () => void;
  prevStep: () => void;

  // Inputs
  inputs: ScenarioInputs;
  updateInputs: (updates: Partial<ScenarioInputs>) => void;
  resetInputs: () => void;

  // Business management
  addBusiness: (owner?: 'user' | 'spouse') => void;
  updateBusiness: (id: string, updates: Partial<Business>) => void;
  removeBusiness: (id: string) => void;

  // Vehicle management
  addVehicle: () => void;
  updateVehicle: (id: string, miles: number) => void;
  removeVehicle: (id: string) => void;

  // Results
  currentResult: ScenarioResult | null;
  optimizationResult: OptimizationResult | null;

  // Actions
  calculateCurrent: () => void;
  runOptimization: (constraints?: Partial<OptimizationConstraints>) => void;
  clearResults: () => void;

  // Mode
  mode: 'manual' | 'optimize';
  setMode: (mode: 'manual' | 'optimize') => void;

  // Optimization constraints
  constraints: OptimizationConstraints;
  updateConstraints: (updates: Partial<OptimizationConstraints>) => void;

  // Export
  exportToJSON: () => string;
  exportToCSV: () => string;
  loadFromJSON: (json: string) => void;
}

const WIZARD_STEPS: WizardStep[] = [
  'filing',
  'household',
  'businesses',
  'income',
  'retirement',
  'deductions',
  'review',
  'results',
];

export const useTaxStore = create<TaxStore>((set, get) => ({
  // Initial state
  currentStep: 'filing',
  inputs: createDefaultInputs(),
  currentResult: null,
  optimizationResult: null,
  mode: 'manual',
  constraints: getDefaultConstraints(createDefaultInputs()),

  // Step navigation
  setCurrentStep: (step) => set({ currentStep: step }),

  nextStep: () => {
    const { currentStep } = get();
    const currentIndex = WIZARD_STEPS.indexOf(currentStep);
    if (currentIndex < WIZARD_STEPS.length - 1) {
      set({ currentStep: WIZARD_STEPS[currentIndex + 1] });
    }
  },

  prevStep: () => {
    const { currentStep } = get();
    const currentIndex = WIZARD_STEPS.indexOf(currentStep);
    if (currentIndex > 0) {
      set({ currentStep: WIZARD_STEPS[currentIndex - 1] });
    }
  },

  // Input updates
  updateInputs: (updates) => {
    set((state) => {
      const newInputs = { ...state.inputs, ...updates };

      // Auto-update noStateIncomeTax based on state selection
      if (updates.state !== undefined) {
        newInputs.noStateIncomeTax = NO_INCOME_TAX_STATES.includes(updates.state);
      }

      // Update constraints when inputs change
      const newConstraints = getDefaultConstraints(newInputs);

      return {
        inputs: newInputs,
        constraints: newConstraints,
        currentResult: null,
        optimizationResult: null,
      };
    });
  },

  resetInputs: () => {
    const defaultInputs = createDefaultInputs();
    set({
      inputs: defaultInputs,
      currentStep: 'filing',
      currentResult: null,
      optimizationResult: null,
      constraints: getDefaultConstraints(defaultInputs),
    });
  },

  // Business management
  addBusiness: (owner = 'user') => {
    set((state) => ({
      inputs: {
        ...state.inputs,
        businesses: [
          ...state.inputs.businesses,
          createDefaultBusiness(`Business ${String.fromCharCode(65 + state.inputs.businesses.length)}`, owner),
        ],
      },
    }));
  },

  updateBusiness: (id, updates) => {
    set((state) => ({
      inputs: {
        ...state.inputs,
        businesses: state.inputs.businesses.map((b) =>
          b.id === id ? { ...b, ...updates } : b
        ),
      },
    }));
  },

  removeBusiness: (id) => {
    set((state) => ({
      inputs: {
        ...state.inputs,
        businesses: state.inputs.businesses.filter((b) => b.id !== id),
      },
    }));
  },

  // Vehicle management
  addVehicle: () => {
    set((state) => ({
      inputs: {
        ...state.inputs,
        vehicleDeduction: {
          ...state.inputs.vehicleDeduction,
          vehicles: [
            ...state.inputs.vehicleDeduction.vehicles,
            { id: generateId(), businessMiles: 0 },
          ],
        },
      },
    }));
  },

  updateVehicle: (id, miles) => {
    set((state) => ({
      inputs: {
        ...state.inputs,
        vehicleDeduction: {
          ...state.inputs.vehicleDeduction,
          vehicles: state.inputs.vehicleDeduction.vehicles.map((v) =>
            v.id === id ? { ...v, businessMiles: miles } : v
          ),
        },
      },
    }));
  },

  removeVehicle: (id) => {
    set((state) => ({
      inputs: {
        ...state.inputs,
        vehicleDeduction: {
          ...state.inputs.vehicleDeduction,
          vehicles: state.inputs.vehicleDeduction.vehicles.filter((v) => v.id !== id),
        },
      },
    }));
  },

  // Calculate current scenario
  calculateCurrent: () => {
    const { inputs } = get();
    const result = evaluateScenario('Manual Calculation', 'Your configured tax scenario', inputs);
    set({ currentResult: result, currentStep: 'results' });
  },

  // Run optimization
  runOptimization: (constraintUpdates) => {
    const { inputs, constraints } = get();
    const finalConstraints = { ...constraints, ...constraintUpdates };
    const result = optimizeTaxStrategy(inputs, finalConstraints);
    set({
      optimizationResult: result,
      currentResult: result.bestScenario,
      currentStep: 'results',
    });
  },

  // Clear results
  clearResults: () => {
    set({ currentResult: null, optimizationResult: null });
  },

  // Mode
  setMode: (mode) => set({ mode }),

  // Constraints
  updateConstraints: (updates) => {
    set((state) => ({
      constraints: { ...state.constraints, ...updates },
    }));
  },

  // Export functions
  exportToJSON: () => {
    const { inputs, currentResult } = get();
    const exportData = {
      scenarioName: currentResult?.name || 'Tax Scenario',
      timestamp: new Date().toISOString(),
      inputs,
      results: currentResult?.taxBreakdown,
      businessPLs: currentResult?.businessPLs,
      personSummaries: currentResult?.personSummaries,
    };
    return JSON.stringify(exportData, null, 2);
  },

  exportToCSV: () => {
    const { currentResult } = get();
    if (!currentResult) return '';

    const { taxBreakdown, businessPLs, personSummaries } = currentResult;

    const rows = [
      ['Tax Summary', ''],
      ['Total Gross Income', taxBreakdown.totalGrossIncome],
      ['Ordinary Income', taxBreakdown.ordinaryIncome],
      ['Long-Term Capital Gains', taxBreakdown.longTermCapitalGains],
      ['Standard Deduction', taxBreakdown.standardDeduction],
      ['QBI Deduction', taxBreakdown.qbiDeduction],
      ['Retirement Contributions', taxBreakdown.totalRetirementContributions],
      ['Federal Income Tax', taxBreakdown.federalIncomeTax],
      ['Capital Gains Tax', taxBreakdown.federalCapitalGainsTax],
      ['Payroll/SE Tax', taxBreakdown.totalPayrollTax],
      ['Total Tax', taxBreakdown.totalTax],
      ['Effective Tax Rate', `${(taxBreakdown.effectiveTaxRate * 100).toFixed(1)}%`],
      ['After-Tax Cash', taxBreakdown.afterTaxCash],
      ['Kept Value', taxBreakdown.keptValue],
      ['', ''],
      ['Business P&L', ''],
    ];

    businessPLs.forEach((pl) => {
      rows.push([pl.businessName, '']);
      rows.push(['  Gross Revenue', pl.grossRevenue]);
      rows.push(['  Expenses', pl.expenses]);
      rows.push(['  W-2 Wages', pl.w2Wages]);
      rows.push(['  Net Income', pl.netIncome]);
    });

    return rows.map((row) => row.join(',')).join('\n');
  },

  loadFromJSON: (json) => {
    try {
      const data = JSON.parse(json);
      if (data.inputs) {
        set({ inputs: data.inputs });
      }
    } catch (e) {
      console.error('Failed to load JSON:', e);
    }
  },
}));
