// Tax Optimization Engine
// Grid search and heuristic optimization for finding tax-efficient scenarios

import type {
  ScenarioInputs,
  ScenarioResult,
  OptimizationResult,
  OptimizationConstraints,
  Business,
} from '@/types/tax';
import { evaluateScenario, generateId, formatCurrency } from './taxCalculator';
import { getTaxConfig } from '@/config';

// Deep clone inputs for scenario variations
function cloneInputs(inputs: ScenarioInputs): ScenarioInputs {
  return JSON.parse(JSON.stringify(inputs));
}

// Generate W-2 wage variations for a business
function generateW2Variations(
  baseInputs: ScenarioInputs,
  constraints: OptimizationConstraints
): ScenarioInputs[] {
  const variations: ScenarioInputs[] = [];
  const { min: userMin, max: userMax } = constraints.userW2WagesRange;
  const { min: spouseMin, max: spouseMax } = constraints.spouseW2WagesRange;

  // Generate 5 steps for user W-2
  const userSteps = 5;
  const userStep = (userMax - userMin) / userSteps;

  // Generate 3 steps for spouse W-2 if applicable
  const spouseSteps = baseInputs.hasSpouse ? 3 : 1;
  const spouseStep = baseInputs.hasSpouse ? (spouseMax - spouseMin) / spouseSteps : 0;

  for (let ui = 0; ui <= userSteps; ui++) {
    const userW2 = userMin + ui * userStep;

    for (let si = 0; si <= (baseInputs.hasSpouse ? spouseSteps : 0); si++) {
      const spouseW2 = spouseMin + si * spouseStep;

      const inputs = cloneInputs(baseInputs);

      // Distribute W-2 proportionally across businesses
      const totalBusinessIncome = inputs.businesses.reduce(
        (sum, b) => sum + b.grossRevenue - b.ordinaryExpenses,
        0
      );

      if (totalBusinessIncome > 0) {
        inputs.businesses = inputs.businesses.map((b) => {
          const proportion = (b.grossRevenue - b.ordinaryExpenses) / totalBusinessIncome;
          return {
            ...b,
            userW2Wages: Math.round(userW2 * proportion),
            spouseW2Wages: Math.round(spouseW2 * proportion),
          };
        });
      }

      variations.push(inputs);
    }
  }

  return variations;
}

// Generate capital gains mix variations
function generateCapitalGainsVariations(
  baseInputs: ScenarioInputs,
  constraints: OptimizationConstraints
): ScenarioInputs[] {
  const variations: ScenarioInputs[] = [];
  const { min, max } = constraints.capitalGainsMixRange;

  // Generate variations at different capital gains percentages
  const steps = [0, 0.1, 0.25, 0.5, 0.75, 1.0];

  for (const cgPercent of steps) {
    if (cgPercent < min || cgPercent > max) continue;

    const inputs = cloneInputs(baseInputs);

    // Long-term capital gains only (most tax advantaged)
    inputs.incomeAllocation = {
      ordinaryIncomePercent: (1 - cgPercent) * 100,
      shortTermCapitalGainsPercent: 0,
      longTermCapitalGainsPercent: cgPercent * 100,
    };

    variations.push(inputs);
  }

  return variations;
}

// Generate retirement contribution variations
function generateRetirementVariations(
  baseInputs: ScenarioInputs,
  constraints: OptimizationConstraints
): ScenarioInputs[] {
  const variations: ScenarioInputs[] = [];
  const config = getTaxConfig(baseInputs.taxYear);
  const limits = config.retirementLimits;

  // Calculate max contributions based on compensation
  const totalUserW2 = baseInputs.businesses.reduce((sum, b) => sum + b.userW2Wages, 0);
  const totalSpouseW2 = baseInputs.hasSpouse
    ? baseInputs.businesses.reduce((sum, b) => sum + b.spouseW2Wages, 0)
    : 0;

  const is50Plus = baseInputs.user.age >= 50;
  const maxEmployeeDeferral = is50Plus
    ? limits.solo401k.employeeDeferral + limits.solo401k.catchUpContribution
    : limits.solo401k.employeeDeferral;

  // Variation 1: No retirement contributions
  if (constraints.allowedRetirementPlans.includes('none')) {
    const inputs = cloneInputs(baseInputs);
    inputs.user.employeeDeferral = 0;
    if (inputs.spouse) inputs.spouse.employeeDeferral = 0;
    inputs.businesses = inputs.businesses.map((b) => ({
      ...b,
      retirementPlanType: 'none',
      employerContribution: 0,
    }));
    variations.push(inputs);
  }

  // Variation 2: Max Solo 401(k) contributions
  if (constraints.allowedRetirementPlans.includes('solo_401k')) {
    const inputs = cloneInputs(baseInputs);
    inputs.user.employeeDeferral = Math.min(maxEmployeeDeferral, totalUserW2);

    if (inputs.spouse && baseInputs.hasSpouse) {
      const spouseMax = baseInputs.spouse && baseInputs.spouse.age >= 50
        ? limits.solo401k.employeeDeferral + limits.solo401k.catchUpContribution
        : limits.solo401k.employeeDeferral;
      inputs.spouse.employeeDeferral = Math.min(spouseMax, totalSpouseW2);
    }

    // Max employer contributions
    inputs.businesses = inputs.businesses.map((b) => {
      const netIncome = b.grossRevenue - b.ordinaryExpenses;
      const maxEmployer = Math.min(
        netIncome * limits.solo401k.employerContributionRate,
        limits.solo401k.totalLimit - maxEmployeeDeferral
      );
      return {
        ...b,
        retirementPlanType: 'solo_401k' as const,
        employerContribution: Math.max(0, Math.round(maxEmployer)),
      };
    });
    variations.push(inputs);
  }

  // Variation 3: SEP IRA
  if (constraints.allowedRetirementPlans.includes('sep_ira')) {
    const inputs = cloneInputs(baseInputs);
    inputs.user.employeeDeferral = 0; // SEP has no employee deferral
    if (inputs.spouse) inputs.spouse.employeeDeferral = 0;

    inputs.businesses = inputs.businesses.map((b) => {
      const netIncome = b.grossRevenue - b.ordinaryExpenses;
      const maxSep = Math.min(
        netIncome * limits.sepIra.selfEmployedEffectiveRate,
        limits.sepIra.maxContribution
      );
      return {
        ...b,
        retirementPlanType: 'sep_ira' as const,
        employerContribution: Math.max(0, Math.round(maxSep)),
      };
    });
    variations.push(inputs);
  }

  // Variation 4: 50% of max contributions
  if (constraints.allowedRetirementPlans.includes('solo_401k')) {
    const inputs = cloneInputs(baseInputs);
    inputs.user.employeeDeferral = Math.min(maxEmployeeDeferral * 0.5, totalUserW2);

    if (inputs.spouse && baseInputs.hasSpouse) {
      const spouseMax = baseInputs.spouse && baseInputs.spouse.age >= 50
        ? limits.solo401k.employeeDeferral + limits.solo401k.catchUpContribution
        : limits.solo401k.employeeDeferral;
      inputs.spouse.employeeDeferral = Math.min(spouseMax * 0.5, totalSpouseW2);
    }

    inputs.businesses = inputs.businesses.map((b) => {
      const netIncome = b.grossRevenue - b.ordinaryExpenses;
      const maxEmployer = netIncome * limits.solo401k.employerContributionRate * 0.5;
      return {
        ...b,
        retirementPlanType: 'solo_401k' as const,
        employerContribution: Math.max(0, Math.round(maxEmployer)),
      };
    });
    variations.push(inputs);
  }

  return variations;
}

// Generate business structure variations (sole prop vs S-corp)
function generateStructureVariations(baseInputs: ScenarioInputs): ScenarioInputs[] {
  const variations: ScenarioInputs[] = [];

  // All sole proprietor
  const allSoleProp = cloneInputs(baseInputs);
  allSoleProp.businesses = allSoleProp.businesses.map((b) => ({
    ...b,
    structure: 'sole_proprietor' as const,
    userW2Wages: 0,
    spouseW2Wages: 0,
  }));
  variations.push(allSoleProp);

  // All S-corp with reasonable wages
  const allSCorp = cloneInputs(baseInputs);
  allSCorp.businesses = allSCorp.businesses.map((b) => {
    const netIncome = b.grossRevenue - b.ordinaryExpenses;
    const reasonableWage = Math.round(netIncome * 0.4); // 40% as W-2
    return {
      ...b,
      structure: 's_corp' as const,
      userW2Wages: reasonableWage,
      spouseW2Wages: 0,
    };
  });
  variations.push(allSCorp);

  return variations;
}

// Main optimization function - grid search across all parameters
export function optimizeTaxStrategy(
  baseInputs: ScenarioInputs,
  constraints: OptimizationConstraints
): OptimizationResult {
  const allScenarios: ScenarioResult[] = [];
  const sensitivityData: Map<string, { values: number[]; keptValues: number[] }> = new Map();

  // Baseline scenario
  const baseline = evaluateScenario('Current Configuration', 'Your current tax setup', baseInputs);
  allScenarios.push(baseline);

  // Generate all variations
  const structureVariations = generateStructureVariations(baseInputs);
  const w2Variations = generateW2Variations(baseInputs, constraints);
  const cgVariations = generateCapitalGainsVariations(baseInputs, constraints);
  const retirementVariations = generateRetirementVariations(baseInputs, constraints);

  // Evaluate structure variations
  structureVariations.forEach((inputs, i) => {
    const structures = inputs.businesses.map((b) => b.structure).join('/');
    allScenarios.push(
      evaluateScenario(`Structure: ${structures}`, `Business structure variation ${i + 1}`, inputs)
    );
  });

  // Evaluate W-2 variations
  w2Variations.forEach((inputs, i) => {
    const totalW2 = inputs.businesses.reduce((s, b) => s + b.userW2Wages + b.spouseW2Wages, 0);
    allScenarios.push(
      evaluateScenario(`W-2 at ${formatCurrency(totalW2)}`, `W-2 wage variation`, inputs)
    );

    // Track for sensitivity
    if (!sensitivityData.has('W-2 Wages')) {
      sensitivityData.set('W-2 Wages', { values: [], keptValues: [] });
    }
    const result = allScenarios[allScenarios.length - 1];
    sensitivityData.get('W-2 Wages')!.values.push(totalW2);
    sensitivityData.get('W-2 Wages')!.keptValues.push(result.taxBreakdown.keptValue);
  });

  // Evaluate capital gains variations
  cgVariations.forEach((inputs) => {
    const cgPct = inputs.incomeAllocation.longTermCapitalGainsPercent;
    allScenarios.push(
      evaluateScenario(`${cgPct}% Long-Term CG`, `Capital gains allocation`, inputs)
    );

    // Track for sensitivity
    if (!sensitivityData.has('Capital Gains %')) {
      sensitivityData.set('Capital Gains %', { values: [], keptValues: [] });
    }
    const result = allScenarios[allScenarios.length - 1];
    sensitivityData.get('Capital Gains %')!.values.push(cgPct);
    sensitivityData.get('Capital Gains %')!.keptValues.push(result.taxBreakdown.keptValue);
  });

  // Evaluate retirement variations
  const retirementNames = ['No Retirement', 'Max Solo 401(k)', 'Max SEP IRA', '50% Solo 401(k)'];
  retirementVariations.forEach((inputs, i) => {
    allScenarios.push(
      evaluateScenario(retirementNames[i] || `Retirement Option ${i}`, 'Retirement strategy', inputs)
    );

    // Track for sensitivity
    if (!sensitivityData.has('Retirement')) {
      sensitivityData.set('Retirement', { values: [], keptValues: [] });
    }
    const totalRetirement =
      inputs.user.employeeDeferral +
      (inputs.spouse?.employeeDeferral || 0) +
      inputs.businesses.reduce((s, b) => s + b.employerContribution, 0);
    const result = allScenarios[allScenarios.length - 1];
    sensitivityData.get('Retirement')!.values.push(totalRetirement);
    sensitivityData.get('Retirement')!.keptValues.push(result.taxBreakdown.keptValue);
  });

  // Generate combined optimal scenarios
  const combinedScenarios = generateCombinedScenarios(baseInputs, constraints);
  combinedScenarios.forEach((scenario) => {
    allScenarios.push(scenario);
  });

  // Apply cash constraint filter
  const feasibleScenarios = allScenarios.filter(
    (s) => s.taxBreakdown.afterTaxCash >= constraints.minimumCashNeeded
  );

  // Sort by kept value (descending)
  const sortedScenarios = feasibleScenarios.sort(
    (a, b) => b.taxBreakdown.keptValue - a.taxBreakdown.keptValue
  );

  // Get best scenario
  const bestScenario = sortedScenarios[0] || baseline;

  // Get top 10
  const topScenarios = sortedScenarios.slice(0, 10);

  // Generate drivers (explanations for best scenario)
  const drivers = generateDrivers(bestScenario, baseline);

  // Convert sensitivity data
  const sensitivityAnalysis = Array.from(sensitivityData.entries()).map(([lever, data]) => ({
    lever,
    values: data.values,
    keptValues: data.keptValues,
  }));

  return {
    bestScenario,
    topScenarios,
    sensitivityAnalysis,
    drivers,
  };
}

// Generate combined scenarios that mix optimal strategies
function generateCombinedScenarios(
  baseInputs: ScenarioInputs,
  constraints: OptimizationConstraints
): ScenarioResult[] {
  const scenarios: ScenarioResult[] = [];
  const config = getTaxConfig(baseInputs.taxYear);

  // Strategy A: S-corp with moderate W-2 + max 401(k) + some capital gains
  {
    const inputs = cloneInputs(baseInputs);
    const totalNetIncome = inputs.businesses.reduce(
      (s, b) => s + b.grossRevenue - b.ordinaryExpenses,
      0
    );

    inputs.businesses = inputs.businesses.map((b) => {
      const netIncome = b.grossRevenue - b.ordinaryExpenses;
      const proportion = totalNetIncome > 0 ? netIncome / totalNetIncome : 0;
      const w2 = Math.round(totalNetIncome * 0.35 * proportion);
      return {
        ...b,
        structure: 's_corp' as const,
        userW2Wages: w2,
        spouseW2Wages: 0,
        retirementPlanType: 'solo_401k' as const,
        employerContribution: Math.round(
          Math.min(netIncome * 0.25, config.retirementLimits.solo401k.totalLimit * 0.5)
        ),
      };
    });

    inputs.user.employeeDeferral = Math.min(
      config.retirementLimits.solo401k.employeeDeferral,
      inputs.businesses.reduce((s, b) => s + b.userW2Wages, 0)
    );

    inputs.incomeAllocation = {
      ordinaryIncomePercent: 80,
      shortTermCapitalGainsPercent: 0,
      longTermCapitalGainsPercent: 20,
    };

    scenarios.push(
      evaluateScenario(
        'Optimized: S-Corp + 401(k) + CG',
        '35% W-2, max 401(k), 20% capital gains',
        inputs
      )
    );
  }

  // Strategy B: Higher W-2 for payroll tax but max retirement
  {
    const inputs = cloneInputs(baseInputs);
    const totalNetIncome = inputs.businesses.reduce(
      (s, b) => s + b.grossRevenue - b.ordinaryExpenses,
      0
    );

    inputs.businesses = inputs.businesses.map((b) => {
      const netIncome = b.grossRevenue - b.ordinaryExpenses;
      const proportion = totalNetIncome > 0 ? netIncome / totalNetIncome : 0;
      const w2 = Math.round(totalNetIncome * 0.5 * proportion);
      return {
        ...b,
        structure: 's_corp' as const,
        userW2Wages: w2,
        spouseW2Wages: 0,
        retirementPlanType: 'solo_401k' as const,
        employerContribution: Math.round(
          Math.min(w2 * 0.25, config.retirementLimits.solo401k.totalLimit - config.retirementLimits.solo401k.employeeDeferral)
        ),
      };
    });

    const is50Plus = inputs.user.age >= 50;
    inputs.user.employeeDeferral = is50Plus
      ? config.retirementLimits.solo401k.employeeDeferral + config.retirementLimits.solo401k.catchUpContribution
      : config.retirementLimits.solo401k.employeeDeferral;

    inputs.incomeAllocation = {
      ordinaryIncomePercent: 100,
      shortTermCapitalGainsPercent: 0,
      longTermCapitalGainsPercent: 0,
    };

    scenarios.push(
      evaluateScenario(
        'Optimized: Max Retirement',
        '50% W-2 with maximum retirement contributions',
        inputs
      )
    );
  }

  // Strategy C: Minimize payroll tax (lower W-2, more distributions)
  {
    const inputs = cloneInputs(baseInputs);
    const totalNetIncome = inputs.businesses.reduce(
      (s, b) => s + b.grossRevenue - b.ordinaryExpenses,
      0
    );

    inputs.businesses = inputs.businesses.map((b) => {
      const netIncome = b.grossRevenue - b.ordinaryExpenses;
      const proportion = totalNetIncome > 0 ? netIncome / totalNetIncome : 0;
      // Minimum reasonable compensation (~$50k or 25%)
      const w2 = Math.round(Math.max(50000 * proportion, totalNetIncome * 0.25 * proportion));
      return {
        ...b,
        structure: 's_corp' as const,
        userW2Wages: w2,
        spouseW2Wages: 0,
        retirementPlanType: 'solo_401k' as const,
        employerContribution: Math.round(w2 * 0.25),
      };
    });

    inputs.user.employeeDeferral = Math.min(
      config.retirementLimits.solo401k.employeeDeferral,
      inputs.businesses.reduce((s, b) => s + b.userW2Wages, 0)
    );

    inputs.incomeAllocation = {
      ordinaryIncomePercent: 100,
      shortTermCapitalGainsPercent: 0,
      longTermCapitalGainsPercent: 0,
    };

    scenarios.push(
      evaluateScenario(
        'Optimized: Minimize Payroll Tax',
        'Lower W-2 wages with S-corp distributions',
        inputs
      )
    );
  }

  // Strategy D: All capital gains (if applicable)
  {
    const inputs = cloneInputs(baseInputs);
    inputs.incomeAllocation = {
      ordinaryIncomePercent: 0,
      shortTermCapitalGainsPercent: 0,
      longTermCapitalGainsPercent: 100,
    };

    scenarios.push(
      evaluateScenario(
        'All Long-Term Capital Gains',
        '100% of pass-through income as long-term capital gains',
        inputs
      )
    );
  }

  return scenarios;
}

// Generate explanatory drivers for the best scenario
function generateDrivers(best: ScenarioResult, baseline: ScenarioResult): string[] {
  const drivers: string[] = [];

  const taxSavings = baseline.taxBreakdown.totalTax - best.taxBreakdown.totalTax;
  const keptValueIncrease = best.taxBreakdown.keptValue - baseline.taxBreakdown.keptValue;

  if (taxSavings > 0) {
    drivers.push(`Saves ${formatCurrency(taxSavings)} in total taxes compared to baseline.`);
  }

  if (keptValueIncrease > 0) {
    drivers.push(`Increases kept value by ${formatCurrency(keptValueIncrease)} (after-tax cash + retirement).`);
  }

  // Analyze W-2 difference
  const baselineW2 = baseline.inputs.businesses.reduce(
    (s, b) => s + b.userW2Wages + b.spouseW2Wages,
    0
  );
  const bestW2 = best.inputs.businesses.reduce((s, b) => s + b.userW2Wages + b.spouseW2Wages, 0);

  if (bestW2 > baselineW2 * 1.1) {
    drivers.push(
      `Higher W-2 wages (${formatCurrency(bestW2)} vs ${formatCurrency(baselineW2)}) enable larger employer 401(k) contributions.`
    );
  } else if (bestW2 < baselineW2 * 0.9) {
    drivers.push(
      `Lower W-2 wages reduce payroll tax while maintaining reasonable compensation.`
    );
  }

  // Analyze retirement contributions
  const baselineRetirement = baseline.taxBreakdown.totalRetirementContributions;
  const bestRetirement = best.taxBreakdown.totalRetirementContributions;

  if (bestRetirement > baselineRetirement * 1.1) {
    drivers.push(
      `Increased retirement contributions (${formatCurrency(bestRetirement)}) reduce taxable income and build tax-deferred savings.`
    );
  }

  // Analyze capital gains
  const baselineCG = baseline.taxBreakdown.longTermCapitalGains;
  const bestCG = best.taxBreakdown.longTermCapitalGains;

  if (bestCG > baselineCG) {
    drivers.push(
      `Long-term capital gains treatment (${formatCurrency(bestCG)}) at preferential 0%/15%/20% rates vs ordinary income rates.`
    );
  }

  // Analyze payroll tax
  if (best.taxBreakdown.totalPayrollTax < baseline.taxBreakdown.totalPayrollTax * 0.9) {
    const payrollSavings =
      baseline.taxBreakdown.totalPayrollTax - best.taxBreakdown.totalPayrollTax;
    drivers.push(
      `S-corp structure saves ${formatCurrency(payrollSavings)} in payroll/self-employment taxes.`
    );
  }

  // Analyze QBI deduction
  if (best.taxBreakdown.qbiDeduction > baseline.taxBreakdown.qbiDeduction * 1.1) {
    drivers.push(
      `QBI deduction of ${formatCurrency(best.taxBreakdown.qbiDeduction)} provides additional 20% deduction on qualified business income.`
    );
  }

  // Effective rate comparison
  if (best.taxBreakdown.effectiveTaxRate < baseline.taxBreakdown.effectiveTaxRate) {
    const rateDiff = (baseline.taxBreakdown.effectiveTaxRate - best.taxBreakdown.effectiveTaxRate) * 100;
    drivers.push(
      `Reduces effective tax rate by ${rateDiff.toFixed(1)} percentage points.`
    );
  }

  return drivers;
}

// Quick compare function for two specific scenarios
export function compareScenarios(
  scenario1: ScenarioInputs,
  scenario2: ScenarioInputs
): { scenario1: ScenarioResult; scenario2: ScenarioResult; difference: number } {
  const result1 = evaluateScenario('Scenario 1', '', scenario1);
  const result2 = evaluateScenario('Scenario 2', '', scenario2);

  return {
    scenario1: result1,
    scenario2: result2,
    difference: result1.taxBreakdown.keptValue - result2.taxBreakdown.keptValue,
  };
}

// Default optimization constraints
export function getDefaultConstraints(inputs: ScenarioInputs): OptimizationConstraints {
  const totalNetIncome = inputs.businesses.reduce(
    (s, b) => s + b.grossRevenue - b.ordinaryExpenses,
    0
  );

  return {
    userW2WagesRange: { min: 0, max: totalNetIncome * 0.8 },
    spouseW2WagesRange: { min: 0, max: totalNetIncome * 0.5 },
    capitalGainsMixRange: { min: 0, max: 1 },
    allowedRetirementPlans: ['solo_401k', 'sep_ira', 'none'],
    minimumCashNeeded: 0,
    optimizationGoal: 'balanced',
  };
}
