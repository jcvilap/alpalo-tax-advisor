'use client';

import { type ReactNode } from 'react';
import { cn } from '@/lib/utils';

export interface CardProps {
  children: ReactNode;
  className?: string;
  padding?: 'none' | 'sm' | 'md' | 'lg';
}

export function Card({ children, className, padding = 'md' }: CardProps) {
  const paddingStyles = {
    none: '',
    sm: 'p-4',
    md: 'p-6',
    lg: 'p-8',
  };

  return (
    <div
      className={cn(
        'bg-white rounded-xl border border-gray-200 shadow-sm',
        paddingStyles[padding],
        className
      )}
    >
      {children}
    </div>
  );
}

export interface CardHeaderProps {
  title: string;
  description?: string;
  action?: ReactNode;
}

export function CardHeader({ title, description, action }: CardHeaderProps) {
  return (
    <div className="flex items-start justify-between mb-6">
      <div>
        <h3 className="text-lg font-semibold text-gray-900">{title}</h3>
        {description && (
          <p className="mt-1 text-sm text-gray-500">{description}</p>
        )}
      </div>
      {action && <div>{action}</div>}
    </div>
  );
}

// Stat card for displaying key metrics
export interface StatCardProps {
  label: string;
  value: string | number;
  subValue?: string;
  trend?: 'up' | 'down' | 'neutral';
  trendValue?: string;
  variant?: 'default' | 'primary' | 'success' | 'warning' | 'danger';
}

export function StatCard({
  label,
  value,
  subValue,
  trend,
  trendValue,
  variant = 'default',
}: StatCardProps) {
  const variants = {
    default: 'bg-white border-gray-200',
    primary: 'bg-primary-50 border-primary-200',
    success: 'bg-success-50 border-green-200',
    warning: 'bg-warning-50 border-yellow-200',
    danger: 'bg-danger-50 border-red-200',
  };

  const valueColors = {
    default: 'text-gray-900',
    primary: 'text-primary-700',
    success: 'text-green-700',
    warning: 'text-yellow-700',
    danger: 'text-red-700',
  };

  return (
    <div
      className={cn(
        'rounded-xl border p-5 transition-all duration-200 hover:shadow-md',
        variants[variant]
      )}
    >
      <p className="text-sm font-medium text-gray-600">{label}</p>
      <p className={cn('mt-2 text-2xl font-bold tracking-tight', valueColors[variant])}>
        {value}
      </p>
      {(subValue || trendValue) && (
        <div className="mt-2 flex items-center gap-2">
          {trendValue && (
            <span
              className={cn(
                'inline-flex items-center text-sm font-medium',
                trend === 'up' && 'text-green-600',
                trend === 'down' && 'text-red-600',
                trend === 'neutral' && 'text-gray-600'
              )}
            >
              {trend === 'up' && '↑'}
              {trend === 'down' && '↓'}
              {trendValue}
            </span>
          )}
          {subValue && (
            <span className="text-sm text-gray-500">{subValue}</span>
          )}
        </div>
      )}
    </div>
  );
}
