import React, { useState, useEffect } from 'react';
import { useFegasur } from '../../context/FegasurContext';
import { SystemModule, UserRole } from '../../types';
import { AguayoTrim } from '../common/AguayoTrim';
import { 
  BarChart3,
  Sliders, 
  CreditCard, 
  Scan, 
  FileText,
  Award,
  Shield,
  ChevronLeft,
  ChevronRight,
  ChevronDown,
  Sun,
  Moon,
  Users,
  Building2,
  CheckCircle2,
  Sparkles,
  PanelLeftClose,
  PanelLeftOpen,
  LogOut,
  X
} from 'lucide-react';

interface SidebarProps {
  collapsed: boolean;
  onToggle: () => void;
  isMobileOpen: boolean;
  onCloseMobile: () => void;
}

export const Sidebar: React.FC<SidebarProps> = ({
  collapsed,
  onToggle,
  isMobileOpen,
  onCloseMobile
}) => {
  const { 
    activeModule, 
    setActiveModule, 
    currentUserRole, 
    setCurrentUserRole,
    currentRoleConfig,
    currentUser,
    logout,
    currentInside,
    totalCapacity,
    simulatedHour,
    setSimulatedHour,
    isNightShiftActive,
    currentTimeString,
    tickets,
    activeShift
  } = useFegasur();

  const [isRoleDropdownOpen, setIsRoleDropdownOpen] = useState(false);

  // Atajo de teclado (Ctrl + B o Cmd + B) para contraer/expandir
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'b') {
        e.preventDefault();
        onToggle();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [onToggle]);

  const aforoPct = Math.min(100, Math.round((currentInside / totalCapacity) * 100));

  // Conteo de boletos activos
  const activeTicketsCount = tickets.filter(t => t.status === 'ACTIVADO').length;

  const rolesList: { role: UserRole; title: string; desc: string; icon: React.ReactNode; color: string }[] = [
    {
      role: 'ADMIN',
      title: 'Administrador General',
      desc: 'Gestión total, lotes y auditoría',
      icon: <Shield size={16} />,
      color: 'text-amber-600 bg-amber-50 border-amber-200'
    },
    {
      role: 'CASHIER',
      title: 'Taquillero de POS',
      desc: 'Ventas, cobros y arqueos',
      icon: <CreditCard size={16} />,
      color: 'text-blue-600 bg-blue-50 border-blue-200'
    },
    {
      role: 'GATE_CONTROLLER',
      title: 'Controlador de Puerta',
      desc: 'Escaneo y control de aforo',
      icon: <Scan size={16} />,
      color: 'text-emerald-600 bg-emerald-50 border-emerald-200'
    }
  ];

  const allNavItems: { 
    id: SystemModule; 
    title: string; 
    shortTitle: string; 
    icon: React.ReactNode; 
    badge?: string | number; 
    badgeColor?: string; 
    desc: string; 
  }[] = [
    {
      id: 'DASHBOARD',
      title: 'Panel de Control Ejecutivo',
      shortTitle: 'Dashboard',
      icon: <BarChart3 size={18} />,
      badge: 'En Vivo',
      badgeColor: 'bg-emerald-50 text-emerald-800 border border-emerald-300 font-bold',
      desc: 'Métricas, KPIs y toma de decisiones'
    },
    {
      id: 'DESIGNER',
      title: 'Administración & Lotes',
      shortTitle: 'Lotes',
      icon: <Sliders size={18} />,
      badge: tickets.length > 0 ? `${tickets.length}` : undefined,
      badgeColor: 'bg-slate-100 text-slate-700 border border-slate-200',
      desc: 'Generador masivo e impresión'
    },
    {
      id: 'INVITATIONS',
      title: 'Pases de Cortesía',
      shortTitle: 'Pases',
      icon: <Award size={18} />,
      badge: 'S/ 0.00',
      badgeColor: 'bg-amber-50 text-amber-800 border border-amber-300',
      desc: 'Autoridades e instituciones'
    },
    {
      id: 'POS',
      title: 'Venta en Taquilla POS',
      shortTitle: 'Taquilla',
      icon: <CreditCard size={18} />,
      badge: activeShift ? 'Abierta' : 'Cerrada',
      badgeColor: activeShift ? 'bg-emerald-50 text-emerald-800 border border-emerald-300' : 'bg-slate-100 text-slate-500',
      desc: 'Cobro rápido y activación'
    },
    {
      id: 'ACCESS',
      title: 'Control de Puerta & Aforo',
      shortTitle: 'Accesos',
      icon: <Scan size={18} />,
      badge: activeTicketsCount > 0 ? `${activeTicketsCount} act.` : undefined,
      badgeColor: 'bg-emerald-50 text-emerald-800 border border-emerald-300',
      desc: 'Escaneo óptico < 0.8s'
    },
    {
      id: 'LEDGER',
      title: 'Libro Mayor & Auditoría',
      shortTitle: 'Auditoría',
      icon: <FileText size={18} />,
      badge: 'SHA-256',
      badgeColor: 'bg-blue-50 text-blue-800 border border-blue-300',
      desc: 'Trazabilidad criptográfica'
    }
  ];

  const authorizedNavItems = allNavItems.filter(item => 
    currentRoleConfig.allowedModules.includes(item.id)
  );

  return (
    <>
      {/* Backdrop para Móviles */}
      {isMobileOpen && (
        <div 
          onClick={onCloseMobile}
          className="fixed inset-0 bg-slate-900/30 backdrop-blur-md z-40 lg:hidden transition-opacity"
        />
      )}

      {/* Sidebar Liquid Glass Container */}
      <aside
        className={`fixed top-0 bottom-0 left-0 z-50 flex flex-col bg-white/80 backdrop-blur-2xl text-slate-800 border-r border-white/80 shadow-[4px_0_30px_rgba(0,0,0,0.03)] transition-all duration-300 ease-in-out ${
          collapsed ? 'w-20' : 'w-72'
        } ${
          isMobileOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'
        }`}
      >
        {/* Cinta Andina Superior */}
        <AguayoTrim height="h-[3px]" variant="vibrant" />

        {/* Brand Header */}
        <div className="p-3.5 flex items-center justify-between border-b border-slate-200/70">
          <div className="flex items-center gap-3 overflow-hidden">
            <div className="relative shrink-0 w-10 h-10 rounded-2xl bg-gradient-to-br from-emerald-600 via-emerald-700 to-teal-800 p-0.5 shadow-md shadow-emerald-700/20 border border-emerald-400/40 flex items-center justify-center cursor-pointer" onClick={onToggle} title="Clic para contraer/expandir">
              <Building2 size={22} className="text-white" />
              <span className="absolute -bottom-1 -right-1 w-4 h-4 rounded-full bg-amber-400 border-2 border-white flex items-center justify-center shadow-xs">
                <Sparkles size={8} className="text-slate-950" />
              </span>
            </div>

            {!collapsed && (
              <div className="flex flex-col min-w-0 transition-opacity duration-200">
                <div className="flex items-center gap-1.5">
                  <span className="font-display font-black text-base tracking-tight text-slate-900">
                    FEGASUR
                  </span>
                  <span className="px-1.5 py-0.5 rounded-md text-[10px] font-black bg-gradient-to-r from-amber-500 to-amber-600 text-white tracking-wider shadow-xs">
                    2026
                  </span>
                </div>
                <p className="text-[10px] font-semibold text-slate-500 truncate">
                  Juliaca • LVII Feria Nacional
                </p>
              </div>
            )}
          </div>

          {/* Botones de Control en Encabezado */}
          <div className="flex items-center gap-1">
            {/* Botón Contraer en Desktop */}
            <button
              onClick={onToggle}
              className="hidden lg:flex p-1.5 rounded-xl text-slate-400 hover:text-slate-800 hover:bg-slate-100 transition"
              title={collapsed ? 'Expandir barra lateral' : 'Contraer barra lateral'}
            >
              {collapsed ? <PanelLeftOpen size={17} className="text-emerald-600" /> : <PanelLeftClose size={17} />}
            </button>

            {/* Botón cerrar en móvil */}
            <button
              onClick={onCloseMobile}
              className="lg:hidden p-1.5 rounded-xl text-slate-400 hover:text-slate-800 hover:bg-slate-100"
            >
              <X size={18} />
            </button>
          </div>
        </div>

        {/* Selector de Rol / Perfil Liquid */}
        <div className="px-3 py-3 border-b border-slate-200/70 relative">
          <button
            onClick={() => setIsRoleDropdownOpen(!isRoleDropdownOpen)}
            className={`w-full flex items-center gap-2.5 p-2 rounded-2xl border transition-all ${
              isRoleDropdownOpen 
                ? 'bg-white border-emerald-400 shadow-sm' 
                : 'bg-slate-100/80 hover:bg-white border-slate-200/80 shadow-2xs'
            }`}
            title="Cambiar Perfil / Rol Operativo"
          >
            <div className="w-8 h-8 rounded-xl bg-amber-100 border border-amber-200 flex items-center justify-center shrink-0 text-amber-700">
              <Shield size={16} />
            </div>

            {!collapsed && (
              <div className="flex-1 text-left min-w-0">
                <div className="flex items-center justify-between">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 leading-none">
                    Perfil Activo
                  </span>
                  <ChevronDown size={12} className={`text-slate-400 transition-transform ${isRoleDropdownOpen ? 'rotate-180' : ''}`} />
                </div>
                <span className="text-xs font-bold text-slate-900 truncate block mt-0.5">
                  {currentRoleConfig.name}
                </span>
              </div>
            )}
          </button>

          {/* Dropdown de cambio de perfil */}
          {isRoleDropdownOpen && (
            <div className={`absolute top-full mt-1 bg-white/95 backdrop-blur-2xl border border-slate-200 rounded-2xl p-2 shadow-xl z-50 ${
              collapsed ? 'left-full ml-2 w-64' : 'left-3 right-3'
            }`}>
              <div className="px-2 py-1 text-[10px] font-bold uppercase tracking-wider text-slate-400 border-b border-slate-100 mb-1 flex items-center justify-between">
                <span>Cambiar Rol</span>
                <span className="text-emerald-600 text-[9px] font-bold">Seguridad RBAC</span>
              </div>

              <div className="space-y-1">
                {rolesList.map(r => (
                  <button
                    key={r.role}
                    onClick={() => {
                      setCurrentUserRole(r.role);
                      setIsRoleDropdownOpen(false);
                    }}
                    className={`w-full p-2 rounded-xl text-left transition flex items-start gap-2.5 text-xs ${
                      currentUserRole === r.role
                        ? 'bg-emerald-50 text-emerald-950 font-bold border border-emerald-200'
                        : 'hover:bg-slate-50 text-slate-700'
                    }`}
                  >
                    <div className={`p-1.5 rounded-lg border shrink-0 ${r.color}`}>
                      {r.icon}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between">
                        <span className="truncate">{r.title}</span>
                        {currentUserRole === r.role && (
                          <CheckCircle2 size={13} className="text-emerald-600 shrink-0" />
                        )}
                      </div>
                      <p className="text-[10px] text-slate-500 font-normal truncate mt-0.5">
                        {r.desc}
                      </p>
                    </div>
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Menú de Navegación Principal Liquid */}
        <div className="flex-1 overflow-y-auto px-3 py-3 space-y-1.5 scrollbar-thin">
          {!collapsed && (
            <div className="px-3 pb-1 text-[10px] font-bold uppercase tracking-widest text-slate-400">
              Módulos del Sistema
            </div>
          )}

          {authorizedNavItems.map(item => {
            const isActive = activeModule === item.id;

            return (
              <button
                key={item.id}
                onClick={() => {
                  setActiveModule(item.id);
                  if (window.innerWidth < 1024) onCloseMobile();
                }}
                className={`w-full group relative flex items-center gap-3 p-2.5 rounded-2xl transition-all duration-200 select-none text-left ${
                  isActive
                    ? 'bg-gradient-to-r from-emerald-600 to-emerald-700 text-white font-bold shadow-md shadow-emerald-700/25 border border-emerald-500'
                    : 'text-slate-600 hover:text-slate-900 hover:bg-white/90 border border-transparent shadow-none hover:shadow-2xs'
                }`}
                title={collapsed ? `${item.title} — ${item.desc}` : undefined}
              >
                {/* Icono */}
                <div className={`shrink-0 p-1.5 rounded-xl transition-colors ${
                  isActive 
                    ? 'bg-white/20 text-white' 
                    : 'bg-slate-100 text-slate-600 group-hover:text-emerald-700 group-hover:bg-emerald-50'
                }`}>
                  {item.icon}
                </div>

                {!collapsed && (
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between gap-1">
                      <span className="text-xs truncate">{item.title}</span>
                      {item.badge && (
                        <span className={`text-[10px] px-1.5 py-0.2 rounded-md font-semibold font-mono shrink-0 ${
                          isActive ? 'bg-black/20 text-white' : item.badgeColor
                        }`}>
                          {item.badge}
                        </span>
                      )}
                    </div>
                    <p className={`text-[10px] truncate ${isActive ? 'text-emerald-100 font-normal' : 'text-slate-400'}`}>
                      {item.desc}
                    </p>
                  </div>
                )}

                {/* Línea indicadora activa lateral */}
                {isActive && (
                  <span className="absolute -left-3 top-2 bottom-2 w-1.5 rounded-r-md bg-amber-400 shadow-sm" />
                )}
              </button>
            );
          })}
        </div>

        {/* Sección Inferior: Widget Liquid Glass de Aforo & Horario */}
        <div className="p-3 border-t border-slate-200/70 bg-slate-50/60 space-y-2">
          
          {/* Widget de Aforo en Vivo */}
          {!collapsed ? (
            <div className="p-2.5 rounded-2xl bg-white/90 border border-slate-200/80 shadow-2xs space-y-1.5">
              <div className="flex items-center justify-between text-[11px]">
                <span className="text-slate-600 font-semibold flex items-center gap-1.5">
                  <Users size={13} className="text-emerald-600" /> Aforo en Vivo
                </span>
                <span className="font-mono font-bold text-slate-900 text-xs">
                  {currentInside} <span className="text-slate-400 text-[10px]">/ {totalCapacity}</span>
                </span>
              </div>

              {/* Progress Bar Aforo */}
              <div className="w-full bg-slate-100 h-1.5 rounded-full overflow-hidden">
                <div 
                  className={`h-full transition-all duration-500 rounded-full ${
                    aforoPct > 85 ? 'bg-rose-500' : aforoPct > 60 ? 'bg-amber-500' : 'bg-emerald-500'
                  }`}
                  style={{ width: `${aforoPct}%` }}
                />
              </div>

              <div className="flex items-center justify-between text-[10px] text-slate-500">
                <span>Ocupación</span>
                <span className="font-bold text-slate-700">{aforoPct}%</span>
              </div>
            </div>
          ) : (
            <div 
              className="p-2 rounded-2xl bg-white border border-slate-200 flex flex-col items-center justify-center text-center cursor-pointer shadow-2xs hover:border-emerald-400 transition"
              onClick={onToggle}
              title={`Aforo: ${currentInside}/${totalCapacity} (${aforoPct}%) - Clic para expandir`}
            >
              <Users size={16} className={aforoPct > 85 ? 'text-rose-600' : 'text-emerald-600'} />
              <span className="text-[10px] font-bold text-slate-900 mt-1 font-mono">{aforoPct}%</span>
            </div>
          )}

          {/* Selector de Horario / Simulación */}
          {!collapsed ? (
            <div className="p-2 rounded-2xl bg-white/90 border border-slate-200/80 shadow-2xs flex items-center justify-between gap-2">
              <div className="flex items-center gap-2 min-w-0">
                {isNightShiftActive ? (
                  <Moon size={14} className="text-purple-600 shrink-0" />
                ) : (
                  <Sun size={14} className="text-amber-500 shrink-0" />
                )}
                <div className="truncate">
                  <div className="text-[10px] font-bold text-slate-800 truncate">
                    {isNightShiftActive ? 'Régimen Nocturno' : 'Régimen Diurno'}
                  </div>
                  <div className="text-[9px] text-slate-400">
                    Corte: 17:00 hrs
                  </div>
                </div>
              </div>

              <button
                onClick={() => setSimulatedHour(isNightShiftActive ? 11 : 19)}
                className="px-2 py-1 rounded-xl text-[10px] font-mono font-bold bg-slate-100 hover:bg-slate-200 text-slate-800 border border-slate-200 transition shadow-2xs"
                title="Alternar entre horario diurno (11:00) y nocturno (19:00)"
              >
                {currentTimeString}
              </button>
            </div>
          ) : (
            <button
              onClick={() => setSimulatedHour(isNightShiftActive ? 11 : 19)}
              className="w-full p-2 rounded-2xl bg-white border border-slate-200 flex items-center justify-center text-amber-600 hover:bg-slate-50 transition shadow-2xs"
              title={`Horario actual: ${currentTimeString} (Clic para alternar)`}
            >
              {isNightShiftActive ? <Moon size={16} className="text-purple-600" /> : <Sun size={16} className="text-amber-500" />}
            </button>
          )}

          {/* Usuario Activo & Cerrar Sesión */}
          {!collapsed ? (
            <div className="p-2 rounded-2xl bg-white/90 border border-slate-200/80 shadow-2xs flex items-center justify-between gap-2">
              <div className="min-w-0 flex-1">
                <div className="text-[10px] font-bold text-slate-900 truncate">
                  {currentUser?.fullName || currentRoleConfig.name}
                </div>
                <div className="text-[9px] text-slate-500 truncate">
                  {currentUser?.stationName || currentRoleConfig.badgeLabel}
                </div>
              </div>
              <button
                onClick={logout}
                className="p-1.5 rounded-xl bg-rose-50 hover:bg-rose-100 text-rose-600 border border-rose-200 shadow-2xs transition shrink-0"
                title="Cerrar sesión"
              >
                <LogOut size={12} />
              </button>
            </div>
          ) : (
            <button
              onClick={logout}
              className="w-full p-2 rounded-2xl bg-rose-50 hover:bg-rose-100 text-rose-600 border border-rose-200 flex items-center justify-center transition shadow-2xs"
              title="Cerrar sesión de este perfil"
            >
              <LogOut size={15} />
            </button>
          )}

          {/* Indicador de Conexión & Botón Toggle Colapsar */}
          <div className="pt-1 flex items-center justify-between text-slate-500">
            {!collapsed ? (
              <div className="flex items-center gap-1.5 text-[10px] text-slate-500">
                <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                <span className="truncate font-medium">Nodo Local Sincronizado</span>
              </div>
            ) : (
              <div className="w-full flex justify-center py-1">
                <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" title="Nodo Conectado" />
              </div>
            )}

            {/* Botón Colapsar Sidebar (Desktop) */}
            <button
              onClick={onToggle}
              className="hidden lg:flex items-center justify-center w-7 h-7 rounded-xl bg-white hover:bg-slate-100 text-slate-500 hover:text-slate-900 border border-slate-200 shadow-2xs transition"
              title={collapsed ? 'Expandir barra lateral (Ctrl + B)' : 'Contraer barra lateral (Ctrl + B)'}
            >
              {collapsed ? <ChevronRight size={14} /> : <ChevronLeft size={14} />}
            </button>
          </div>

        </div>
      </aside>
    </>
  );
};
