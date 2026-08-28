import React, { useState, useEffect } from 'react';
import { useFegasur } from '../../context/FegasurContext';
import { EscarapelaBadge } from '../common/EscarapelaBadge';
import { AguayoTrim } from '../common/AguayoTrim';
import { 
  Building2, 
  Clock, 
  User, 
  Users,
  ShieldCheck
} from 'lucide-react';

export const Header: React.FC = () => {
  const { activeShift, currentInside, totalCapacity } = useFegasur();
  const [time, setTime] = useState<string>('');

  useEffect(() => {
    const update = () => {
      const now = new Date();
      setTime(now.toLocaleTimeString('es-PE', { hour: '2-digit', minute: '2-digit', second: '2-digit' }));
    };
    update();
    const interval = setInterval(update, 1000);
    return () => clearInterval(interval);
  }, []);

  const aforoPct = Math.round((currentInside / totalCapacity) * 100);

  return (
    <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-stone-200/90 shadow-2xs">
      {/* Top Aguayo Andean Ribbon */}
      <AguayoTrim height="h-1.5" variant="vibrant" />

      {/* Main Top Header Bar (Sleek Compact) */}
      <div className="max-w-[1680px] mx-auto px-3 sm:px-5 lg:px-7 py-2 flex items-center justify-between gap-4">
        
        {/* Left: Brand Identity & Organization */}
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-fegasur-emerald-900 to-fegasur-emerald-950 p-1 flex flex-col items-center justify-center text-white border border-amber-400/50 shadow-2xs shrink-0">
            <span className="text-[6px] font-black uppercase text-amber-300 tracking-widest leading-none">GOB REG</span>
            <span className="text-[9px] font-black text-white leading-tight">PUNO</span>
          </div>

          <div>
            <div className="flex items-center gap-2">
              <span className="text-lg font-black font-display tracking-tight text-fegasur-emerald-950 leading-none">
                FEGASUR <span className="text-amber-600">2026</span>
              </span>
              <span className="px-2 py-0.2 rounded-full bg-emerald-50 text-emerald-900 border border-emerald-300 text-[10px] font-bold">
                LVII Feria Nacional Ganadera
              </span>
            </div>
            
            <div className="flex items-center gap-2 text-[11px] text-slate-500">
              <span className="font-semibold text-slate-700">Campo Ferial Juliaca</span>
              <span className="text-stone-300">•</span>
              <span className="font-medium text-slate-600">04 al 13 Setiembre</span>
            </div>
          </div>
        </div>

        {/* Center: Live People Inside Counter */}
        <div className="hidden md:flex items-center gap-3 text-xs">
          <div className="flex items-center gap-2 px-3 py-1 rounded-xl bg-stone-50 border border-stone-200 shadow-2xs">
            <Users size={14} className="text-emerald-700" />
            <span className="text-slate-600 font-medium text-xs">Asistentes en la feria:</span>
            <span className="font-bold text-slate-900 text-xs">{currentInside}</span>
            <span className="text-[10px] px-1.5 py-0.2 rounded font-bold bg-emerald-100 text-emerald-900">
              {aforoPct}% aforo
            </span>
          </div>

          <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-xl bg-stone-50 border border-stone-200 text-slate-700 text-xs font-medium">
            <Clock size={13} className="text-amber-600" />
            <span className="text-slate-900 font-bold">{time || '08:00 AM'}</span>
          </div>
        </div>

        {/* Right: Operator Session & Escarapela */}
        <div className="flex items-center gap-3 text-xs">
          <div className="flex items-center gap-2 pl-2.5 pr-3 py-1 rounded-xl bg-stone-50 hover:bg-stone-100 border border-stone-200 transition shadow-2xs">
            <div className="w-6 h-6 rounded-lg bg-emerald-700 text-white flex items-center justify-center font-bold text-xs">
              <User size={13} />
            </div>
            <div className="text-left hidden sm:block">
              <span className="block text-[11px] font-bold text-slate-900 leading-tight">
                {activeShift.cashierName}
              </span>
              <span className="block text-[9px] text-emerald-800 font-semibold leading-none">
                Taquilla Activa
              </span>
            </div>
          </div>

          <div className="hidden lg:block">
            <EscarapelaBadge size="sm" showText={false} />
          </div>
        </div>

      </div>
    </header>
  );
};
