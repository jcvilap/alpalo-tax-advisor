'use client';

import { forwardRef, type InputHTMLAttributes } from 'react';
import { cn } from '@/lib/utils';

export interface SliderProps extends Omit<InputHTMLAttributes<HTMLInputElement>, 'type' | 'onChange'> {
  label?: string;
  value: number;
  onChange: (value: number) => void;
  min?: number;
  max?: number;
  step?: number;
  showValue?: boolean;
  formatValue?: (value: number) => string;
  hint?: string;
}

const Slider = forwardRef<HTMLInputElement, SliderProps>(
  (
    {
      className,
      label,
      value,
      onChange,
      min = 0,
      max = 100,
      step = 1,
      showValue = true,
      formatValue = (v) => v.toString(),
      hint,
      ...props
    },
    ref
  ) => {
    const percentage = ((value - min) / (max - min)) * 100;

    return (
      <div className="w-full">
        {(label || showValue) && (
          <div className="flex items-center justify-between mb-2">
            {label && (
              <label className="text-sm font-medium text-gray-700">{label}</label>
            )}
            {showValue && (
              <span className="text-sm font-semibold text-primary-600">
                {formatValue(value)}
              </span>
            )}
          </div>
        )}
        <div className="relative">
          <input
            ref={ref}
            type="range"
            value={value}
            onChange={(e) => onChange(Number(e.target.value))}
            min={min}
            max={max}
            step={step}
            className={cn(
              'w-full h-2 rounded-lg appearance-none cursor-pointer',
              'bg-gray-200',
              '[&::-webkit-slider-thumb]:appearance-none',
              '[&::-webkit-slider-thumb]:w-5 [&::-webkit-slider-thumb]:h-5',
              '[&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:bg-primary-600',
              '[&::-webkit-slider-thumb]:shadow-md [&::-webkit-slider-thumb]:cursor-pointer',
              '[&::-webkit-slider-thumb]:transition-transform [&::-webkit-slider-thumb]:hover:scale-110',
              '[&::-moz-range-thumb]:w-5 [&::-moz-range-thumb]:h-5',
              '[&::-moz-range-thumb]:rounded-full [&::-moz-range-thumb]:bg-primary-600',
              '[&::-moz-range-thumb]:border-0 [&::-moz-range-thumb]:cursor-pointer',
              className
            )}
            style={{
              background: `linear-gradient(to right, #0ea5e9 0%, #0ea5e9 ${percentage}%, #e5e7eb ${percentage}%, #e5e7eb 100%)`,
            }}
            {...props}
          />
        </div>
        {hint && <p className="mt-1.5 text-sm text-gray-500">{hint}</p>}
        <div className="flex justify-between mt-1">
          <span className="text-xs text-gray-400">{formatValue(min)}</span>
          <span className="text-xs text-gray-400">{formatValue(max)}</span>
        </div>
      </div>
    );
  }
);

Slider.displayName = 'Slider';

// Dual-range slider for min/max constraints
export interface RangeSliderProps {
  label?: string;
  minValue: number;
  maxValue: number;
  onMinChange: (value: number) => void;
  onMaxChange: (value: number) => void;
  min?: number;
  max?: number;
  step?: number;
  formatValue?: (value: number) => string;
}

export function RangeSlider({
  label,
  minValue,
  maxValue,
  onMinChange,
  onMaxChange,
  min = 0,
  max = 100,
  step = 1,
  formatValue = (v) => v.toString(),
}: RangeSliderProps) {
  return (
    <div className="w-full">
      {label && (
        <label className="block text-sm font-medium text-gray-700 mb-3">{label}</label>
      )}
      <div className="space-y-4">
        <div className="flex items-center gap-4">
          <span className="text-sm text-gray-500 w-12">Min:</span>
          <input
            type="range"
            value={minValue}
            onChange={(e) => {
              const val = Number(e.target.value);
              if (val <= maxValue) onMinChange(val);
            }}
            min={min}
            max={max}
            step={step}
            className="flex-1 h-2 rounded-lg appearance-none cursor-pointer bg-gray-200
              [&::-webkit-slider-thumb]:appearance-none
              [&::-webkit-slider-thumb]:w-4 [&::-webkit-slider-thumb]:h-4
              [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:bg-primary-600"
          />
          <span className="text-sm font-medium text-gray-900 w-24 text-right">
            {formatValue(minValue)}
          </span>
        </div>
        <div className="flex items-center gap-4">
          <span className="text-sm text-gray-500 w-12">Max:</span>
          <input
            type="range"
            value={maxValue}
            onChange={(e) => {
              const val = Number(e.target.value);
              if (val >= minValue) onMaxChange(val);
            }}
            min={min}
            max={max}
            step={step}
            className="flex-1 h-2 rounded-lg appearance-none cursor-pointer bg-gray-200
              [&::-webkit-slider-thumb]:appearance-none
              [&::-webkit-slider-thumb]:w-4 [&::-webkit-slider-thumb]:h-4
              [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:bg-primary-600"
          />
          <span className="text-sm font-medium text-gray-900 w-24 text-right">
            {formatValue(maxValue)}
          </span>
        </div>
      </div>
    </div>
  );
}

export { Slider };
