'use client';

import { useTaxStore } from '@/stores/taxStore';
import { Card, CardHeader, Slider } from '@/components/ui';
import { Tooltip } from '@/components/ui/Tooltip';
import { formatCurrency } from '@/lib/taxCalculator';

export function IncomeStep() {
  const { inputs, updateInputs } = useTaxStore();

  // Calculate total pass-through income
  const totalNetIncome = inputs.businesses.reduce(
    (sum, b) =>
      sum + b.grossRevenue - b.ordinaryExpenses - b.userW2Wages - b.spouseW2Wages,
    0
  );

  const ordinaryAmount =
    totalNetIncome * (inputs.incomeAllocation.ordinaryIncomePercent / 100);
  const shortTermAmount =
    totalNetIncome * (inputs.incomeAllocation.shortTermCapitalGainsPercent / 100);
  const longTermAmount =
    totalNetIncome * (inputs.incomeAllocation.longTermCapitalGainsPercent / 100);

  const handleOrdinaryChange = (value: number) => {
    const remaining = 100 - value;
    // Distribute remaining to long-term capital gains
    updateInputs({
      incomeAllocation: {
        ordinaryIncomePercent: value,
        shortTermCapitalGainsPercent: 0,
        longTermCapitalGainsPercent: remaining,
      },
    });
  };

  const handleLongTermChange = (value: number) => {
    const remaining = 100 - value;
    updateInputs({
      incomeAllocation: {
        ordinaryIncomePercent: remaining,
        shortTermCapitalGainsPercent: 0,
        longTermCapitalGainsPercent: value,
      },
    });
  };

  const handleShortTermChange = (value: number) => {
    const ordinaryAndLong = 100 - value;
    // Keep the ratio between ordinary and long-term
    const currentOrdinary = inputs.incomeAllocation.ordinaryIncomePercent;
    const currentLong = inputs.incomeAllocation.longTermCapitalGainsPercent;
    const total = currentOrdinary + currentLong;
    const ordinaryRatio = total > 0 ? currentOrdinary / total : 0.5;

    updateInputs({
      incomeAllocation: {
        ordinaryIncomePercent: Math.round(ordinaryAndLong * ordinaryRatio),
        shortTermCapitalGainsPercent: value,
        longTermCapitalGainsPercent: Math.round(ordinaryAndLong * (1 - ordinaryRatio)),
      },
    });
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-gray-900">Income Type Allocation</h2>
        <p className="mt-1 text-gray-600">
          Specify how your pass-through business income is classified for tax purposes.
        </p>
      </div>

      {/* Income Summary */}
      <Card className="bg-gray-50">
        <div className="text-center">
          <p className="text-sm text-gray-600">Total Pass-Through Income</p>
          <p className="text-3xl font-bold text-gray-900 mt-1">
            {formatCurrency(totalNetIncome)}
          </p>
          <p className="text-xs text-gray-500 mt-1">
            (After W-2 wages and expenses)
          </p>
        </div>
      </Card>

      {/* Income Allocation Sliders */}
      <Card>
        <CardHeader
          title="Income Type Mix"
          description="Adjust how income is classified between ordinary income and capital gains"
        />

        <div className="space-y-8">
          {/* Ordinary Income */}
          <div>
            <div className="flex items-center justify-between mb-2">
              <div className="flex items-center gap-2">
                <span className="text-sm font-medium text-gray-700">Ordinary Business Income</span>
                <Tooltip content="Taxed at regular income tax rates (10%-37%). Includes Schedule C income and S-corp distributions." />
              </div>
              <span className="text-lg font-semibold text-gray-900">
                {formatCurrency(ordinaryAmount)}
              </span>
            </div>
            <Slider
              value={inputs.incomeAllocation.ordinaryIncomePercent}
              onChange={handleOrdinaryChange}
              min={0}
              max={100}
              step={5}
              formatValue={(v) => `${v}%`}
            />
          </div>

          {/* Long-Term Capital Gains */}
          <div>
            <div className="flex items-center justify-between mb-2">
              <div className="flex items-center gap-2">
                <span className="text-sm font-medium text-gray-700">Long-Term Capital Gains</span>
                <Tooltip content="Taxed at preferential rates (0%, 15%, or 20%). Applies to assets held over 1 year." />
              </div>
              <span className="text-lg font-semibold text-green-600">
                {formatCurrency(longTermAmount)}
              </span>
            </div>
            <Slider
              value={inputs.incomeAllocation.longTermCapitalGainsPercent}
              onChange={handleLongTermChange}
              min={0}
              max={100}
              step={5}
              formatValue={(v) => `${v}%`}
            />
          </div>

          {/* Short-Term Capital Gains (collapsed by default) */}
          <div className="border-t border-gray-200 pt-6">
            <div className="flex items-center justify-between mb-2">
              <div className="flex items-center gap-2">
                <span className="text-sm font-medium text-gray-700">Short-Term Capital Gains</span>
                <Tooltip content="Taxed as ordinary income. Applies to assets held 1 year or less." />
              </div>
              <span className="text-lg font-semibold text-orange-600">
                {formatCurrency(shortTermAmount)}
              </span>
            </div>
            <Slider
              value={inputs.incomeAllocation.shortTermCapitalGainsPercent}
              onChange={handleShortTermChange}
              min={0}
              max={100}
              step={5}
              formatValue={(v) => `${v}%`}
            />
          </div>
        </div>
      </Card>

      {/* Quick Presets */}
      <Card>
        <CardHeader
          title="Quick Presets"
          description="Select a common income allocation scenario"
        />
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
          <button
            onClick={() =>
              updateInputs({
                incomeAllocation: {
                  ordinaryIncomePercent: 100,
                  shortTermCapitalGainsPercent: 0,
                  longTermCapitalGainsPercent: 0,
                },
              })
            }
            className="p-3 rounded-lg border border-gray-200 hover:border-primary-500 hover:bg-primary-50 transition-colors text-center"
          >
            <span className="block text-sm font-medium text-gray-900">100% Ordinary</span>
            <span className="block text-xs text-gray-500 mt-1">Standard business income</span>
          </button>

          <button
            onClick={() =>
              updateInputs({
                incomeAllocation: {
                  ordinaryIncomePercent: 0,
                  shortTermCapitalGainsPercent: 0,
                  longTermCapitalGainsPercent: 100,
                },
              })
            }
            className="p-3 rounded-lg border border-gray-200 hover:border-primary-500 hover:bg-primary-50 transition-colors text-center"
          >
            <span className="block text-sm font-medium text-gray-900">100% LTCG</span>
            <span className="block text-xs text-gray-500 mt-1">All long-term gains</span>
          </button>

          <button
            onClick={() =>
              updateInputs({
                incomeAllocation: {
                  ordinaryIncomePercent: 50,
                  shortTermCapitalGainsPercent: 0,
                  longTermCapitalGainsPercent: 50,
                },
              })
            }
            className="p-3 rounded-lg border border-gray-200 hover:border-primary-500 hover:bg-primary-50 transition-colors text-center"
          >
            <span className="block text-sm font-medium text-gray-900">50/50 Mix</span>
            <span className="block text-xs text-gray-500 mt-1">Balanced allocation</span>
          </button>

          <button
            onClick={() =>
              updateInputs({
                incomeAllocation: {
                  ordinaryIncomePercent: 75,
                  shortTermCapitalGainsPercent: 0,
                  longTermCapitalGainsPercent: 25,
                },
              })
            }
            className="p-3 rounded-lg border border-gray-200 hover:border-primary-500 hover:bg-primary-50 transition-colors text-center"
          >
            <span className="block text-sm font-medium text-gray-900">75/25</span>
            <span className="block text-xs text-gray-500 mt-1">Mostly ordinary</span>
          </button>
        </div>
      </Card>

      {/* Tax Rate Info */}
      <div className="rounded-lg bg-blue-50 border border-blue-200 p-4">
        <h4 className="font-medium text-blue-900 mb-2">Capital Gains Tax Rates (2024)</h4>
        <div className="text-sm text-blue-800 space-y-1">
          <p>• <strong>0%:</strong> Taxable income up to $47,025 (single) / $94,050 (married)</p>
          <p>• <strong>15%:</strong> Taxable income up to $518,900 (single) / $583,750 (married)</p>
          <p>• <strong>20%:</strong> Taxable income above these thresholds</p>
          <p className="mt-2 text-blue-700">
            Note: Short-term capital gains are taxed as ordinary income at your marginal rate.
          </p>
        </div>
      </div>
    </div>
  );
}
