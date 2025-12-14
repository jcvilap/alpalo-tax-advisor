'use client';

import { useTaxStore } from '@/stores/taxStore';
import { Card, CardHeader, RadioGroup, Select } from '@/components/ui';
import { STATES } from '@/config/taxYear2024';
import { AVAILABLE_TAX_YEARS } from '@/config';
import { Toggle } from '@/components/ui/Toggle';

const FILING_OPTIONS = [
  {
    value: 'single',
    label: 'Single',
    description: 'Unmarried or legally separated',
  },
  {
    value: 'married_jointly',
    label: 'Married Filing Jointly',
    description: 'Married and filing a joint return with spouse',
  },
];

const TAX_YEAR_OPTIONS = AVAILABLE_TAX_YEARS.map((year) => ({
  value: year.toString(),
  label: `${year} Tax Year`,
}));

const STATE_OPTIONS = STATES.map((state) => ({
  value: state.code,
  label: `${state.name} (${state.code})`,
}));

export function FilingStep() {
  const { inputs, updateInputs } = useTaxStore();

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-gray-900">Filing Status</h2>
        <p className="mt-1 text-gray-600">
          Select your tax filing status and location for accurate calculations.
        </p>
      </div>

      <Card>
        <CardHeader
          title="Tax Year"
          description="Select the tax year for calculations"
        />
        <Select
          label="Tax Year"
          options={TAX_YEAR_OPTIONS}
          value={inputs.taxYear.toString()}
          onChange={(e) => updateInputs({ taxYear: parseInt(e.target.value) })}
        />
      </Card>

      <Card>
        <CardHeader
          title="Filing Status"
          description="Your filing status affects tax brackets and deductions"
        />
        <RadioGroup
          name="filingStatus"
          options={FILING_OPTIONS}
          value={inputs.filingStatus}
          onChange={(value) =>
            updateInputs({
              filingStatus: value as 'single' | 'married_jointly',
              hasSpouse: value === 'married_jointly',
            })
          }
        />
      </Card>

      <Card>
        <CardHeader
          title="State of Residence"
          description="Used for state tax calculations"
        />
        <div className="space-y-4">
          <Select
            label="State"
            options={STATE_OPTIONS}
            value={inputs.state}
            onChange={(e) => updateInputs({ state: e.target.value })}
          />

          <Toggle
            enabled={inputs.noStateIncomeTax}
            onChange={(enabled) => updateInputs({ noStateIncomeTax: enabled })}
            label="No State Income Tax"
            description="Florida, Texas, Nevada, and other states have no state income tax"
          />
        </div>
      </Card>

      {/* Disclaimer */}
      <div className="rounded-lg bg-yellow-50 border border-yellow-200 p-4">
        <div className="flex">
          <div className="flex-shrink-0">
            <svg
              className="h-5 w-5 text-yellow-400"
              viewBox="0 0 20 20"
              fill="currentColor"
            >
              <path
                fillRule="evenodd"
                d="M8.485 2.495c.673-1.167 2.357-1.167 3.03 0l6.28 10.875c.673 1.167-.17 2.625-1.516 2.625H3.72c-1.347 0-2.189-1.458-1.515-2.625L8.485 2.495zM10 5a.75.75 0 01.75.75v3.5a.75.75 0 01-1.5 0v-3.5A.75.75 0 0110 5zm0 9a1 1 0 100-2 1 1 0 000 2z"
                clipRule="evenodd"
              />
            </svg>
          </div>
          <div className="ml-3">
            <h3 className="text-sm font-medium text-yellow-800">
              For Educational Purposes Only
            </h3>
            <p className="mt-1 text-sm text-yellow-700">
              This tool is for tax planning and scenario exploration only. It is not
              tax or legal advice. Consult a qualified tax professional for your
              specific situation.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
