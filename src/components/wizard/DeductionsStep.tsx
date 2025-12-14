'use client';

import { useTaxStore } from '@/stores/taxStore';
import { Card, CardHeader, Input, Button, Toggle } from '@/components/ui';
import { Tooltip } from '@/components/ui/Tooltip';
import { formatCurrency } from '@/lib/taxCalculator';
import { getTaxConfig } from '@/config';
import { Plus, Trash2, Home, Car } from 'lucide-react';

export function DeductionsStep() {
  const { inputs, updateInputs, addVehicle, updateVehicle, removeVehicle } = useTaxStore();
  const config = getTaxConfig(inputs.taxYear);

  // Calculate deductions
  const homeOfficeDeduction = inputs.homeOffice.enabled
    ? Math.min(
        inputs.homeOffice.squareFootage * config.homeOffice.ratePerSquareFoot,
        config.homeOffice.maxDeduction
      )
    : 0;

  const totalBusinessMiles = inputs.vehicleDeduction.vehicles.reduce(
    (sum, v) => sum + v.businessMiles,
    0
  );
  const vehicleDeduction = inputs.vehicleDeduction.enabled
    ? totalBusinessMiles * config.vehicleMileage.ratePerMile
    : 0;

  const handleSquareFootageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const sqft = Math.min(parseInt(e.target.value) || 0, config.homeOffice.maxSquareFootage);
    updateInputs({
      homeOffice: {
        ...inputs.homeOffice,
        squareFootage: sqft,
      },
    });
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-gray-900">Business Deductions</h2>
        <p className="mt-1 text-gray-600">
          Configure standard method deductions for home office and vehicle use.
        </p>
      </div>

      {/* Note about standard methods */}
      <div className="rounded-lg bg-blue-50 border border-blue-200 p-4">
        <h4 className="font-medium text-blue-900 mb-1">Standard Methods Only</h4>
        <p className="text-sm text-blue-800">
          This tool uses the IRS simplified/standard methods for home office and vehicle
          deductions. These are business deductions (not personal itemized deductions) and are
          taken in addition to your standard deduction.
        </p>
      </div>

      {/* Home Office Deduction */}
      <Card>
        <CardHeader
          title="Home Office Deduction"
          description="Simplified method: $5 per square foot, up to 300 sq ft ($1,500 max)"
        />

        <div className="space-y-4">
          <Toggle
            enabled={inputs.homeOffice.enabled}
            onChange={(enabled) =>
              updateInputs({
                homeOffice: { ...inputs.homeOffice, enabled },
              })
            }
            label="Use Home Office Deduction"
            description="Regular and exclusive use of home space for business"
          />

          {inputs.homeOffice.enabled && (
            <>
              <div>
                <div className="flex items-center justify-between mb-2">
                  <div className="flex items-center gap-2">
                    <span className="text-sm font-medium text-gray-700">
                      Home Office Square Footage
                    </span>
                    <Tooltip content="Measure the area used regularly and exclusively for business. Max 300 sq ft for simplified method." />
                  </div>
                  <span className="text-sm text-gray-500">Max: 300 sq ft</span>
                </div>
                <Input
                  type="number"
                  min={0}
                  max={300}
                  value={inputs.homeOffice.squareFootage}
                  onChange={handleSquareFootageChange}
                  rightIcon={<span className="text-sm text-gray-400">sq ft</span>}
                />
              </div>

              <div className="flex items-center justify-between p-4 bg-green-50 rounded-lg">
                <div className="flex items-center gap-2">
                  <Home className="h-5 w-5 text-green-600" />
                  <span className="font-medium text-green-900">Deduction Amount:</span>
                </div>
                <span className="text-lg font-bold text-green-600">
                  {formatCurrency(homeOfficeDeduction)}
                </span>
              </div>
            </>
          )}
        </div>
      </Card>

      {/* Vehicle Deduction */}
      <Card>
        <CardHeader
          title="Vehicle Deduction"
          description={`Standard mileage rate: ${(config.vehicleMileage.ratePerMile * 100).toFixed(1)} cents per mile`}
        />

        <div className="space-y-4">
          <Toggle
            enabled={inputs.vehicleDeduction.enabled}
            onChange={(enabled) =>
              updateInputs({
                vehicleDeduction: { ...inputs.vehicleDeduction, enabled },
              })
            }
            label="Use Standard Mileage Deduction"
            description="Track business miles driven for deduction"
          />

          {inputs.vehicleDeduction.enabled && (
            <>
              {/* Vehicles List */}
              <div className="space-y-3">
                {inputs.vehicleDeduction.vehicles.length === 0 ? (
                  <p className="text-sm text-gray-500 text-center py-4">
                    No vehicles added. Click below to add a vehicle.
                  </p>
                ) : (
                  inputs.vehicleDeduction.vehicles.map((vehicle, index) => (
                    <div
                      key={vehicle.id}
                      className="flex items-center gap-3 p-3 border border-gray-200 rounded-lg"
                    >
                      <Car className="h-5 w-5 text-gray-400 flex-shrink-0" />
                      <div className="flex-1">
                        <label className="sr-only">Vehicle {index + 1} Business Miles</label>
                        <Input
                          type="number"
                          min={0}
                          value={vehicle.businessMiles}
                          onChange={(e) =>
                            updateVehicle(vehicle.id, parseInt(e.target.value) || 0)
                          }
                          placeholder="Business miles"
                          rightIcon={<span className="text-sm text-gray-400">miles</span>}
                        />
                      </div>
                      <div className="text-sm font-medium text-gray-600 w-24 text-right">
                        {formatCurrency(vehicle.businessMiles * config.vehicleMileage.ratePerMile)}
                      </div>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => removeVehicle(vehicle.id)}
                        className="text-red-600 hover:text-red-700 hover:bg-red-50"
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  ))
                )}
              </div>

              <Button variant="outline" onClick={addVehicle} className="w-full border-dashed">
                <Plus className="h-4 w-4 mr-2" />
                Add Vehicle
              </Button>

              {inputs.vehicleDeduction.vehicles.length > 0 && (
                <div className="flex items-center justify-between p-4 bg-green-50 rounded-lg">
                  <div className="flex items-center gap-2">
                    <Car className="h-5 w-5 text-green-600" />
                    <span className="font-medium text-green-900">Total Vehicle Deduction:</span>
                  </div>
                  <span className="text-lg font-bold text-green-600">
                    {formatCurrency(vehicleDeduction)}
                  </span>
                </div>
              )}
            </>
          )}
        </div>
      </Card>

      {/* Total Deductions Summary */}
      <Card className="bg-gray-50">
        <h4 className="font-medium text-gray-900 mb-4">Deductions Summary</h4>
        <div className="space-y-3 text-sm">
          <div className="flex justify-between">
            <span className="text-gray-600">Home Office:</span>
            <span className="font-medium text-gray-900">{formatCurrency(homeOfficeDeduction)}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-gray-600">Vehicle Mileage:</span>
            <span className="font-medium text-gray-900">{formatCurrency(vehicleDeduction)}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-gray-600">Standard Deduction (Personal):</span>
            <span className="font-medium text-gray-900">
              {formatCurrency(config.standardDeduction[inputs.filingStatus])}
            </span>
          </div>
          <div className="border-t border-gray-300 pt-3 flex justify-between">
            <span className="font-medium text-gray-900">Total:</span>
            <span className="font-bold text-gray-900">
              {formatCurrency(
                homeOfficeDeduction +
                  vehicleDeduction +
                  config.standardDeduction[inputs.filingStatus]
              )}
            </span>
          </div>
        </div>
      </Card>

      {/* Info Box */}
      <div className="rounded-lg bg-gray-50 border border-gray-200 p-4">
        <h4 className="font-medium text-gray-900 mb-2">About Standard Methods</h4>
        <div className="text-sm text-gray-600 space-y-2">
          <p>
            <strong>Home Office (Simplified Method):</strong> Multiply your home office square
            footage (max 300) by $5. No need to track actual expenses. Space must be used
            regularly and exclusively for business.
          </p>
          <p>
            <strong>Vehicle (Standard Mileage):</strong> Track business miles and multiply by the
            IRS standard rate ({(config.vehicleMileage.ratePerMile * 100).toFixed(1)} cents/mile
            for 2024). This includes gas, insurance, repairs, and depreciation.
          </p>
        </div>
      </div>
    </div>
  );
}
