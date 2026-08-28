import React from 'react';
import { useFegasur } from '../../context/FegasurContext';
import { SystemModule } from '../../types';
import { 
  Printer, 
  ShoppingBag, 
  DoorOpen, 
  BarChart3
} from 'lucide-react';

export const Navigation: React.FC = () => {
  const { 
    activeModule, 
    setActiveModule, 
    currentRoleConfig
  } = useFegasur();

  const allNavItems: { 
    id: SystemModule; 
    title: string; 
    icon: React.ReactNode; 
  }[] = [
    {
      id: 'POS',
      title: 'Venta en Taquilla',
      icon: <ShoppingBag size={15} />
    },
    {
      id: 'ACCESS',
      title: 'Control de Puertas',
      icon: <DoorOpen size={15} />
    },
    {
      id: 'DESIGNER',
      title: 'Talonarios e Impresión',
      icon: <Printer size={15} />
    },
    {
      id: 'LEDGER',
      title: 'Reportes y Finanzas',
      icon: <BarChart3 size={15} />
    }
  ];

  // Filter modules based on the active role
  const authorizedNavItems = allNavItems.filter(item => 
    currentRoleConfig.allowedModules.includes(item.id)
  );

  return (
    <div className="w-full bg-white border-b border-stone-200">
      <div className="max-w-[1680px] mx-auto px-4 sm:px-6 lg:px-8">
        <nav className="flex items-center justify-between">
          
          {/* Classic Minimalist Tabs */}
          <div className="flex items-center gap-1 sm:gap-2">
            {authorizedNavItems.map(item => {
              const isActive = activeModule === item.id;
              
              return (
                <button
                  key={item.id}
                  onClick={() => setActiveModule(item.id)}
                  className={`relative py-3.5 px-4 text-xs font-semibold flex items-center gap-2 transition-colors select-none ${
                    isActive
                      ? 'text-emerald-950 font-bold'
                      : 'text-stone-600 hover:text-stone-900 hover:bg-stone-50'
                  }`}
                >
                  <span className={`transition-colors ${isActive ? 'text-emerald-800' : 'text-stone-400'}`}>
                    {item.icon}
                  </span>

                  <span className="tracking-tight text-xs">
                    {item.title}
                  </span>

                  {/* Classic Minimalist Underline */}
                  {isActive && (
                    <span className="absolute bottom-0 left-2 right-2 h-0.5 bg-emerald-800 rounded-t-sm" />
                  )}
                </button>
              );
            })}
          </div>

          {/* Clean Subtle Status */}
          <div className="hidden md:flex items-center gap-2 text-xs text-stone-600 font-medium">
            <span className="w-2 h-2 rounded-full bg-emerald-600 animate-pulse" />
            <span>Sistema en Línea</span>
          </div>

        </nav>
      </div>
    </div>
  );
};
