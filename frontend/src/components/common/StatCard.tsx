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
  const variantStyles = {
    default: {
      card: 'bg-white/80 border-white/90 shadow-[0_8px_30px_rgb(0,0,0,0.04)] hover:border-slate-300',
      iconBox: 'bg-slate-100/90 border-slate-200/80 text-slate-700',
      accentGlow: 'from-blue-400/10'
    },
    emerald: {
      card: 'bg-gradient-to-br from-emerald-50/80 via-white/85 to-white/90 border-emerald-200/80 shadow-[0_8px_30px_rgba(16,185,129,0.06)] hover:border-emerald-400',
      iconBox: 'bg-emerald-100/90 border-emerald-200 text-emerald-800',
      accentGlow: 'from-emerald-400/15'
    },
    gold: {
      card: 'bg-gradient-to-br from-amber-50/80 via-white/85 to-white/90 border-amber-200/80 shadow-[0_8px_30px_rgba(245,158,11,0.06)] hover:border-amber-400',
      iconBox: 'bg-amber-100/90 border-amber-200 text-amber-800',
      accentGlow: 'from-amber-400/15'
    },
    purple: {
      card: 'bg-gradient-to-br from-purple-50/80 via-white/85 to-white/90 border-purple-200/80 shadow-[0_8px_30px_rgba(168,85,247,0.06)] hover:border-purple-400',
      iconBox: 'bg-purple-100/90 border-purple-200 text-purple-800',
      accentGlow: 'from-purple-400/15'
    },
    crimson: {
      card: 'bg-gradient-to-br from-rose-50/80 via-white/85 to-white/90 border-rose-200/80 shadow-[0_8px_30px_rgba(244,63,94,0.06)] hover:border-rose-400',
      iconBox: 'bg-rose-100/90 border-rose-200 text-rose-800',
      accentGlow: 'from-rose-400/15'
    },
  }[variant];

  return (
    <div className={`p-4 sm:p-5 rounded-3xl border backdrop-blur-xl ${variantStyles.card} transition-all duration-300 hover:shadow-lg hover:-translate-y-1 flex flex-col justify-between relative overflow-hidden group`}>
      {/* Specular Top Reflection */}
      <div className="absolute top-0 left-6 right-6 h-[1px] bg-gradient-to-r from-transparent via-white to-transparent pointer-events-none" />
      
      {/* Glow corner */}
      <div className={`absolute top-0 right-0 w-28 h-28 bg-gradient-to-bl ${variantStyles.accentGlow} to-transparent rounded-bl-full pointer-events-none opacity-70 group-hover:opacity-100 transition-opacity`} />

      <div className="flex items-start justify-between relative z-10">
        <div>
          <span className="text-[11px] uppercase font-bold tracking-wider text-slate-500">
            {title}
          </span>
          <div className="mt-1 text-2xl sm:text-3xl font-black font-display tracking-tight text-slate-900">
            {value}
          </div>
        </div>
        <div className={`p-2.5 rounded-2xl border ${variantStyles.iconBox} shadow-2xs transition-transform duration-300 group-hover:scale-110`}>
          {icon}
        </div>
      </div>

      {(subtitle || trend) && (
        <div className="mt-4 pt-3 border-t border-slate-100/90 flex items-center justify-between text-xs text-slate-500 relative z-10">
          {subtitle && <span className="font-medium text-slate-600 truncate">{subtitle}</span>}
          {trend && (
            <span className={`font-bold font-mono px-2.5 py-0.5 rounded-full text-[11px] shadow-2xs ${
              trend.isPositive ? 'bg-emerald-50 text-emerald-700 border border-emerald-200' : 'bg-rose-50 text-rose-700 border border-rose-200'
            }`}>
              {trend.value}
            </span>
          )}
        </div>
      )}
    </div>
  );
};
