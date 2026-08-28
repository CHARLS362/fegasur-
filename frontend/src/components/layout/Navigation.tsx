import React from 'react';
import { useFegasur } from '../../context/FegasurContext';
import { SystemModule } from '../../types';
import { 
  Printer, 
  ShoppingBag, 
  DoorOpen, 
  BarChart3, 
  ShieldCheck 
} from 'lucide-react';

export const Navigation: React.FC = () => {
  const { activeModule, setActiveModule, ticketsByStatus, totalRevenue } = useFegasur();

  const navItems: { 
    id: SystemModule; 
    title: string; 
    description: string;
    icon: React.ReactNode; 
    badgeText: string;
  }[] = [
    {
      id: 'DESIGNER',
      title: 'Talonarios e Impresión',
      description: 'Diseñar y crear boletos físicos',
      icon: <Printer size={18} />,
      badgeText: `${ticketsByStatus.preEmitidos} disponibles`
    },
    {
      id: 'POS',
      title: 'Venta de Entradas',
      description: 'Cobrar y activar con código de barras',
      icon: <ShoppingBag size={18} />,
      badgeText: `${ticketsByStatus.activados} vendidas`
    },
    {
      id: 'ACCESS',
      title: 'Control de Puertas',
      description: 'Escanear entradas para el ingreso',
      icon: <DoorOpen size={18} />,
      badgeText: `${ticketsByStatus.ingresados} adentro`
    },
    {
      id: 'LEDGER',
      title: 'Caja y Reportes',
      description: 'Dinero recaudado y movimientos',
      icon: <BarChart3 size={18} />,
      badgeText: `S/. ${totalRevenue.toLocaleString()}`
    }
  ];

  return (
    <div className="bg-white border-b border-stone-200/90 shadow-xs">
      <div className="max-w-7xl mx-auto px-4 sm:px-6">
        <nav className="flex items-center justify-between gap-4 overflow-x-auto no-scrollbar py-2">
          
          {/* Nav items */}
          <div className="flex items-center gap-2">
            {navItems.map(item => {
              const isActive = activeModule === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => setActiveModule(item.id)}
                  className={`group relative px-4 py-3 rounded-2xl transition-all duration-200 text-left flex items-center gap-3.5 border ${
                    isActive
                      ? 'bg-emerald-50/90 border-emerald-500/80 text-emerald-950 shadow-xs'
                      : 'bg-transparent border-transparent text-slate-600 hover:bg-stone-50 hover:text-slate-900'
                  }`}
                >
                  {/* Icon */}
                  <div className={`p-2.5 rounded-xl transition-all ${
                    isActive 
                      ? 'bg-emerald-700 text-white shadow-xs scale-105' 
                      : 'bg-stone-100 text-slate-600 group-hover:text-slate-900 group-hover:bg-stone-200'
                  }`}>
                    {item.icon}
                  </div>

                  {/* Title & Human Description */}
                  <div className="flex flex-col">
                    <div className="flex items-center gap-2">
                      <span className={`text-sm font-bold font-display tracking-tight ${
                        isActive ? 'text-emerald-950 font-black' : 'text-slate-800'
                      }`}>
                        {item.title}
                      </span>
                      
                      {/* Metric Chip */}
                      <span className={`px-2 py-0.5 rounded-md text-[11px] font-semibold ${
                        isActive 
                          ? 'bg-emerald-200/80 text-emerald-950 font-bold' 
                          : 'bg-stone-100 text-slate-600 border border-stone-200'
                      }`}>
                        {item.badgeText}
                      </span>
                    </div>

                    <span className="text-xs text-slate-500 font-medium mt-0.5">
                      {item.description}
                    </span>
                  </div>

                  {/* Active bottom line */}
                  {isActive && (
                    <div className="absolute -bottom-2 left-4 right-4 h-0.5 bg-emerald-700 rounded-full" />
                  )}
                </button>
              );
            })}
          </div>

          {/* Right: Security & Reliability text */}
          <div className="hidden xl:flex items-center gap-2 pl-4 border-l border-stone-200 text-xs text-slate-500 font-medium">
            <ShieldCheck size={16} className="text-emerald-700" />
            <span>Sistema Seguro FEGASUR</span>
          </div>

        </nav>
      </div>
    </div>
  );
};
