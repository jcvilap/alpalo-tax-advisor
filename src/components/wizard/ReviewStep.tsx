'use client';

import { useTaxStore } from '@/stores/taxStore';
import { Card, CardHeader, Button, Toggle } from '@/components/ui';
import { RangeSlider } from '@/components/ui/Slider';
import { formatCurrency } from '@/lib/taxCalculator';
import { getTaxConfig } from '@/config';
import { Pencil, Sparkles, Calculator } from 'lucide-react';

export function ReviewStep() {
  const { inputs, mode, setMode, constraints, updateConstraints, setCurrentStep } = useTaxStore();
  const config = getTaxConfig(inputs.taxYear);

  // Calculate totals for display
  const totalGrossRevenue = inputs.businesses.reduce((sum, b) => sum + b.grossRevenue, 0);
  const totalExpenses = inputs.businesses.reduce((sum, b) => sum + b.ordinaryExpenses, 0);
  const totalW2 = inputs.businesses.reduce(
    (sum, b) => sum + b.userW2Wages + b.spouseW2Wages,
    0
  );
  const totalRetirement =
    inputs.user.employeeDeferral +
    (inputs.spouse?.employeeDeferral || 0) +
    inputs.businesses.reduce((sum, b) => sum + b.employerContribution, 0);

  const homeOfficeDeduction = inputs.homeOffice.enabled
    ? Math.min(
        inputs.homeOffice.squareFootage * config.homeOffice.ratePerSquareFoot,
        config.homeOffice.maxDeduction
      )
    : 0;

  const vehicleDeduction = inputs.vehicleDeduction.enabled
    ? inputs.vehicleDeduction.vehicles.reduce((sum, v) => sum + v.businessMiles, 0) *
      config.vehicleMileage.ratePerMile
    : 0;

  const totalNetIncome = totalGrossRevenue - totalExpenses;

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-gray-900">Review Your Inputs</h2>
        <p className="mt-1 text-gray-600">
          Review your information before calculating taxes or running optimization.
        </p>
      </div>

      {/* Mode Selection */}
      <Card>
        <CardHeader
          title="Calculation Mode"
          description="Choose how you want to calculate your taxes"
        />
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <button
            onClick={() => setMode('manual')}
            className={`p-4 rounded-lg border-2 text-left transition-all ${
              mode === 'manual'
                ? 'border-primary-600 bg-primary-50'
                : 'border-gray-200 hover:border-gray-300'
            }`}
          >
            <div className="flex items-center gap-3 mb-2">
              <Calculator className={`h-6 w-6 ${mode === 'manual' ? 'text-primary-600' : 'text-gray-400'}`} />
              <span className="font-medium text-gray-900">Manual Calculation</span>
            </div>
            <p className="text-sm text-gray-600">
              Calculate taxes based on your exact inputs
            </p>
          </button>

          <button
            onClick={() => setMode('optimize')}
            className={`p-4 rounded-lg border-2 text-left transition-all ${
              mode === 'optimize'
                ? 'border-primary-600 bg-primary-50'
                : 'border-gray-200 hover:border-gray-300'
            }`}
          >
            <div className="flex items-center gap-3 mb-2">
              <Sparkles className={`h-6 w-6 ${mode === 'optimize' ? 'text-primary-600' : 'text-gray-400'}`} />
              <span className="font-medium text-gray-900">Find Optimal Strategy</span>
            </div>
            <p className="text-sm text-gray-600">
              Search across scenarios to maximize &quot;kept value&quot;
            </p>
          </button>
        </div>
      </Card>

      {/* Optimization Constraints (shown only in optimize mode) */}
      {mode === 'optimize' && (
        <Card>
          <CardHeader
            title="Optimization Constraints"
            description="Set limits for the optimization search"
          />
          <div className="space-y-6">
            <RangeSlider
              label="W-2 Wages Range (You)"
              minValue={constraints.userW2WagesRange.min}
              maxValue={constraints.userW2WagesRange.max}
              onMinChange={(min) =>
                updateConstraints({
                  userW2WagesRange: { ...constraints.userW2WagesRange, min },
                })
              }
              onMaxChange={(max) =>
                updateConstraints({
                  userW2WagesRange: { ...constraints.userW2WagesRange, max },
                })
              }
              min={0}
              max={totalNetIncome}
              step={10000}
              formatValue={(v) => formatCurrency(v)}
            />

            {inputs.hasSpouse && (
              <RangeSlider
                label="W-2 Wages Range (Spouse)"
                minValue={constraints.spouseW2WagesRange.min}
                maxValue={constraints.spouseW2WagesRange.max}
                onMinChange={(min) =>
                  updateConstraints({
                    spouseW2WagesRange: { ...constraints.spouseW2WagesRange, min },
                  })
                }
                onMaxChange={(max) =>
                  updateConstraints({
                    spouseW2WagesRange: { ...constraints.spouseW2WagesRange, max },
                  })
                }
                min={0}
                max={totalNetIncome * 0.5}
                step={10000}
                formatValue={(v) => formatCurrency(v)}
              />
            )}

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Minimum Cash Needed
              </label>
              <input
                type="text"
                inputMode="numeric"
                value={constraints.minimumCashNeeded.toLocaleString()}
                onChange={(e) => {
                  const value = parseInt(e.target.value.replace(/,/g, '')) || 0;
                  updateConstraints({ minimumCashNeeded: value });
                }}
                className="block w-full rounded-lg border border-gray-300 px-4 py-2.5 text-sm focus:border-primary-500 focus:ring-2 focus:ring-primary-500/20"
                placeholder="0"
              />
              <p className="mt-1 text-sm text-gray-500">
                Exclude scenarios with less after-tax cash
              </p>
            </div>

            <div className="flex flex-wrap gap-2">
              <Toggle
                enabled={constraints.allowedRetirementPlans.includes('solo_401k')}
                onChange={(enabled) => {
                  const plans = enabled
                    ? [...constraints.allowedRetirementPlans, 'solo_401k' as const]
                    : constraints.allowedRetirementPlans.filter((p) => p !== 'solo_401k');
                  updateConstraints({ allowedRetirementPlans: plans as ('solo_401k' | 'sep_ira' | 'none')[] });
                }}
                label="Solo 401(k)"
              />
              <Toggle
                enabled={constraints.allowedRetirementPlans.includes('sep_ira')}
                onChange={(enabled) => {
                  const plans = enabled
                    ? [...constraints.allowedRetirementPlans, 'sep_ira' as const]
                    : constraints.allowedRetirementPlans.filter((p) => p !== 'sep_ira');
                  updateConstraints({ allowedRetirementPlans: plans as ('solo_401k' | 'sep_ira' | 'none')[] });
                }}
                label="SEP IRA"
              />
            </div>
          </div>
        </Card>
      )}

      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {/* Filing Status */}
        <Card padding="sm">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-500">Filing Status</p>
              <p className="font-medium text-gray-900">
                {inputs.filingStatus === 'married_jointly' ? 'Married Filing Jointly' : 'Single'}
              </p>
              <p className="text-sm text-gray-500">{inputs.state}</p>
            </div>
            <Button variant="ghost" size="sm" onClick={() => setCurrentStep('filing')}>
              <Pencil className="h-4 w-4" />
            </Button>
          </div>
        </Card>

        {/* Household */}
        <Card padding="sm">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-500">Household</p>
              <p className="font-medium text-gray-900">
                You (age {inputs.user.age})
                {inputs.hasSpouse && inputs.spouse && `, Spouse (age ${inputs.spouse.age})`}
              </p>
            </div>
            <Button variant="ghost" size="sm" onClick={() => setCurrentStep('household')}>
              <Pencil className="h-4 w-4" />
            </Button>
          </div>
        </Card>
      </div>

      {/* Businesses Summary */}
      <Card>
        <div className="flex items-center justify-between mb-4">
          <CardHeader title="Businesses" />
          <Button variant="ghost" size="sm" onClick={() => setCurrentStep('businesses')}>
            <Pencil className="h-4 w-4" />
          </Button>
        </div>
        <div className="space-y-3">
          {inputs.businesses.map((business) => (
            <div
              key={business.id}
              className="flex items-center justify-between py-2 border-b border-gray-100 last:border-0"
            >
              <div>
                <p className="font-medium text-gray-900">{business.name}</p>
                <p className="text-sm text-gray-500">
                  {business.structure === 's_corp' ? 'S-Corp' : 'Sole Prop'} •{' '}
                  {business.owner === 'user' ? 'You' : 'Spouse'}
                </p>
              </div>
              <div className="text-right">
                <p className="font-medium text-gray-900">
                  {formatCurrency(business.grossRevenue - business.ordinaryExpenses)}
                </p>
                <p className="text-sm text-gray-500">Net Income</p>
              </div>
            </div>
          ))}
          <div className="pt-2 flex justify-between font-medium">
            <span className="text-gray-700">Total Net Business Income:</span>
            <span className="text-gray-900">{formatCurrency(totalNetIncome)}</span>
          </div>
        </div>
      </Card>

      {/* Income Allocation */}
      <Card>
        <div className="flex items-center justify-between mb-4">
          <CardHeader title="Income Allocation" />
          <Button variant="ghost" size="sm" onClick={() => setCurrentStep('income')}>
            <Pencil className="h-4 w-4" />
          </Button>
        </div>
        <div className="grid grid-cols-3 gap-4 text-center">
          <div>
            <p className="text-2xl font-bold text-gray-900">
              {inputs.incomeAllocation.ordinaryIncomePercent}%
            </p>
            <p className="text-sm text-gray-500">Ordinary</p>
          </div>
          <div>
            <p className="text-2xl font-bold text-green-600">
              {inputs.incomeAllocation.longTermCapitalGainsPercent}%
            </p>
            <p className="text-sm text-gray-500">Long-Term CG</p>
          </div>
          <div>
            <p className="text-2xl font-bold text-orange-600">
              {inputs.incomeAllocation.shortTermCapitalGainsPercent}%
            </p>
            <p className="text-sm text-gray-500">Short-Term CG</p>
          </div>
        </div>
      </Card>

      {/* Key Numbers Summary */}
      <Card className="bg-gray-50">
        <h4 className="font-medium text-gray-900 mb-4">Key Numbers</h4>
        <div className="grid grid-cols-2 gap-4 text-sm">
          <div className="flex justify-between">
            <span className="text-gray-600">Total W-2 Wages:</span>
            <span className="font-medium text-gray-900">{formatCurrency(totalW2)}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-gray-600">Retirement Contributions:</span>
            <span className="font-medium text-gray-900">{formatCurrency(totalRetirement)}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-gray-600">Home Office Deduction:</span>
            <span className="font-medium text-gray-900">{formatCurrency(homeOfficeDeduction)}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-gray-600">Vehicle Deduction:</span>
            <span className="font-medium text-gray-900">{formatCurrency(vehicleDeduction)}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-gray-600">Standard Deduction:</span>
            <span className="font-medium text-gray-900">
              {formatCurrency(config.standardDeduction[inputs.filingStatus])}
            </span>
          </div>
        </div>
      </Card>

      {/* Action Prompt */}
      <div className="rounded-lg bg-primary-50 border border-primary-200 p-4 text-center">
        <p className="text-primary-900">
          {mode === 'optimize' ? (
            <>
              <Sparkles className="inline h-5 w-5 mr-1" />
              Ready to find your optimal tax strategy? Click <strong>&quot;Find Best Strategy&quot;</strong>{' '}
              below.
            </>
          ) : (
            <>
              <Calculator className="inline h-5 w-5 mr-1" />
              Review your inputs and click <strong>&quot;Calculate Taxes&quot;</strong> when ready.
            </>
          )}
        </p>
      </div>
    </div>
  );
}
