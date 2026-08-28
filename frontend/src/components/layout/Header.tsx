import React, { useState, useEffect } from 'react';
import { useFegasur } from '../../context/FegasurContext';
import { EscarapelaBadge } from '../common/EscarapelaBadge';
import { AguayoTrim } from '../common/AguayoTrim';
import { UserRole } from '../../types';
import { 
  Building2, 
  Clock, 
  User, 
  Users,
  ShieldCheck,
  ChevronDown,
  ShoppingBag,
  DoorOpen,
  SlidersHorizontal
} from 'lucide-react';

export const Header: React.FC = () => {
  const { 
    activeShift, 
    currentInside, 
    totalCapacity, 
    currentUserRole, 
    setCurrentUserRole,
    currentRoleConfig
  } = useFegasur();
  
  const [time, setTime] = useState<string>('');
  const [isRoleMenuOpen, setIsRoleMenuOpen] = useState(false);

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

  const rolesList: { role: UserRole; title: string; desc: string; icon: React.ReactNode }[] = [
    {
      role: 'ADMIN',
      title: 'Administrador General',
      desc: 'Talonarios, Finanzas, Reportes y Auditoría',
      icon: <SlidersHorizontal size={14} className="text-amber-400" />
    },
    {
      role: 'CASHIER',
      title: 'Vendedor de Tickets',
      desc: 'Boletería POS y Activación de Boletos',
      icon: <ShoppingBag size={14} className="text-emerald-400" />
    },
    {
      role: 'GATE_CONTROLLER',
      title: 'Control de Puertas',
      desc: 'Escáner de Ingreso y Aforo Ferial',
      icon: <DoorOpen size={14} className="text-blue-400" />
    }
  ];

  return (
    <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-stone-200/90 shadow-2xs">
      {/* Top Aguayo Andean Ribbon */}
      <AguayoTrim height="h-1.5" variant="vibrant" />

      {/* Main Top Header Bar */}
      <div className="max-w-[1680px] mx-auto px-3 sm:px-5 lg:px-7 py-2 flex items-center justify-between gap-4">
        
        {/* Left: Brand Identity */}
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
                LVII Edición Nacional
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
            <span className="text-slate-600 font-medium text-xs">Asistentes en feria:</span>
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

        {/* Right: Role Switcher & Operator Pill */}
        <div className="flex items-center gap-3 text-xs relative">
          
          {/* Interactive Role Switcher Dropdown */}
          <div className="relative">
            <button
              onClick={() => setIsRoleMenuOpen(!isRoleMenuOpen)}
              className="flex items-center gap-2 pl-2.5 pr-3 py-1.5 rounded-xl bg-stone-50 hover:bg-stone-100 border border-stone-300 text-slate-800 transition shadow-2xs"
            >
              <div className={`w-6 h-6 rounded-lg flex items-center justify-center font-bold text-xs text-white ${
                currentUserRole === 'ADMIN' ? 'bg-amber-600' : currentUserRole === 'CASHIER' ? 'bg-emerald-700' : 'bg-blue-700'
              }`}>
                <User size={13} />
              </div>
              
              <div className="text-left">
                <span className="block text-[11px] font-bold text-slate-900 leading-tight">
                  {currentRoleConfig.name}
                </span>
                <span className="block text-[9px] text-emerald-800 font-semibold leading-none">
                  Perfil: {currentRoleConfig.badgeLabel}
                </span>
              </div>

              <ChevronDown size={14} className="text-slate-400 ml-0.5" />
            </button>

            {/* Role Switcher Menu */}
            {isRoleMenuOpen && (
              <div className="absolute right-0 top-full mt-1.5 w-64 bg-white border border-stone-300 rounded-2xl p-2 shadow-2xl z-50 animate-fadeIn">
                <div className="px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider text-slate-500 border-b border-stone-100 mb-1">
                  Cambiar Rol de Usuario
                </div>

                {rolesList.map(r => (
                  <button
                    key={r.role}
                    onClick={() => {
                      setCurrentUserRole(r.role);
                      setIsRoleMenuOpen(false);
                    }}
                    className={`w-full p-2 rounded-xl text-left transition flex items-center gap-2.5 ${
                      currentUserRole === r.role
                        ? 'bg-emerald-50 border border-emerald-300 text-emerald-950 font-bold'
                        : 'hover:bg-stone-100 text-slate-700'
                    }`}
                  >
                    <div className="p-1.5 rounded-lg bg-stone-900 text-white shrink-0">
                      {r.icon}
                    </div>
                    <div>
                      <div className="text-xs font-bold text-slate-900">{r.title}</div>
                      <div className="text-[10px] text-slate-500 leading-tight">{r.desc}</div>
                    </div>
                  </button>
                ))}
              </div>
            )}
          </div>

          <div className="hidden lg:block">
            <EscarapelaBadge size="sm" showText={false} />
          </div>

        </div>

      </div>
    </header>
  );
};
