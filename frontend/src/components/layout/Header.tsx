import React, { useState, useEffect } from 'react';
import { useFegasur } from '../../context/FegasurContext';
import { EscarapelaBadge } from '../common/EscarapelaBadge';
import { AguayoTrim } from '../common/AguayoTrim';
import { 
  Building2, 
  Calendar, 
  MapPin, 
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
    <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-stone-200/80 shadow-xs">
      {/* Top Aguayo Andean Strip */}
      <AguayoTrim height="h-2" variant="vibrant" />

      {/* Main Top Header Bar */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-3 flex items-center justify-between gap-4">
        
        {/* Left: Brand Identity & Organization */}
        <div className="flex items-center gap-3.5">
          {/* Official Regional Seal */}
          <div className="w-11 h-11 rounded-2xl bg-gradient-to-br from-fegasur-emerald-900 to-fegasur-emerald-950 p-1.5 flex flex-col items-center justify-center text-white border border-amber-400/50 shadow-xs shrink-0">
            <span className="text-[7px] font-black uppercase text-amber-300 tracking-widest leading-none">GOB REG</span>
            <span className="text-[10px] font-black text-white leading-tight">PUNO</span>
            <Building2 size={11} className="text-emerald-300 mt-0.5" />
          </div>

          <div>
            <div className="flex items-center gap-2">
              <span className="text-xl font-black font-display tracking-tight text-fegasur-emerald-950 leading-none">
                FEGASUR <span className="text-amber-600">2026</span>
              </span>
              <span className="px-2.5 py-0.5 rounded-full bg-emerald-50 text-emerald-900 border border-emerald-300 text-[11px] font-bold">
                Feria Nacional Ganadera
              </span>
            </div>
            
            <div className="flex items-center gap-2 text-xs text-slate-500 mt-0.5">
              <span className="font-semibold text-slate-700">Campo Ferial de Juliaca</span>
              <span className="text-stone-300">•</span>
              <span className="font-medium text-slate-600">04 al 13 de Setiembre</span>
            </div>
          </div>
        </div>

        {/* Center: Live People Inside Counter */}
        <div className="hidden md:flex items-center gap-4 text-xs">
          <div className="flex items-center gap-2 px-3.5 py-1.5 rounded-xl bg-stone-50 border border-stone-200 shadow-2xs">
            <Users size={15} className="text-emerald-700" />
            <span className="text-slate-600 font-medium">Asistentes en la feria:</span>
            <span className="font-bold text-slate-900 text-sm">{currentInside}</span>
            <span className="text-[11px] px-2 py-0.5 rounded-md font-bold bg-emerald-100 text-emerald-900">
              {aforoPct}% de capacidad
            </span>
          </div>

          <div className="flex items-center gap-2 px-3 py-1.5 rounded-xl bg-stone-50 border border-stone-200 text-slate-700 font-medium">
            <Clock size={14} className="text-amber-600" />
            <span className="text-slate-900 font-bold">{time || '08:00 AM'}</span>
          </div>
        </div>

        {/* Right: Operator Session & Escarapela */}
        <div className="flex items-center gap-3 text-xs">
          
          {/* Operator Profile Pill */}
          <div className="flex items-center gap-2.5 pl-3 pr-3.5 py-1.5 rounded-2xl bg-stone-50 hover:bg-stone-100 border border-stone-200 transition cursor-pointer shadow-2xs">
            <div className="w-8 h-8 rounded-xl bg-emerald-700 text-white flex items-center justify-center font-bold text-xs shadow-xs">
              <User size={15} />
            </div>
            <div className="text-left hidden sm:block">
              <span className="block text-xs font-bold text-slate-900 leading-tight">
                {activeShift.cashierName}
              </span>
              <span className="block text-[11px] text-emerald-800 font-semibold">
                Turno Abierto en Taquilla
              </span>
            </div>
          </div>

          {/* Escarapela Badge */}
          <div className="hidden lg:block">
            <EscarapelaBadge size="sm" showText={false} />
          </div>

        </div>

      </div>
    </header>
  );
};
