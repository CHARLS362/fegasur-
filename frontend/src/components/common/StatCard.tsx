import React from 'react';

interface StatCardProps {
  title: string;
  value: string | number;
  subtitle?: string;
  icon: React.ReactNode;
  trend?: {
    value: string;
    isPositive?: boolean;
  };
  variant?: 'default' | 'emerald' | 'gold' | 'purple' | 'crimson';
}

export const StatCard: React.FC<StatCardProps> = ({
  title,
  value,
  subtitle,
  icon,
  trend,
  variant = 'default'
}) => {
  const borderVariants = {
    default: 'border-stone-200 bg-white hover:border-stone-300',
    emerald: 'border-emerald-200 bg-gradient-to-br from-emerald-50/60 via-white to-white hover:border-emerald-300',
    gold: 'border-amber-200 bg-gradient-to-br from-amber-50/60 via-white to-white hover:border-amber-300',
    purple: 'border-purple-200 bg-gradient-to-br from-purple-50/60 via-white to-white hover:border-purple-300',
    crimson: 'border-rose-200 bg-gradient-to-br from-rose-50/60 via-white to-white hover:border-rose-300',
  }[variant];

  return (
    <div className={`p-4 rounded-xl border ${borderVariants} transition-all duration-200 shadow-sm flex flex-col justify-between`}>
      <div className="flex items-start justify-between">
        <div>
          <span className="text-xs uppercase font-bold tracking-wider text-slate-500">
            {title}
          </span>
          <div className="mt-1 text-2xl font-bold font-display tracking-tight text-slate-900">
            {value}
          </div>
        </div>
        <div className="p-2.5 rounded-lg bg-stone-100 border border-stone-200 text-slate-700">
          {icon}
        </div>
      </div>

      {(subtitle || trend) && (
        <div className="mt-3 pt-2.5 border-t border-stone-100 flex items-center justify-between text-xs text-slate-500">
          {subtitle && <span>{subtitle}</span>}
          {trend && (
            <span className={`font-semibold ${trend.isPositive ? 'text-emerald-600' : 'text-rose-600'}`}>
              {trend.value}
            </span>
          )}
        </div>
      )}
    </div>
  );
};
