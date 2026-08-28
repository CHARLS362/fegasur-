import React from 'react';
import { useFegasur } from '../../context/FegasurContext';
import { SystemModule } from '../../types';
import { 
  Printer, 
  ShoppingBag, 
  DoorOpen, 
  BarChart3, 
  ChevronDown,
  Sparkles
} from 'lucide-react';

export const Navigation: React.FC = () => {
  const { activeModule, setActiveModule, ticketsByStatus, totalRevenue } = useFegasur();

  const navItems: { 
    id: SystemModule; 
    title: string; 
    icon: React.ReactNode; 
    badgeText?: string;
    hasDropdown?: boolean;
  }[] = [
    {
      id: 'POS',
      title: 'Venta de Entradas',
      icon: <ShoppingBag size={15} />,
      badgeText: `${ticketsByStatus.activados} vendidas`
    },
    {
      id: 'ACCESS',
      title: 'Control de Puertas',
      icon: <DoorOpen size={15} />,
      badgeText: `${ticketsByStatus.ingresados} adentro`
    },
    {
      id: 'DESIGNER',
      title: 'Talonarios e Impresión',
      icon: <Printer size={15} />,
      badgeText: `${ticketsByStatus.preEmitidos} disp.`
    },
    {
      id: 'LEDGER',
      title: 'Caja y Reportes',
      icon: <BarChart3 size={15} />,
      badgeText: `S/. ${totalRevenue.toLocaleString()}`
    }
  ];

  return (
    <div className="w-full flex justify-center py-2.5 px-4 sticky top-[57px] z-30 pointer-events-none">
      {/* Floating Pill Capsule Bar */}
      <nav className="pointer-events-auto bg-gradient-to-r from-fegasur-emerald-950 via-slate-900 to-fegasur-emerald-950 text-white p-1.5 rounded-full shadow-xl border border-amber-400/30 backdrop-blur-lg flex items-center gap-1 sm:gap-2 overflow-x-auto no-scrollbar max-w-fit transition-all duration-300 ring-1 ring-black/20">
        
        {navItems.map(item => {
          const isActive = activeModule === item.id;
          
          return (
            <button
              key={item.id}
              onClick={() => setActiveModule(item.id)}
              className={`relative px-4 py-2 rounded-full text-xs font-semibold flex items-center gap-2 transition-all duration-200 whitespace-nowrap select-none ${
                isActive
                  ? 'bg-emerald-600 text-white font-bold shadow-md shadow-emerald-950/50 ring-2 ring-emerald-400/40 scale-105'
                  : 'text-slate-200 hover:text-white hover:bg-white/10'
              }`}
            >
              {/* Icon */}
              <span className={`transition-transform duration-200 ${isActive ? 'scale-110 text-amber-300' : 'text-emerald-400'}`}>
                {item.icon}
              </span>

              {/* Title */}
              <span className="tracking-tight text-xs">
                {item.title}
              </span>

              {/* Dynamic Badge */}
              {item.badgeText && (
                <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold tracking-tight ${
                  isActive 
                    ? 'bg-emerald-950/80 text-emerald-200 border border-emerald-400/30' 
                    : 'bg-white/10 text-slate-300 border border-white/10'
                }`}>
                  {item.badgeText}
                </span>
              )}
            </button>
          );
        })}

      </nav>
    </div>
  );
};
