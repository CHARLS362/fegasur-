import React from 'react';
import { useFegasur } from '../../context/FegasurContext';
import { SystemModule } from '../../types';
import { 
  Printer, 
  ShoppingBag, 
  DoorOpen, 
  BarChart3, 
  ShieldCheck,
  UserCheck
} from 'lucide-react';

export const Navigation: React.FC = () => {
  const { 
    activeModule, 
    setActiveModule, 
    ticketsByStatus, 
    totalRevenue,
    currentRoleConfig
  } = useFegasur();

  const allNavItems: { 
    id: SystemModule; 
    title: string; 
    description: string;
    icon: React.ReactNode; 
    badgeText: string;
  }[] = [
    {
      id: 'DESIGNER',
      title: 'Talonarios e Impresión',
      description: 'Diseño y emisión de lotes',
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
      description: 'Ingreso en molinetes y aforo',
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

  // Filter modules based on the active role's permissions
  const authorizedNavItems = allNavItems.filter(item => 
    currentRoleConfig.allowedModules.includes(item.id)
  );

  return (
    <div className="w-full bg-gradient-to-r from-fegasur-emerald-950 via-slate-900 to-fegasur-emerald-950 border-b border-amber-400/30 shadow-md text-white">
      <div className="max-w-[1680px] mx-auto px-3 sm:px-5 lg:px-7">
        <nav className="flex items-center justify-between gap-3 overflow-x-auto no-scrollbar py-2">
          
          {/* Role Pill Label */}
          <div className="flex items-center gap-2">
            <div className="hidden md:flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white/10 border border-white/15 text-xs text-amber-300 font-bold shrink-0">
              <UserCheck size={14} className="text-amber-400" />
              <span>{currentRoleConfig.name}</span>
            </div>

            {/* Dynamic Authorized Tabs Array */}
            <div className="flex items-center gap-1.5 sm:gap-2 flex-nowrap">
              {authorizedNavItems.map(item => {
                const isActive = activeModule === item.id;
                
                return (
                  <button
                    key={item.id}
                    onClick={() => setActiveModule(item.id)}
                    className={`group relative px-4 py-2 rounded-xl text-xs font-semibold flex items-center gap-2.5 transition-all duration-150 select-none whitespace-nowrap border ${
                      isActive
                        ? 'bg-emerald-600 border-emerald-400/60 text-white font-bold shadow-sm shadow-emerald-950/60 ring-2 ring-emerald-400/30'
                        : 'bg-white/5 border-white/10 text-slate-200 hover:text-white hover:bg-white/10 hover:border-white/20'
                    }`}
                  >
                    {/* Icon */}
                    <span className={`p-1 rounded-lg transition-transform ${
                      isActive ? 'bg-emerald-900/60 text-amber-300' : 'bg-white/5 text-emerald-400 group-hover:text-amber-300'
                    }`}>
                      {item.icon}
                    </span>

                    {/* Title & Short Description */}
                    <div className="flex flex-col text-left">
                      <span className="text-xs tracking-tight font-display leading-tight">
                        {item.title}
                      </span>
                      <span className={`text-[10px] leading-none mt-0.5 ${
                        isActive ? 'text-emerald-100 font-medium' : 'text-slate-400'
                      }`}>
                        {item.description}
                      </span>
                    </div>

                    {/* Metric Pill Badge */}
                    <span className={`px-2 py-0.5 rounded-md text-[10px] font-bold tracking-tight ml-1 ${
                      isActive 
                        ? 'bg-emerald-950/90 text-emerald-200 border border-emerald-400/40' 
                        : 'bg-black/30 text-slate-300 border border-white/10'
                    }`}>
                      {item.badgeText}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Right Role Tagline */}
          <div className="hidden xl:flex items-center gap-2 pl-4 border-l border-white/10 text-xs text-slate-300 font-medium shrink-0">
            <ShieldCheck size={16} className="text-emerald-400" />
            <span>{currentRoleConfig.tagline}</span>
          </div>

        </nav>
      </div>
    </div>
  );
};
