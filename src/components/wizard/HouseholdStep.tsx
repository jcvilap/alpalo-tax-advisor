'use client';

import { useTaxStore } from '@/stores/taxStore';
import { Card, CardHeader, Input, Toggle } from '@/components/ui';

export function HouseholdStep() {
  const { inputs, updateInputs } = useTaxStore();

  const handleUserAgeChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const age = parseInt(e.target.value) || 0;
    updateInputs({
      user: {
        ...inputs.user,
        age,
        catchUpEnabled: age >= 50,
      },
    });
  };

  const handleSpouseAgeChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const age = parseInt(e.target.value) || 0;
    if (inputs.spouse) {
      updateInputs({
        spouse: {
          ...inputs.spouse,
          age,
          catchUpEnabled: age >= 50,
        },
      });
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-gray-900">Household Information</h2>
        <p className="mt-1 text-gray-600">
          Enter information about you and your spouse (if applicable).
        </p>
      </div>

      {/* User Information */}
      <Card>
        <CardHeader
          title="Your Information"
          description="Age affects catch-up contribution eligibility and deductions"
        />
        <div className="space-y-4">
          <Input
            label="Your Age"
            type="number"
            min={18}
            max={100}
            value={inputs.user.age}
            onChange={handleUserAgeChange}
            hint={inputs.user.age >= 50 ? '✓ Eligible for catch-up contributions' : ''}
          />

          {inputs.user.age >= 65 && (
            <div className="rounded-lg bg-blue-50 p-3 text-sm text-blue-700">
              You qualify for an additional standard deduction of $1,950 (single) or $1,550 (married).
            </div>
          )}
        </div>
      </Card>

      {/* Spouse Toggle */}
      {inputs.filingStatus === 'married_jointly' && (
        <Card>
          <CardHeader
            title="Spouse Information"
            description="Include spouse's information for joint filing"
          />
          <div className="space-y-4">
            <Toggle
              enabled={inputs.hasSpouse}
              onChange={(hasSpouse) => {
                updateInputs({
                  hasSpouse,
                  spouse: hasSpouse
                    ? inputs.spouse || { age: 45, employeeDeferral: 0, catchUpEnabled: false }
                    : null,
                });
              }}
              label="Include Spouse"
              description="Toggle to include spouse's income and contributions"
            />

            {inputs.hasSpouse && inputs.spouse && (
              <>
                <Input
                  label="Spouse's Age"
                  type="number"
                  min={18}
                  max={100}
                  value={inputs.spouse.age}
                  onChange={handleSpouseAgeChange}
                  hint={inputs.spouse.age >= 50 ? '✓ Eligible for catch-up contributions' : ''}
                />

                {inputs.spouse.age >= 65 && (
                  <div className="rounded-lg bg-blue-50 p-3 text-sm text-blue-700">
                    Spouse qualifies for an additional standard deduction of $1,550.
                  </div>
                )}
              </>
            )}
          </div>
        </Card>
      )}

      {/* Info Box */}
      <div className="rounded-lg bg-gray-50 border border-gray-200 p-4">
        <h4 className="font-medium text-gray-900 mb-2">Age-Based Benefits</h4>
        <ul className="text-sm text-gray-600 space-y-1">
          <li>• <strong>Age 50+:</strong> Catch-up contributions allowed ($7,500 for 401(k))</li>
          <li>• <strong>Age 55+:</strong> HSA catch-up contributions allowed ($1,000 additional)</li>
          <li>• <strong>Age 65+:</strong> Additional standard deduction</li>
        </ul>
      </div>
    </div>
  );
}
