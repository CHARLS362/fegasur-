import React from 'react';
import { Award, ShieldCheck } from 'lucide-react';

interface EscarapelaBadgeProps {
  size?: 'sm' | 'md' | 'lg';
  showText?: boolean;
}

export const EscarapelaBadge: React.FC<EscarapelaBadgeProps> = ({ 
  size = 'md',
  showText = true 
}) => {
  const dimensions = {
    sm: 'w-8 h-8',
    md: 'w-11 h-11',
    lg: 'w-14 h-14'
  }[size];

  const iconSizes = {
    sm: 14,
    md: 18,
    lg: 24
  }[size];

  return (
    <div className="flex items-center gap-2 select-none">
      <div className={`relative ${dimensions} rounded-full bg-gradient-to-br from-red-600 via-rose-500 to-red-700 p-0.5 shadow-md flex items-center justify-center border border-amber-300/60`}>
        {/* Outer rosette ruffles simulation */}
        <div className="absolute inset-0.5 rounded-full border border-dashed border-white/50" />
        
        {/* Inner white circle */}
        <div className="w-full h-full rounded-full bg-gradient-to-tr from-white via-slate-100 to-white flex items-center justify-center shadow-inner">
          {/* Center livestock emblem / Award icon */}
          <div className="w-3/4 h-3/4 rounded-full bg-gradient-to-br from-red-700 to-red-900 flex items-center justify-center text-amber-300">
            <Award size={iconSizes} strokeWidth={2.5} />
          </div>
        </div>

        {/* Ribbons hanging below */}
        <div className="absolute -bottom-2 -left-0.5 w-2 h-3.5 bg-red-600 -rotate-12 rounded-b-sm border-r border-white/40 shadow-sm" />
        <div className="absolute -bottom-2 -right-0.5 w-2 h-3.5 bg-red-600 rotate-12 rounded-b-sm border-l border-white/40 shadow-sm" />
      </div>

      {showText && (
        <div className="flex flex-col">
          <span className="text-[10px] uppercase font-bold tracking-wider text-amber-400 leading-tight">
            Seleccionado
          </span>
          <span className="text-[9px] font-medium text-slate-300 leading-none">
            A los Mejores
          </span>
        </div>
      )}
    </div>
  );
};
