'use client';

import { useTaxStore } from '@/stores/taxStore';
import { Card, CardHeader, StatCard, Button } from '@/components/ui';
import { formatCurrency, formatPercent } from '@/lib/taxCalculator';
import {
  Download,
  Copy,
  ChevronDown,
  ChevronUp,
  AlertTriangle,
  TrendingUp,
  DollarSign,
  PiggyBank,
  Receipt,
} from 'lucide-react';
import { useState } from 'react';

export function ResultsStep() {
  const { currentResult, optimizationResult, mode, exportToJSON, exportToCSV } = useTaxStore();
  const [showAllScenarios, setShowAllScenarios] = useState(false);
  const [showBracketBreakdown, setShowBracketBreakdown] = useState(false);

  if (!currentResult) {
    return (
      <div className="text-center py-12">
        <p className="text-gray-500">No results yet. Complete the wizard to see your tax calculation.</p>
      </div>
    );
  }

  const { taxBreakdown, businessPLs, personSummaries } = currentResult;

  const handleExportJSON = () => {
    const json = exportToJSON();
    const blob = new Blob([json], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'tax-scenario.json';
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleExportCSV = () => {
    const csv = exportToCSV();
    const blob = new Blob([csv], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'tax-scenario.csv';
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleCopyLink = () => {
    // For now, just copy the JSON to clipboard
    navigator.clipboard.writeText(exportToJSON());
    alert('Scenario copied to clipboard!');
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-gray-900">
            {mode === 'optimize' ? 'Optimization Results' : 'Tax Calculation Results'}
          </h2>
          <p className="mt-1 text-gray-600">
            {mode === 'optimize'
              ? `Best scenario: ${currentResult.name}`
              : 'Your tax breakdown based on the inputs provided'}
          </p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" size="sm" onClick={handleExportJSON}>
            <Download className="h-4 w-4 mr-1" />
            JSON
          </Button>
          <Button variant="outline" size="sm" onClick={handleExportCSV}>
            <Download className="h-4 w-4 mr-1" />
            CSV
          </Button>
          <Button variant="outline" size="sm" onClick={handleCopyLink}>
            <Copy className="h-4 w-4 mr-1" />
            Copy
          </Button>
        </div>
      </div>

      {/* Key Metrics */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          label="Kept Value"
          value={formatCurrency(taxBreakdown.keptValue)}
          subValue="After-tax + Retirement"
          variant="success"
        />
        <StatCard
          label="After-Tax Cash"
          value={formatCurrency(taxBreakdown.afterTaxCash)}
          variant="primary"
        />
        <StatCard
          label="Total Tax"
          value={formatCurrency(taxBreakdown.totalTax)}
          variant="danger"
        />
        <StatCard
          label="Effective Rate"
          value={formatPercent(taxBreakdown.effectiveTaxRate)}
          subValue={`Marginal: ${formatPercent(taxBreakdown.marginalTaxRate)}`}
        />
      </div>

      {/* Optimization Drivers */}
      {mode === 'optimize' && optimizationResult && optimizationResult.drivers.length > 0 && (
        <Card className="bg-green-50 border-green-200">
          <CardHeader
            title="Why This Strategy Works"
            description="Key factors driving the optimization"
          />
          <ul className="space-y-2">
            {optimizationResult.drivers.map((driver, i) => (
              <li key={i} className="flex items-start gap-2 text-sm text-green-800">
                <TrendingUp className="h-4 w-4 mt-0.5 flex-shrink-0 text-green-600" />
                {driver}
              </li>
            ))}
          </ul>
        </Card>
      )}

      {/* Warnings */}
      {taxBreakdown.warnings.length > 0 && (
        <Card className="bg-yellow-50 border-yellow-200">
          <CardHeader title="Warnings" />
          <ul className="space-y-2">
            {taxBreakdown.warnings.map((warning, i) => (
              <li key={i} className="flex items-start gap-2 text-sm text-yellow-800">
                <AlertTriangle className="h-4 w-4 mt-0.5 flex-shrink-0 text-yellow-600" />
                {warning}
              </li>
            ))}
          </ul>
        </Card>
      )}

      {/* Income Breakdown */}
      <Card>
        <CardHeader
          title="Income Summary"
          description="Breakdown of income by type"
        />
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="p-4 bg-gray-50 rounded-lg">
            <div className="flex items-center gap-2 mb-2">
              <DollarSign className="h-5 w-5 text-gray-400" />
              <span className="text-sm font-medium text-gray-700">Ordinary Income</span>
            </div>
            <p className="text-2xl font-bold text-gray-900">
              {formatCurrency(taxBreakdown.ordinaryIncome)}
            </p>
          </div>
          <div className="p-4 bg-green-50 rounded-lg">
            <div className="flex items-center gap-2 mb-2">
              <TrendingUp className="h-5 w-5 text-green-500" />
              <span className="text-sm font-medium text-green-700">Long-Term Cap Gains</span>
            </div>
            <p className="text-2xl font-bold text-green-700">
              {formatCurrency(taxBreakdown.longTermCapitalGains)}
            </p>
          </div>
          <div className="p-4 bg-orange-50 rounded-lg">
            <div className="flex items-center gap-2 mb-2">
              <TrendingUp className="h-5 w-5 text-orange-500" />
              <span className="text-sm font-medium text-orange-700">Short-Term Cap Gains</span>
            </div>
            <p className="text-2xl font-bold text-orange-700">
              {formatCurrency(taxBreakdown.shortTermCapitalGains)}
            </p>
          </div>
        </div>
      </Card>

      {/* Tax Breakdown */}
      <Card>
        <CardHeader
          title="Tax Breakdown"
          description="Detailed breakdown of all taxes"
        />
        <div className="space-y-3">
          <div className="flex justify-between py-2 border-b border-gray-100">
            <span className="text-gray-600">Federal Income Tax</span>
            <span className="font-medium text-gray-900">
              {formatCurrency(taxBreakdown.federalIncomeTax)}
            </span>
          </div>
          <div className="flex justify-between py-2 border-b border-gray-100">
            <span className="text-gray-600">Capital Gains Tax</span>
            <span className="font-medium text-gray-900">
              {formatCurrency(taxBreakdown.federalCapitalGainsTax)}
            </span>
          </div>
          <div className="flex justify-between py-2 border-b border-gray-100">
            <span className="text-gray-600">Social Security Tax</span>
            <span className="font-medium text-gray-900">
              {formatCurrency(taxBreakdown.socialSecurityTax)}
            </span>
          </div>
          <div className="flex justify-between py-2 border-b border-gray-100">
            <span className="text-gray-600">Medicare Tax</span>
            <span className="font-medium text-gray-900">
              {formatCurrency(taxBreakdown.medicareTax + taxBreakdown.additionalMedicareTax)}
            </span>
          </div>
          {taxBreakdown.selfEmploymentTax > 0 && (
            <div className="flex justify-between py-2 border-b border-gray-100">
              <span className="text-gray-600">Self-Employment Tax</span>
              <span className="font-medium text-gray-900">
                {formatCurrency(taxBreakdown.selfEmploymentTax)}
              </span>
            </div>
          )}
          {taxBreakdown.employerPayrollTax > 0 && (
            <div className="flex justify-between py-2 border-b border-gray-100">
              <span className="text-gray-600">Employer Payroll Tax</span>
              <span className="font-medium text-gray-900">
                {formatCurrency(taxBreakdown.employerPayrollTax)}
              </span>
            </div>
          )}
          <div className="flex justify-between py-3 font-bold text-lg">
            <span className="text-gray-900">Total Tax</span>
            <span className="text-red-600">{formatCurrency(taxBreakdown.totalTax)}</span>
          </div>
        </div>
      </Card>

      {/* Deductions */}
      <Card>
        <CardHeader
          title="Deductions Applied"
          description="All deductions reducing your taxable income"
        />
        <div className="space-y-3">
          <div className="flex justify-between py-2 border-b border-gray-100">
            <span className="text-gray-600">Standard Deduction</span>
            <span className="font-medium text-gray-900">
              {formatCurrency(taxBreakdown.standardDeduction)}
            </span>
          </div>
          <div className="flex justify-between py-2 border-b border-gray-100">
            <span className="text-gray-600">QBI Deduction (Section 199A)</span>
            <span className="font-medium text-gray-900">
              {formatCurrency(taxBreakdown.qbiDeduction)}
            </span>
          </div>
          <div className="flex justify-between py-2 border-b border-gray-100">
            <span className="text-gray-600">Retirement Contributions</span>
            <span className="font-medium text-gray-900">
              {formatCurrency(taxBreakdown.retirementDeductions)}
            </span>
          </div>
          <div className="flex justify-between py-2 border-b border-gray-100">
            <span className="text-gray-600">Home Office</span>
            <span className="font-medium text-gray-900">
              {formatCurrency(taxBreakdown.homeOfficeDeduction)}
            </span>
          </div>
          <div className="flex justify-between py-2 border-b border-gray-100">
            <span className="text-gray-600">Vehicle Mileage</span>
            <span className="font-medium text-gray-900">
              {formatCurrency(taxBreakdown.vehicleDeduction)}
            </span>
          </div>
        </div>
      </Card>

      {/* Bracket Breakdown */}
      <Card>
        <button
          onClick={() => setShowBracketBreakdown(!showBracketBreakdown)}
          className="w-full flex items-center justify-between"
        >
          <CardHeader
            title="Tax Bracket Breakdown"
            description="See how your income is taxed in each bracket"
          />
          {showBracketBreakdown ? (
            <ChevronUp className="h-5 w-5 text-gray-400" />
          ) : (
            <ChevronDown className="h-5 w-5 text-gray-400" />
          )}
        </button>
        {showBracketBreakdown && (
          <div className="mt-4 overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-gray-200">
                  <th className="text-left py-2 text-gray-600 font-medium">Bracket</th>
                  <th className="text-right py-2 text-gray-600 font-medium">Rate</th>
                  <th className="text-right py-2 text-gray-600 font-medium">Amount</th>
                  <th className="text-right py-2 text-gray-600 font-medium">Tax</th>
                </tr>
              </thead>
              <tbody>
                {taxBreakdown.bracketBreakdown.map((item, i) => (
                  <tr key={i} className="border-b border-gray-100">
                    <td className="py-2 text-gray-900">
                      {formatCurrency(item.bracket.min)} - {item.bracket.max === Infinity ? '∞' : formatCurrency(item.bracket.max)}
                    </td>
                    <td className="py-2 text-right text-gray-900">
                      {(item.bracket.rate * 100).toFixed(0)}%
                    </td>
                    <td className="py-2 text-right text-gray-900">
                      {formatCurrency(item.amount)}
                    </td>
                    <td className="py-2 text-right font-medium text-gray-900">
                      {formatCurrency(item.tax)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Card>

      {/* Business P&L */}
      <Card>
        <CardHeader
          title="Per-Business P&L"
          description="Financial summary for each business"
        />
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-gray-200">
                <th className="text-left py-2 text-gray-600 font-medium">Business</th>
                <th className="text-right py-2 text-gray-600 font-medium">Revenue</th>
                <th className="text-right py-2 text-gray-600 font-medium">Expenses</th>
                <th className="text-right py-2 text-gray-600 font-medium">W-2</th>
                <th className="text-right py-2 text-gray-600 font-medium">Net</th>
              </tr>
            </thead>
            <tbody>
              {businessPLs.map((pl) => (
                <tr key={pl.businessId} className="border-b border-gray-100">
                  <td className="py-2 font-medium text-gray-900">{pl.businessName}</td>
                  <td className="py-2 text-right text-gray-900">{formatCurrency(pl.grossRevenue)}</td>
                  <td className="py-2 text-right text-gray-900">{formatCurrency(pl.expenses)}</td>
                  <td className="py-2 text-right text-gray-900">{formatCurrency(pl.w2Wages)}</td>
                  <td className="py-2 text-right font-medium text-gray-900">
                    {formatCurrency(pl.netIncome)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>

      {/* Person Summaries */}
      <Card>
        <CardHeader
          title="Per-Person Summary"
          description="Wages and contributions by person"
        />
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {personSummaries.map((summary) => (
            <div key={summary.person} className="p-4 bg-gray-50 rounded-lg">
              <h4 className="font-medium text-gray-900 mb-3 capitalize">{summary.person}</h4>
              <div className="space-y-2 text-sm">
                <div className="flex justify-between">
                  <span className="text-gray-600">Total W-2 Wages:</span>
                  <span className="font-medium">{formatCurrency(summary.totalW2Wages)}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">401(k) Deferral:</span>
                  <span className="font-medium">{formatCurrency(summary.employeeDeferral)}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Employer Contributions:</span>
                  <span className="font-medium">{formatCurrency(summary.employerContributions)}</span>
                </div>
                <div className="flex justify-between border-t border-gray-200 pt-2 mt-2">
                  <span className="font-medium text-gray-700">Total Retirement:</span>
                  <span className="font-bold text-primary-600">
                    {formatCurrency(summary.totalRetirement)}
                  </span>
                </div>
              </div>
            </div>
          ))}
        </div>
      </Card>

      {/* Alternative Scenarios (Optimization Mode) */}
      {mode === 'optimize' && optimizationResult && optimizationResult.topScenarios.length > 1 && (
        <Card>
          <button
            onClick={() => setShowAllScenarios(!showAllScenarios)}
            className="w-full flex items-center justify-between"
          >
            <CardHeader
              title="Alternative Scenarios"
              description={`${optimizationResult.topScenarios.length - 1} other scenarios evaluated`}
            />
            {showAllScenarios ? (
              <ChevronUp className="h-5 w-5 text-gray-400" />
            ) : (
              <ChevronDown className="h-5 w-5 text-gray-400" />
            )}
          </button>
          {showAllScenarios && (
            <div className="mt-4 space-y-3">
              {optimizationResult.topScenarios.slice(1, 10).map((scenario) => (
                <div
                  key={scenario.id}
                  className="p-4 border border-gray-200 rounded-lg flex items-center justify-between"
                >
                  <div>
                    <p className="font-medium text-gray-900">{scenario.name}</p>
                    <p className="text-sm text-gray-500">{scenario.description}</p>
                  </div>
                  <div className="text-right">
                    <p className="font-bold text-gray-900">
                      {formatCurrency(scenario.taxBreakdown.keptValue)}
                    </p>
                    <p className="text-sm text-gray-500">
                      Tax: {formatCurrency(scenario.taxBreakdown.totalTax)}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </Card>
      )}

      {/* Disclaimer */}
      <div className="rounded-lg bg-yellow-50 border border-yellow-200 p-4">
        <div className="flex">
          <AlertTriangle className="h-5 w-5 text-yellow-400 flex-shrink-0" />
          <div className="ml-3">
            <h3 className="text-sm font-medium text-yellow-800">Important Disclaimer</h3>
            <p className="mt-1 text-sm text-yellow-700">
              This tool is for educational and planning purposes only. It is not tax, legal, or
              financial advice. Tax laws are complex and subject to change. Always consult a
              qualified tax professional before making decisions based on these calculations.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
