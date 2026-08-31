import React from 'react';
import { useFegasur } from '../../context/FegasurContext';
import { SystemModule } from '../../types';
import { 
  Sliders, 
  CreditCard, 
  Scan, 
  FileText,
  Award,
  Activity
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
      id: 'DESIGNER',
      title: 'Administración & Lotes',
      icon: <Sliders size={16} />
    },
    {
      id: 'INVITATIONS',
      title: 'Pases de Invitación / Autoridades (S/. 0.00)',
      icon: <Award size={16} />
    },
    {
      id: 'POS',
      title: 'Venta en Taquilla POS',
      icon: <CreditCard size={16} />
    },
    {
      id: 'ACCESS',
      title: 'Control Puerta Principal & Aforo',
      icon: <Scan size={16} />
    },
    {
      id: 'LEDGER',
      title: 'Libro Mayor & Auditoría',
      icon: <FileText size={16} />
    }
  ];

  // Filter modules based on the active role
  const authorizedNavItems = allNavItems.filter(item => 
    currentRoleConfig.allowedModules.includes(item.id)
  );

  return (
    <div className="w-full bg-white border-b border-slate-200 shadow-2xs">
      <div className="max-w-[1720px] mx-auto px-4 sm:px-6 lg:px-8">
        <nav className="flex items-center justify-between overflow-x-auto no-scrollbar">
          
          {/* Pestañas Tradicionales de Sistema de Información */}
          <div className="flex items-center gap-1">
            {authorizedNavItems.map(item => {
              const isActive = activeModule === item.id;
              
              return (
                <button
                  key={item.id}
                  onClick={() => setActiveModule(item.id)}
                  className={`relative py-3 px-4 text-xs font-semibold flex items-center gap-2 transition-colors whitespace-nowrap select-none border-b-2 ${
                    isActive
                      ? 'border-blue-600 text-blue-700 bg-blue-50/50'
                      : 'border-transparent text-slate-600 hover:text-slate-900 hover:bg-slate-50'
                  }`}
                >
                  <span className={isActive ? 'text-blue-600' : 'text-slate-500'}>
                    {item.icon}
                  </span>

                  <span>{item.title}</span>
                </button>
              );
            })}
          </div>

          {/* Indicador de Conexión del Nodo */}
          <div className="hidden lg:flex items-center gap-2 text-xs text-slate-500 font-medium">
            <span className="w-2 h-2 rounded-full bg-emerald-500" />
            <span>Base de Datos: Sincronizada</span>
          </div>

        </nav>
      </div>
    </div>
  );
};
