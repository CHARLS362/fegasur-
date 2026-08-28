import React, { useState, useEffect } from 'react';
import { useFegasur } from '../../context/FegasurContext';
import { AguayoTrim } from '../common/AguayoTrim';
import { UserRole } from '../../types';
import { 
  Building2, 
  Clock, 
  User, 
  Users,
  ChevronDown,
  ShoppingBag,
  DoorOpen,
  SlidersHorizontal
} from 'lucide-react';

export const Header: React.FC = () => {
  const { 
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
      setTime(now.toLocaleTimeString('es-PE', { hour: '2-digit', minute: '2-digit' }));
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
      desc: 'Talonarios, Precios, Reportes y Analítica',
      icon: <SlidersHorizontal size={14} className="text-stone-700" />
    },
    {
      role: 'CASHIER',
      title: 'Vendedor de Tickets',
      desc: 'Boletería POS y Activación en Efectivo',
      icon: <ShoppingBag size={14} className="text-emerald-700" />
    },
    {
      role: 'GATE_CONTROLLER',
      title: 'Control de Puertas',
      desc: 'Escáner de Ingreso y Aforo',
      icon: <DoorOpen size={14} className="text-blue-700" />
    }
  ];

  return (
    <header className="bg-white border-b border-stone-200">
      {/* Top Aguayo Ribbon */}
      <AguayoTrim height="h-1" variant="vibrant" />

      {/* Main Bar */}
      <div className="max-w-[1680px] mx-auto px-4 sm:px-6 lg:px-8 py-3 flex items-center justify-between gap-4">
        
        {/* Left: Brand Identity */}
        <div className="flex items-center gap-3.5">
          <div className="w-8 h-8 rounded-lg bg-emerald-950 flex items-center justify-center text-amber-300 font-black text-xs border border-emerald-800">
            FG
          </div>

          <div>
            <div className="flex items-center gap-2">
              <span className="text-base font-bold font-display tracking-tight text-slate-900 leading-none">
                FEGASUR <span className="text-emerald-800">2026</span>
              </span>
              <span className="text-stone-300">|</span>
              <span className="text-xs text-stone-600 font-medium">
                LVII Feria Nacional Ganadera • Juliaca
              </span>
            </div>
          </div>
        </div>

        {/* Center: Live Attendance & Clock */}
        <div className="hidden md:flex items-center gap-4 text-xs">
          <div className="flex items-center gap-2 text-stone-600 font-medium">
            <Users size={14} className="text-emerald-800" />
            <span>Aforo: <strong className="text-slate-900">{currentInside}</strong> / {totalCapacity} ({aforoPct}%)</span>
          </div>

          <span className="text-stone-300">•</span>

          <div className="flex items-center gap-1.5 text-stone-600 font-medium">
            <Clock size={13} className="text-stone-400" />
            <span className="text-slate-900 font-semibold">{time || '08:00 AM'}</span>
          </div>
        </div>

        {/* Right: Clean Role Selector */}
        <div className="flex items-center gap-3 text-xs relative">
          <div className="relative">
            <button
              onClick={() => setIsRoleMenuOpen(!isRoleMenuOpen)}
              className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-stone-50 hover:bg-stone-100 border border-stone-200 text-stone-800 transition font-medium"
            >
              <User size={13} className="text-stone-500" />
              <span>Rol: <strong className="text-slate-900 font-bold">{currentRoleConfig.name}</strong></span>
              <ChevronDown size={13} className="text-stone-400" />
            </button>

            {/* Dropdown */}
            {isRoleMenuOpen && (
              <div className="absolute right-0 top-full mt-1 w-56 bg-white border border-stone-200 rounded-xl p-1.5 shadow-lg z-50 animate-fadeIn">
                <div className="px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider text-stone-400 border-b border-stone-100 mb-1">
                  Cambiar Perfil
                </div>

                {rolesList.map(r => (
                  <button
                    key={r.role}
                    onClick={() => {
                      setCurrentUserRole(r.role);
                      setIsRoleMenuOpen(false);
                    }}
                    className={`w-full p-2 rounded-lg text-left transition flex items-center gap-2 ${
                      currentUserRole === r.role
                        ? 'bg-emerald-50 text-emerald-950 font-bold'
                        : 'hover:bg-stone-50 text-stone-700'
                    }`}
                  >
                    {r.icon}
                    <div className="text-xs font-semibold text-slate-900">{r.title}</div>
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>

      </div>
    </header>
  );
};
