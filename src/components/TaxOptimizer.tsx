'use client';

import { useTaxStore } from '@/stores/taxStore';
import {
  WizardLayout,
  FilingStep,
  HouseholdStep,
  BusinessesStep,
  IncomeStep,
  RetirementStep,
  DeductionsStep,
  ReviewStep,
  ResultsStep,
} from '@/components/wizard';

export default function TaxOptimizer() {
  const { currentStep } = useTaxStore();

  const renderStep = () => {
    switch (currentStep) {
      case 'filing':
        return <FilingStep />;
      case 'household':
        return <HouseholdStep />;
      case 'businesses':
        return <BusinessesStep />;
      case 'income':
        return <IncomeStep />;
      case 'retirement':
        return <RetirementStep />;
      case 'deductions':
        return <DeductionsStep />;
      case 'review':
        return <ReviewStep />;
      case 'results':
        return <ResultsStep />;
      default:
        return <FilingStep />;
    }
  };

  return <WizardLayout>{renderStep()}</WizardLayout>;
}
