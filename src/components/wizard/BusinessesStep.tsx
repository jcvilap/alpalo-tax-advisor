'use client';

import { useTaxStore } from '@/stores/taxStore';
import { Card, CardHeader, Button, Input, CurrencyInput, Select, RadioGroup } from '@/components/ui';
import { Tooltip } from '@/components/ui/Tooltip';
import { Plus, Trash2, Building2 } from 'lucide-react';
import type { BusinessStructure } from '@/types/tax';

const STRUCTURE_OPTIONS = [
  {
    value: 'sole_proprietor',
    label: 'Sole Proprietor / Single-Member LLC',
    description: 'Schedule C income, subject to self-employment tax',
  },
  {
    value: 's_corp',
    label: 'S-Corporation (S-Election)',
    description: 'Pass-through entity with W-2 wages for owners',
  },
];

const OWNER_OPTIONS = [
  { value: 'user', label: 'You' },
  { value: 'spouse', label: 'Spouse' },
];

export function BusinessesStep() {
  const { inputs, addBusiness, updateBusiness, removeBusiness } = useTaxStore();

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-gray-900">Business Information</h2>
        <p className="mt-1 text-gray-600">
          Add your businesses and their income details. You can add multiple businesses.
        </p>
      </div>

      {/* Businesses List */}
      {inputs.businesses.map((business, index) => (
        <Card key={business.id} className="relative">
          <CardHeader
            title={business.name || `Business ${index + 1}`}
            action={
              inputs.businesses.length > 1 && (
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => removeBusiness(business.id)}
                  className="text-red-600 hover:text-red-700 hover:bg-red-50"
                >
                  <Trash2 className="h-4 w-4" />
                </Button>
              )
            }
          />

          <div className="space-y-6">
            {/* Business Name & Owner */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <Input
                label="Business Name"
                value={business.name}
                onChange={(e) => updateBusiness(business.id, { name: e.target.value })}
                placeholder="e.g., Consulting LLC"
              />

              {inputs.hasSpouse && (
                <Select
                  label="Primary Owner"
                  options={OWNER_OPTIONS}
                  value={business.owner}
                  onChange={(e) =>
                    updateBusiness(business.id, { owner: e.target.value as 'user' | 'spouse' })
                  }
                />
              )}
            </div>

            {/* Business Structure */}
            <div>
              <div className="flex items-center gap-2 mb-3">
                <span className="text-sm font-medium text-gray-700">Business Structure</span>
                <Tooltip content="S-Corps allow owners to take distributions not subject to payroll tax, but require reasonable W-2 compensation." />
              </div>
              <RadioGroup
                name={`structure-${business.id}`}
                options={STRUCTURE_OPTIONS}
                value={business.structure}
                onChange={(value) =>
                  updateBusiness(business.id, { structure: value as BusinessStructure })
                }
              />
            </div>

            {/* Income */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <CurrencyInput
                label="Gross Revenue"
                value={business.grossRevenue}
                onChange={(value) => updateBusiness(business.id, { grossRevenue: value })}
                hint="Total business revenue before expenses"
              />

              <CurrencyInput
                label="Ordinary Business Expenses"
                value={business.ordinaryExpenses}
                onChange={(value) => updateBusiness(business.id, { ordinaryExpenses: value })}
                hint="Operating expenses (not including home office or vehicle)"
              />
            </div>

            {/* W-2 Wages - Only for S-Corp */}
            {business.structure === 's_corp' && (
              <div className="border-t border-gray-200 pt-6">
                <div className="flex items-center gap-2 mb-4">
                  <h4 className="font-medium text-gray-900">W-2 Wages</h4>
                  <Tooltip content="S-Corp owners must pay themselves reasonable compensation as W-2 wages. The remaining profit can be taken as distributions." />
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <CurrencyInput
                    label="Your W-2 Wages"
                    value={business.userW2Wages}
                    onChange={(value) => updateBusiness(business.id, { userW2Wages: value })}
                    hint="Your salary from this business"
                  />

                  {inputs.hasSpouse && (
                    <CurrencyInput
                      label="Spouse W-2 Wages"
                      value={business.spouseW2Wages}
                      onChange={(value) => updateBusiness(business.id, { spouseW2Wages: value })}
                      hint="Spouse's salary from this business"
                    />
                  )}
                </div>

                {/* Reasonable compensation warning */}
                {business.grossRevenue - business.ordinaryExpenses > 100000 &&
                  business.userW2Wages + business.spouseW2Wages <
                    (business.grossRevenue - business.ordinaryExpenses) * 0.3 && (
                    <div className="mt-4 rounded-lg bg-yellow-50 border border-yellow-200 p-3 text-sm text-yellow-800">
                      ⚠️ W-2 wages appear low relative to business income. The IRS requires
                      &quot;reasonable compensation&quot; for S-Corp shareholders. Consider increasing wages
                      to avoid audit risk.
                    </div>
                  )}
              </div>
            )}

            {/* Net Income Preview */}
            <div className="border-t border-gray-200 pt-4">
              <div className="flex justify-between items-center text-sm">
                <span className="text-gray-600">Net Business Income:</span>
                <span className="font-semibold text-gray-900">
                  ${(business.grossRevenue - business.ordinaryExpenses).toLocaleString()}
                </span>
              </div>
              {business.structure === 's_corp' && (
                <div className="flex justify-between items-center text-sm mt-1">
                  <span className="text-gray-600">After W-2 Wages (Distributions):</span>
                  <span className="font-semibold text-primary-600">
                    $
                    {Math.max(
                      0,
                      business.grossRevenue -
                        business.ordinaryExpenses -
                        business.userW2Wages -
                        business.spouseW2Wages
                    ).toLocaleString()}
                  </span>
                </div>
              )}
            </div>
          </div>
        </Card>
      ))}

      {/* Add Business Button */}
      <Button
        variant="outline"
        onClick={() => addBusiness('user')}
        className="w-full border-dashed"
      >
        <Plus className="h-4 w-4 mr-2" />
        Add Another Business
      </Button>

      {/* Info Box */}
      <div className="rounded-lg bg-gray-50 border border-gray-200 p-4">
        <h4 className="font-medium text-gray-900 mb-2 flex items-center gap-2">
          <Building2 className="h-4 w-4" />
          Business Structure Comparison
        </h4>
        <div className="text-sm text-gray-600 space-y-2">
          <p>
            <strong>Sole Proprietor:</strong> Simple structure, all income subject to 15.3%
            self-employment tax up to Social Security wage base.
          </p>
          <p>
            <strong>S-Corporation:</strong> Pay yourself reasonable W-2 wages (subject to payroll
            tax), remaining profits distributed without payroll tax. More complex but can save on
            taxes.
          </p>
        </div>
      </div>
    </div>
  );
}
