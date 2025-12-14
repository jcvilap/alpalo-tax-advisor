'use client';

import { cn } from '@/lib/utils';

export interface ToggleProps {
  enabled: boolean;
  onChange: (enabled: boolean) => void;
  label?: string;
  description?: string;
  disabled?: boolean;
}

export function Toggle({ enabled, onChange, label, description, disabled }: ToggleProps) {
  return (
    <div className="flex items-start">
      <button
        type="button"
        role="switch"
        aria-checked={enabled}
        disabled={disabled}
        onClick={() => onChange(!enabled)}
        className={cn(
          'relative inline-flex h-6 w-11 flex-shrink-0 cursor-pointer rounded-full border-2 border-transparent',
          'transition-colors duration-200 ease-in-out focus:outline-none focus:ring-2 focus:ring-primary-500 focus:ring-offset-2',
          enabled ? 'bg-primary-600' : 'bg-gray-200',
          disabled && 'opacity-50 cursor-not-allowed'
        )}
      >
        <span
          className={cn(
            'pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow ring-0',
            'transition duration-200 ease-in-out',
            enabled ? 'translate-x-5' : 'translate-x-0'
          )}
        />
      </button>
      {(label || description) && (
        <div className="ml-3">
          {label && (
            <span className="text-sm font-medium text-gray-900">{label}</span>
          )}
          {description && (
            <p className="text-sm text-gray-500">{description}</p>
          )}
        </div>
      )}
    </div>
  );
}

// Radio group for options like filing status
export interface RadioOption {
  value: string;
  label: string;
  description?: string;
}

export interface RadioGroupProps {
  options: RadioOption[];
  value: string;
  onChange: (value: string) => void;
  label?: string;
  name: string;
}

export function RadioGroup({ options, value, onChange, label, name }: RadioGroupProps) {
  return (
    <fieldset>
      {label && (
        <legend className="text-sm font-medium text-gray-900 mb-3">{label}</legend>
      )}
      <div className="space-y-3">
        {options.map((option) => (
          <label
            key={option.value}
            className={cn(
              'relative flex cursor-pointer rounded-lg border p-4 focus:outline-none',
              'transition-all duration-200',
              value === option.value
                ? 'border-primary-600 bg-primary-50 ring-1 ring-primary-600'
                : 'border-gray-200 bg-white hover:border-gray-300'
            )}
          >
            <input
              type="radio"
              name={name}
              value={option.value}
              checked={value === option.value}
              onChange={() => onChange(option.value)}
              className="sr-only"
            />
            <div className="flex items-center">
              <div
                className={cn(
                  'h-4 w-4 rounded-full border-2 flex items-center justify-center',
                  value === option.value
                    ? 'border-primary-600'
                    : 'border-gray-300'
                )}
              >
                {value === option.value && (
                  <div className="h-2 w-2 rounded-full bg-primary-600" />
                )}
              </div>
              <div className="ml-3">
                <span className="block text-sm font-medium text-gray-900">
                  {option.label}
                </span>
                {option.description && (
                  <span className="block text-sm text-gray-500">
                    {option.description}
                  </span>
                )}
              </div>
            </div>
          </label>
        ))}
      </div>
    </fieldset>
  );
}
