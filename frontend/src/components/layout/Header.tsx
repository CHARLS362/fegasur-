import React, { useState } from 'react';
import { useFegasur } from '../../context/FegasurContext';
import { 
  Menu, 
  PanelLeftClose,
  PanelLeftOpen,
  Sun, 
  Moon, 
  Users, 
  ChevronDown, 
  Clock, 
  Volume2, 
  Sparkles,
  BarChart3,
  Sliders,
  CreditCard,
  Scan,
  FileText,
  Award,
  LogOut,
  ShieldCheck,
  User
} from 'lucide-react';
import { sound } from '../../utils/sound';

interface HeaderProps {
  onOpenMobileSidebar: () => void;
  sidebarCollapsed: boolean;
  onToggleSidebar: () => void;
}

export const Header: React.FC<HeaderProps> = ({ 
  onOpenMobileSidebar,
  sidebarCollapsed,
  onToggleSidebar
}) => {
  const { 
    activeModule,
    currentInside, 
    totalCapacity, 
    currentRoleConfig,
    currentUserRole,
    currentUser,
    logout,
    simulatedHour,
    setSimulatedHour,
    isNightShiftActive,
    currentTimeString
  } = useFegasur();
  
  const [isTimeSelectorOpen, setIsTimeSelectorOpen] = useState(false);

  const aforoPct = Math.min(100, Math.round((currentInside / totalCapacity) * 100));

  // Module meta info
  const moduleMeta: Record<string, { title: string; subtitle: string; icon: React.ReactNode }> = {
    DASHBOARD: {
      title: 'Panel de Control Ejecutivo & Estratégico',
      subtitle: 'KPIs en vivo, afluencia horaria, proyección de ingresos y alertas de decisión',
      icon: <BarChart3 size={16} className="text-emerald-600" />
    },
    DESIGNER: {
      title: 'Administración & Generador de Lotes',
      subtitle: 'Configuración de tarifas, emisión masiva e impresión de boletos 3:1',
      icon: <Sliders size={16} className="text-blue-600" />
    },
    INVITATIONS: {
      title: 'Pases de Cortesía & Autoridades',
      subtitle: 'Emisión nominativa oficial sin costo (S/ 0.00) y control de cortesías',
      icon: <Award size={16} className="text-amber-600" />
    },
    POS: {
      title: 'Terminal de Punto de Venta (POS)',
      subtitle: 'Cobro omnicanal en ventanilla, apertura de turnos y activación instantánea',
      icon: <CreditCard size={16} className="text-emerald-600" />
    },
    ACCESS: {
      title: 'Control de Accesos & Aforo en Puertas',
      subtitle: 'Validación óptica < 0.8s, semáforo visual y analítica de flujo',
      icon: <Scan size={16} className="text-purple-600" />
    },
    LEDGER: {
      title: 'Libro Mayor & Auditoría Criptográfica',
      subtitle: 'Trazabilidad inmutable tipo blockchain (HMAC-SHA256) y reportes Excel',
      icon: <FileText size={16} className="text-cyan-600" />
    }
  };

  const currentMeta = moduleMeta[activeModule] || {
    title: 'Sistema Integral FEGASUR 2026',
    subtitle: 'Plataforma ferial de alta seguridad',
    icon: <Sparkles size={16} className="text-amber-600" />
  };

  return (
    <header className="sticky top-0 z-30 bg-white/75 backdrop-blur-2xl border-b border-white/80 text-slate-800 transition-all shadow-[0_4px_20px_-4px_rgba(0,0,0,0.03)]">
      <div className="px-4 sm:px-6 lg:px-8 py-3 flex items-center justify-between gap-4">
        
        {/* Izquierda: Botón Toggle Sidebar (Desktop + Móvil) + Título / Breadcrumb */}
        <div className="flex items-center gap-3 min-w-0">
          
          {/* Botón Móvil */}
          <button
            onClick={onOpenMobileSidebar}
            className="lg:hidden p-2 rounded-2xl bg-white hover:bg-slate-100 text-slate-600 hover:text-slate-900 border border-slate-200 shadow-2xs transition shrink-0"
            title="Abrir menú"
          >
            <Menu size={18} />
          </button>

          {/* Botón Desktop para Contraer/Expandir Sidebar estilo macOS */}
          <button
            onClick={onToggleSidebar}
            className="hidden lg:flex items-center gap-1.5 px-2.5 py-1.5 rounded-2xl bg-white hover:bg-slate-100 text-slate-600 hover:text-slate-900 border border-slate-200 shadow-2xs transition shrink-0 group"
            title={sidebarCollapsed ? 'Expandir barra lateral (Ctrl + B)' : 'Contraer barra lateral (Ctrl + B)'}
          >
            {sidebarCollapsed ? (
              <PanelLeftOpen size={16} className="text-emerald-600 group-hover:scale-110 transition-transform" />
            ) : (
              <PanelLeftClose size={16} className="text-slate-500 group-hover:text-slate-800 transition-colors" />
            )}
            <span className="text-[11px] font-medium text-slate-500 group-hover:text-slate-800">
              {sidebarCollapsed ? 'Expandir' : 'Contraer'}
            </span>
          </button>

          <div className="flex items-center gap-3 min-w-0">
            <div className="hidden sm:flex w-9 h-9 rounded-2xl bg-white border border-slate-200/90 shadow-2xs items-center justify-center shrink-0">
              {currentMeta.icon}
            </div>

            <div className="min-w-0">
              <div className="flex items-center gap-2">
                <h1 className="text-sm sm:text-base font-bold font-display tracking-tight text-slate-900 truncate">
                  {currentMeta.title}
                </h1>
                <span className="hidden md:inline-flex items-center px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-emerald-50 text-emerald-800 border border-emerald-200/80 shadow-2xs">
                  {currentRoleConfig.name}
                </span>
              </div>
              <p className="text-[11px] text-slate-500 truncate hidden sm:block">
                {currentMeta.subtitle}
              </p>
            </div>
          </div>
        </div>

        {/* Derecha: Selector de Horario / Simulación + Aforo + Audio */}
        <div className="flex items-center gap-2 sm:gap-3 shrink-0">
          
          {/* Selector de Horario / Simulación Liquid */}
          <div className="relative">
            <button
              onClick={() => setIsTimeSelectorOpen(!isTimeSelectorOpen)}
              className={`flex items-center gap-2 px-3 py-1.5 rounded-full border text-xs font-semibold transition-all shadow-2xs ${
                isNightShiftActive
                  ? 'bg-purple-50/90 border-purple-200 text-purple-900 hover:bg-purple-100'
                  : 'bg-emerald-50/90 border-emerald-200 text-emerald-900 hover:bg-emerald-100'
              }`}
              title="Clic para cambiar el horario ferial (Regla de corte a las 17:00 hrs)"
            >
              {isNightShiftActive ? (
                <Moon size={14} className="text-purple-600 shrink-0" />
              ) : (
                <Sun size={14} className="text-amber-500 shrink-0" />
              )}

              <span className="hidden md:inline font-medium">
                {isNightShiftActive ? 'Régimen Noche' : 'Régimen Día'}
              </span>

              <span className="bg-white px-2 py-0.5 rounded-full font-mono text-[11px] font-bold text-slate-800 border border-slate-200/80 shadow-2xs">
                {currentTimeString}
              </span>
              <ChevronDown size={12} className="text-slate-400" />
            </button>

            {/* Modal flotante de simulación de horario Liquid */}
            {isTimeSelectorOpen && (
              <div className="absolute right-0 top-full mt-2 w-72 bg-white/95 backdrop-blur-2xl border border-slate-200 rounded-3xl p-4 shadow-2xl z-50 text-slate-800">
                <div className="flex items-center justify-between pb-2.5 border-b border-slate-100 mb-3">
                  <span className="text-xs font-bold text-slate-900 flex items-center gap-1.5">
                    <Clock size={14} className="text-emerald-600" /> Simular Horario Ferial
                  </span>
                  <span className="text-[10px] text-amber-700 font-bold px-2 py-0.5 rounded-full bg-amber-50 border border-amber-200">
                    Corte: 17:00
                  </span>
                </div>

                <div className="grid grid-cols-2 gap-2 mb-3">
                  <button
                    onClick={() => {
                      setSimulatedHour(11);
                      setIsTimeSelectorOpen(false);
                    }}
                    className={`p-2.5 rounded-2xl border text-left text-xs transition ${
                      simulatedHour < 17
                        ? 'bg-emerald-50 border-emerald-400 text-emerald-950 font-bold shadow-2xs'
                        : 'bg-slate-50 border-slate-200 text-slate-600 hover:bg-slate-100'
                    }`}
                  >
                    <div className="flex items-center gap-1.5 text-amber-600 font-bold">
                      <Sun size={13} /> 11:00 AM
                    </div>
                    <div className="text-[10px] text-slate-500 mt-0.5 font-normal">Feria Diurna</div>
                  </button>

                  <button
                    onClick={() => {
                      setSimulatedHour(19);
                      setIsTimeSelectorOpen(false);
                    }}
                    className={`p-2.5 rounded-2xl border text-left text-xs transition ${
                      simulatedHour >= 17
                        ? 'bg-purple-50 border-purple-400 text-purple-950 font-bold shadow-2xs'
                        : 'bg-slate-50 border-slate-200 text-slate-600 hover:bg-slate-100'
                    }`}
                  >
                    <div className="flex items-center gap-1.5 text-purple-600 font-bold">
                      <Moon size={13} /> 19:00 PM
                    </div>
                    <div className="text-[10px] text-slate-500 mt-0.5 font-normal">Concierto Noche</div>
                  </button>
                </div>

                <div className="bg-slate-50 p-3 rounded-2xl border border-slate-200/80">
                  <div className="flex items-center justify-between text-[11px] text-slate-600 mb-1.5 font-medium">
                    <span>Ajuste Deslizante:</span>
                    <span className="text-xs font-mono font-bold text-slate-900">
                      {simulatedHour}:00 hrs
                    </span>
                  </div>
                  <input
                    type="range"
                    min={8}
                    max={23}
                    value={simulatedHour}
                    onChange={(e) => setSimulatedHour(Number(e.target.value))}
                    className="w-full accent-emerald-600 cursor-pointer h-1.5 bg-slate-200 rounded-lg"
                  />
                </div>
              </div>
            )}
          </div>

          {/* Aforo en Vivo (Badge Cápsula Liquid) */}
          <div className="hidden sm:flex items-center gap-2 px-3 py-1.5 rounded-full bg-white/90 border border-slate-200/90 text-xs shadow-2xs">
            <Users size={14} className="text-emerald-600" />
            <span className="text-slate-500 font-medium">Aforo:</span>
            <span className="font-mono font-bold text-slate-900">{currentInside}</span>
            <span className="text-slate-400 text-[10px]">/{totalCapacity}</span>
            <span className={`px-2 py-0.2 rounded-full font-bold text-[10px] ${
              aforoPct > 85 ? 'bg-rose-100 text-rose-800' : 'bg-emerald-100 text-emerald-800'
            }`}>
              {aforoPct}%
            </span>
          </div>

          {/* Perfil de Usuario & Botón Cerrar Sesión */}
          <div className="flex items-center gap-2 pl-2 border-l border-slate-200/80">
            <div className="hidden md:flex flex-col text-right">
              <span className="text-xs font-bold text-slate-900 leading-tight">
                {currentUser?.fullName || currentRoleConfig.name}
              </span>
              <span className="text-[10px] text-slate-400 font-medium truncate max-w-[140px]">
                {currentUser?.stationName || currentRoleConfig.badgeLabel}
              </span>
            </div>

            <button
              onClick={logout}
              className="p-2 rounded-2xl bg-rose-50 hover:bg-rose-100 text-rose-600 border border-rose-200/80 shadow-2xs transition flex items-center gap-1 text-xs font-semibold"
              title="Cerrar sesión de este perfil operativo"
            >
              <LogOut size={14} />
              <span className="hidden lg:inline text-[11px]">Salir</span>
            </button>
          </div>

        </div>

      </div>
    </header>
  );
};
