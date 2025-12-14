'use client';

import { useTaxStore } from '@/stores/taxStore';
import { Card, CardHeader, CurrencyInput, Select } from '@/components/ui';
import { Tooltip } from '@/components/ui/Tooltip';
import { formatCurrency, calculateMaxRetirementContributions } from '@/lib/taxCalculator';
import { getTaxConfig } from '@/config';
import type { RetirementPlanType } from '@/types/tax';

const PLAN_TYPE_OPTIONS = [
  { value: 'solo_401k', label: 'Solo 401(k)' },
  { value: 'sep_ira', label: 'SEP IRA' },
  { value: 'none', label: 'No Retirement Plan' },
];

export function RetirementStep() {
  const { inputs, updateInputs, updateBusiness } = useTaxStore();
  const config = getTaxConfig(inputs.taxYear);

  // Calculate contribution limits
  const totalUserW2 = inputs.businesses.reduce((sum, b) => sum + b.userW2Wages, 0);
  const totalSpouseW2 = inputs.hasSpouse
    ? inputs.businesses.reduce((sum, b) => sum + b.spouseW2Wages, 0)
    : 0;

  const is50Plus = inputs.user.age >= 50;
  const maxEmployeeDeferral = is50Plus
    ? config.retirementLimits.solo401k.employeeDeferral +
      config.retirementLimits.solo401k.catchUpContribution
    : config.retirementLimits.solo401k.employeeDeferral;

  const spouseIs50Plus = inputs.spouse && inputs.spouse.age >= 50;
  const spouseMaxEmployeeDeferral = spouseIs50Plus
    ? config.retirementLimits.solo401k.employeeDeferral +
      config.retirementLimits.solo401k.catchUpContribution
    : config.retirementLimits.solo401k.employeeDeferral;

  const handleUserDeferralChange = (value: number) => {
    updateInputs({
      user: {
        ...inputs.user,
        employeeDeferral: Math.min(value, maxEmployeeDeferral),
      },
    });
  };

  const handleSpouseDeferralChange = (value: number) => {
    if (inputs.spouse) {
      updateInputs({
        spouse: {
          ...inputs.spouse,
          employeeDeferral: Math.min(value, spouseMaxEmployeeDeferral || 0),
        },
      });
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-gray-900">Retirement Contributions</h2>
        <p className="mt-1 text-gray-600">
          Configure retirement plan contributions for you and your businesses.
        </p>
      </div>

      {/* Employee Deferrals */}
      <Card>
        <CardHeader
          title="Employee Deferrals"
          description="Your personal 401(k) contributions across all jobs (annual limit applies)"
        />

        <div className="space-y-6">
          {/* User Deferral */}
          <div>
            <div className="flex items-center justify-between mb-2">
              <div className="flex items-center gap-2">
                <span className="text-sm font-medium text-gray-700">Your 401(k) Deferral</span>
                <Tooltip content="Employee deferral limit is per person per year across ALL employers" />
              </div>
              <span className="text-sm text-gray-500">
                Max: {formatCurrency(maxEmployeeDeferral)}
              </span>
            </div>
            <CurrencyInput
              value={inputs.user.employeeDeferral}
              onChange={handleUserDeferralChange}
              hint={
                is50Plus
                  ? 'Includes $7,500 catch-up contribution for age 50+'
                  : `You can defer up to ${formatCurrency(maxEmployeeDeferral)} annually`
              }
            />
          </div>

          {/* Spouse Deferral */}
          {inputs.hasSpouse && inputs.spouse && (
            <div>
              <div className="flex items-center justify-between mb-2">
                <div className="flex items-center gap-2">
                  <span className="text-sm font-medium text-gray-700">Spouse 401(k) Deferral</span>
                </div>
                <span className="text-sm text-gray-500">
                  Max: {formatCurrency(spouseMaxEmployeeDeferral || 0)}
                </span>
              </div>
              <CurrencyInput
                value={inputs.spouse.employeeDeferral}
                onChange={handleSpouseDeferralChange}
                hint={
                  spouseIs50Plus
                    ? 'Includes $7,500 catch-up contribution for age 50+'
                    : undefined
                }
              />
            </div>
          )}
        </div>
      </Card>

      {/* Per-Business Retirement Plans */}
      <Card>
        <CardHeader
          title="Business Retirement Plans"
          description="Configure employer contributions for each business"
        />

        <div className="space-y-6">
          {inputs.businesses.map((business) => {
            const netIncome =
              business.grossRevenue -
              business.ordinaryExpenses -
              business.userW2Wages -
              business.spouseW2Wages;

            // Calculate max employer contribution
            const compensation = business.userW2Wages || netIncome;
            const maxContrib = calculateMaxRetirementContributions(
              compensation,
              inputs.user.age,
              business.retirementPlanType === 'none' ? 'solo_401k' : business.retirementPlanType,
              business.structure === 's_corp',
              config
            );

            return (
              <div key={business.id} className="border-b border-gray-200 pb-6 last:border-0 last:pb-0">
                <h4 className="font-medium text-gray-900 mb-4">{business.name}</h4>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <Select
                    label="Retirement Plan Type"
                    options={PLAN_TYPE_OPTIONS}
                    value={business.retirementPlanType}
                    onChange={(e) =>
                      updateBusiness(business.id, {
                        retirementPlanType: e.target.value as RetirementPlanType,
                      })
                    }
                  />

                  {business.retirementPlanType !== 'none' && (
                    <div>
                      <div className="flex items-center justify-between mb-2">
                        <span className="text-sm font-medium text-gray-700">
                          Employer Contribution
                        </span>
                        <span className="text-sm text-gray-500">
                          Max: {formatCurrency(maxContrib.employerContribution)}
                        </span>
                      </div>
                      <CurrencyInput
                        value={business.employerContribution}
                        onChange={(value) =>
                          updateBusiness(business.id, {
                            employerContribution: Math.min(value, maxContrib.employerContribution),
                          })
                        }
                      />
                    </div>
                  )}
                </div>

                {business.retirementPlanType !== 'none' && (
                  <div className="mt-3 text-sm text-gray-500">
                    Based on{' '}
                    {business.structure === 's_corp' ? 'W-2 wages' : 'net self-employment income'}:{' '}
                    {formatCurrency(compensation)}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </Card>

      {/* Contribution Summary */}
      <Card className="bg-primary-50 border-primary-200">
        <h4 className="font-medium text-primary-900 mb-3">Total Retirement Contributions</h4>
        <div className="space-y-2 text-sm">
          <div className="flex justify-between">
            <span className="text-primary-700">Your Employee Deferral:</span>
            <span className="font-medium text-primary-900">
              {formatCurrency(inputs.user.employeeDeferral)}
            </span>
          </div>
          {inputs.hasSpouse && inputs.spouse && (
            <div className="flex justify-between">
              <span className="text-primary-700">Spouse Employee Deferral:</span>
              <span className="font-medium text-primary-900">
                {formatCurrency(inputs.spouse.employeeDeferral)}
              </span>
            </div>
          )}
          <div className="flex justify-between">
            <span className="text-primary-700">Employer Contributions:</span>
            <span className="font-medium text-primary-900">
              {formatCurrency(
                inputs.businesses.reduce((sum, b) => sum + b.employerContribution, 0)
              )}
            </span>
          </div>
          <div className="border-t border-primary-200 pt-2 mt-2 flex justify-between">
            <span className="font-medium text-primary-900">Total:</span>
            <span className="font-bold text-primary-900">
              {formatCurrency(
                inputs.user.employeeDeferral +
                  (inputs.spouse?.employeeDeferral || 0) +
                  inputs.businesses.reduce((sum, b) => sum + b.employerContribution, 0)
              )}
            </span>
          </div>
        </div>
      </Card>

      {/* Info Box */}
      <div className="rounded-lg bg-gray-50 border border-gray-200 p-4">
        <h4 className="font-medium text-gray-900 mb-2">2024 Retirement Limits</h4>
        <div className="text-sm text-gray-600 space-y-1">
          <p>
            • <strong>Solo 401(k) Employee Deferral:</strong> $23,000 (+$7,500 catch-up if 50+)
          </p>
          <p>
            • <strong>Solo 401(k) Total Limit:</strong> $69,000 ($76,500 with catch-up)
          </p>
          <p>• <strong>SEP IRA:</strong> 25% of compensation, up to $69,000</p>
          <p className="mt-2 text-gray-500">
            Note: Solo 401(k) allows both employee deferrals and employer contributions. SEP IRA
            is employer contributions only.
          </p>
        </div>
      </div>
    </div>
  );
}
