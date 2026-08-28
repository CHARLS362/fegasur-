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
      description: 'Diseñar y emitir boletos',
      icon: <Printer size={16} />,
      badgeText: `${ticketsByStatus.preEmitidos} disp.`
    },
    {
      id: 'POS',
      title: 'Venta de Entradas',
      description: 'Cobro y escáner de barras',
      icon: <ShoppingBag size={16} />,
      badgeText: `${ticketsByStatus.activados} vendidas`
    },
    {
      id: 'ACCESS',
      title: 'Control de Puertas',
      description: 'Validar ingreso en molinetes',
      icon: <DoorOpen size={16} />,
      badgeText: `${ticketsByStatus.ingresados} adentro`
    },
    {
      id: 'LEDGER',
      title: 'Caja y Reportes',
      description: 'Recaudación y finanzas',
      icon: <BarChart3 size={16} />,
      badgeText: `S/. ${totalRevenue.toLocaleString()}`
    }
  ];

  return (
    <div className="bg-white border-b border-stone-200/90 shadow-2xs">
      <div className="max-w-[1680px] mx-auto px-3 sm:px-5 lg:px-7">
        <nav className="flex items-center justify-between gap-3 overflow-x-auto no-scrollbar py-1.5">
          
          {/* Nav Items Grid */}
          <div className="flex items-center gap-2 flex-wrap sm:flex-nowrap">
            {navItems.map(item => {
              const isActive = activeModule === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => setActiveModule(item.id)}
                  className={`group relative px-3.5 py-2 rounded-xl transition-all duration-150 text-left flex items-center gap-2.5 border ${
                    isActive
                      ? 'bg-emerald-50/90 border-emerald-500/80 text-emerald-950 shadow-xs'
                      : 'bg-stone-50/60 border-stone-200/70 text-slate-700 hover:bg-stone-100 hover:border-stone-300'
                  }`}
                >
                  {/* Icon */}
                  <div className={`p-1.5 rounded-lg transition-all ${
                    isActive 
                      ? 'bg-emerald-700 text-white shadow-2xs' 
                      : 'bg-stone-200/80 text-slate-700 group-hover:bg-stone-300'
                  }`}>
                    {item.icon}
                  </div>

                  {/* Title & Description */}
                  <div className="flex flex-col">
                    <div className="flex items-center gap-2">
                      <span className={`text-xs font-bold font-display tracking-tight leading-none ${
                        isActive ? 'text-emerald-950 font-black' : 'text-slate-800'
                      }`}>
                        {item.title}
                      </span>
                      
                      <span className={`px-1.5 py-0.2 rounded text-[10px] font-semibold ${
                        isActive 
                          ? 'bg-emerald-200/90 text-emerald-950 font-bold' 
                          : 'bg-white text-slate-600 border border-stone-200'
                      }`}>
                        {item.badgeText}
                      </span>
                    </div>

                    <span className="text-[10px] text-slate-500 font-medium leading-tight mt-0.5">
                      {item.description}
                    </span>
                  </div>

                  {/* Bottom line */}
                  {isActive && (
                    <div className="absolute -bottom-1.5 left-3 right-3 h-0.5 bg-emerald-700 rounded-full" />
                  )}
                </button>
              );
            })}
          </div>

          {/* Right Indicator */}
          <div className="hidden xl:flex items-center gap-1.5 pl-3 text-[11px] text-slate-500 font-medium shrink-0">
            <ShieldCheck size={14} className="text-emerald-700" />
            <span>Sistema Centralizado FEGASUR</span>
          </div>

        </nav>
      </div>
    </div>
  );
};
