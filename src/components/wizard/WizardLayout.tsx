'use client';

import { type ReactNode } from 'react';
import { cn } from '@/lib/utils';
import { useTaxStore, type WizardStep } from '@/stores/taxStore';
import { Button } from '@/components/ui';
import {
  FileText,
  Users,
  Building2,
  DollarSign,
  PiggyBank,
  Receipt,
  ClipboardCheck,
  BarChart3,
  ChevronLeft,
  ChevronRight,
  Sparkles,
} from 'lucide-react';

const STEPS: { key: WizardStep; label: string; icon: typeof FileText }[] = [
  { key: 'filing', label: 'Filing Status', icon: FileText },
  { key: 'household', label: 'Household', icon: Users },
  { key: 'businesses', label: 'Businesses', icon: Building2 },
  { key: 'income', label: 'Income', icon: DollarSign },
  { key: 'retirement', label: 'Retirement', icon: PiggyBank },
  { key: 'deductions', label: 'Deductions', icon: Receipt },
  { key: 'review', label: 'Review', icon: ClipboardCheck },
  { key: 'results', label: 'Results', icon: BarChart3 },
];

interface WizardLayoutProps {
  children: ReactNode;
}

export function WizardLayout({ children }: WizardLayoutProps) {
  const { currentStep, setCurrentStep, nextStep, prevStep, mode, setMode, calculateCurrent, runOptimization } =
    useTaxStore();

  const currentIndex = STEPS.findIndex((s) => s.key === currentStep);
  const isFirstStep = currentIndex === 0;
  const isReviewStep = currentStep === 'review';
  const isResultsStep = currentStep === 'results';

  const handleAction = () => {
    if (mode === 'optimize') {
      runOptimization();
    } else {
      calculateCurrent();
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white border-b border-gray-200 sticky top-0 z-40">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-primary-600 flex items-center justify-center">
                <BarChart3 className="h-5 w-5 text-white" />
              </div>
              <div>
                <h1 className="text-lg font-bold text-gray-900">Tax Optimizer</h1>
                <p className="text-xs text-gray-500">2024 Tax Year</p>
              </div>
            </div>

            {/* Mode Toggle */}
            <div className="hidden sm:flex items-center gap-2 bg-gray-100 rounded-lg p-1">
              <button
                onClick={() => setMode('manual')}
                className={cn(
                  'px-4 py-2 rounded-md text-sm font-medium transition-all',
                  mode === 'manual'
                    ? 'bg-white text-gray-900 shadow-sm'
                    : 'text-gray-600 hover:text-gray-900'
                )}
              >
                Manual
              </button>
              <button
                onClick={() => setMode('optimize')}
                className={cn(
                  'px-4 py-2 rounded-md text-sm font-medium transition-all flex items-center gap-2',
                  mode === 'optimize'
                    ? 'bg-white text-gray-900 shadow-sm'
                    : 'text-gray-600 hover:text-gray-900'
                )}
              >
                <Sparkles className="h-4 w-4" />
                Optimize
              </button>
            </div>
          </div>
        </div>
      </header>

      {/* Progress Steps - Desktop */}
      <nav className="hidden lg:block bg-white border-b border-gray-200" aria-label="Progress">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <ol className="flex items-center py-4">
            {STEPS.map((step, index) => {
              const Icon = step.icon;
              const isActive = step.key === currentStep;
              const isCompleted = index < currentIndex;
              const isClickable = index <= currentIndex || isCompleted;

              return (
                <li key={step.key} className="flex-1 flex items-center">
                  <button
                    onClick={() => isClickable && setCurrentStep(step.key)}
                    disabled={!isClickable}
                    className={cn(
                      'flex items-center gap-2 text-sm font-medium transition-colors',
                      isActive && 'text-primary-600',
                      isCompleted && 'text-primary-600',
                      !isActive && !isCompleted && 'text-gray-400',
                      isClickable && 'hover:text-primary-700 cursor-pointer',
                      !isClickable && 'cursor-not-allowed'
                    )}
                  >
                    <span
                      className={cn(
                        'flex items-center justify-center w-8 h-8 rounded-full border-2 transition-colors',
                        isActive && 'border-primary-600 bg-primary-50',
                        isCompleted && 'border-primary-600 bg-primary-600',
                        !isActive && !isCompleted && 'border-gray-300'
                      )}
                    >
                      {isCompleted ? (
                        <svg className="w-4 h-4 text-white" fill="currentColor" viewBox="0 0 20 20">
                          <path
                            fillRule="evenodd"
                            d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z"
                            clipRule="evenodd"
                          />
                        </svg>
                      ) : (
                        <Icon className={cn('w-4 h-4', isActive ? 'text-primary-600' : 'text-gray-400')} />
                      )}
                    </span>
                    <span className="hidden xl:inline">{step.label}</span>
                  </button>
                  {index < STEPS.length - 1 && (
                    <div
                      className={cn(
                        'flex-1 h-0.5 mx-4',
                        isCompleted ? 'bg-primary-600' : 'bg-gray-200'
                      )}
                    />
                  )}
                </li>
              );
            })}
          </ol>
        </div>
      </nav>

      {/* Progress Steps - Mobile */}
      <div className="lg:hidden bg-white border-b border-gray-200 px-4 py-3">
        <div className="flex items-center justify-between mb-2">
          <span className="text-sm font-medium text-gray-900">
            Step {currentIndex + 1} of {STEPS.length}
          </span>
          <span className="text-sm text-gray-500">
            {STEPS[currentIndex]?.label}
          </span>
        </div>
        <div className="w-full bg-gray-200 rounded-full h-2">
          <div
            className="bg-primary-600 h-2 rounded-full transition-all duration-300"
            style={{ width: `${((currentIndex + 1) / STEPS.length) * 100}%` }}
          />
        </div>
      </div>

      {/* Main Content */}
      <main className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8 pb-32">
        <div className="animate-fade-in">{children}</div>
      </main>

      {/* Sticky Bottom Action Bar */}
      <div className="fixed bottom-0 left-0 right-0 bg-white border-t border-gray-200 px-4 py-4 z-40">
        <div className="max-w-4xl mx-auto flex items-center justify-between gap-4">
          <Button
            variant="outline"
            onClick={prevStep}
            disabled={isFirstStep}
            className={cn(isFirstStep && 'invisible')}
          >
            <ChevronLeft className="h-4 w-4 mr-1" />
            Back
          </Button>

          <div className="flex items-center gap-3">
            {isReviewStep ? (
              <>
                <Button
                  variant={mode === 'optimize' ? 'primary' : 'secondary'}
                  onClick={handleAction}
                  size="lg"
                >
                  {mode === 'optimize' ? (
                    <>
                      <Sparkles className="h-4 w-4 mr-2" />
                      Find Best Strategy
                    </>
                  ) : (
                    'Calculate Taxes'
                  )}
                </Button>
              </>
            ) : isResultsStep ? (
              <Button variant="outline" onClick={() => setCurrentStep('review')}>
                Edit Inputs
              </Button>
            ) : (
              <Button onClick={nextStep}>
                Continue
                <ChevronRight className="h-4 w-4 ml-1" />
              </Button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
