// Tax configuration index
// Add new tax years here as they become available

import { TAX_CONFIG_2024, type TaxConfig } from './taxYear2024';

// Available tax years
export const AVAILABLE_TAX_YEARS = [2024] as const;
export type AvailableTaxYear = (typeof AVAILABLE_TAX_YEARS)[number];

// Get configuration for a specific tax year
export function getTaxConfig(year: number): TaxConfig {
  switch (year) {
    case 2024:
      return TAX_CONFIG_2024;
    default:
      // Default to most recent year
      return TAX_CONFIG_2024;
  }
}

// Re-export for convenience
export { TAX_CONFIG_2024 };
export type { TaxConfig };
