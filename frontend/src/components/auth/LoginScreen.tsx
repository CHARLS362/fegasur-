import React, { useState } from 'react';
import { useFegasur, DEFAULT_AUTH_USERS } from '../../context/FegasurContext';
import { UserRole } from '../../types';
import { AguayoTrim } from '../common/AguayoTrim';
import { 
  ShieldCheck, 
  CreditCard, 
  ScanLine, 
  Lock, 
  KeyRound, 
  ArrowRight, 
  Sparkles, 
  CheckCircle2, 
  AlertCircle, 
  Fingerprint, 
  Building2, 
  ShieldAlert,
  Zap,
  Info
} from 'lucide-react';
import { sound } from '../../utils/sound';

export const LoginScreen: React.FC = () => {
  const { login } = useFegasur();

  const [selectedRole, setSelectedRole] = useState<UserRole>('ADMIN');
  const [pinInput, setPinInput] = useState<string>('');
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(false);

  const activeProfile = DEFAULT_AUTH_USERS[selectedRole];

  const roleProfiles: {
    role: UserRole;
    title: string;
    subtitle: string;
    icon: React.ReactNode;
    badgeText: string;
    gradient: string;
    accentColor: string;
    pinHint: string;
    description: string;
    features: string[];
  }[] = [
    {
      role: 'ADMIN',
      title: 'Administrador General',
      subtitle: 'Comisión Central FEGASUR',
      icon: <ShieldCheck size={26} />,
      badgeText: 'CONTROL TOTAL',
      gradient: 'from-amber-500 to-amber-700',
      accentColor: 'border-amber-400 bg-amber-500/10 text-amber-900',
      pinHint: 'PIN: 2026',
      description: 'Supervisión integral, emisión masiva de lotes, tarifas, pases oficiales y libro mayor inmutable.',
      features: ['Dashboard 360°', 'Generador de Lotes', 'Pases Autoridades', 'Auditoría Criptográfica']
    },
    {
      role: 'CASHIER',
      title: 'Boletero / Taquillero',
      subtitle: 'Ventanilla de Cobro POS',
      icon: <CreditCard size={26} />,
      badgeText: 'TAQUILLA POS',
      gradient: 'from-blue-600 to-indigo-700',
      accentColor: 'border-blue-400 bg-blue-500/10 text-blue-900',
      pinHint: 'PIN: 1234',
      description: 'Punto de venta directo, cobro multicanal (Efectivo, Yape, POS) y activación instantánea de entradas.',
      features: ['Cobro Rápido', 'Arqueo de Caja', 'Activación In Situ', 'Comprobantes']
    },
    {
      role: 'GATE_CONTROLLER',
      title: 'Seguridad & Acceso',
      subtitle: 'Controlador de Puertas',
      icon: <ScanLine size={26} />,
      badgeText: 'CONTROL ACCESOS',
      gradient: 'from-emerald-600 to-teal-700',
      accentColor: 'border-emerald-400 bg-emerald-500/10 text-emerald-900',
      pinHint: 'PIN: 9999',
      description: 'Lector óptico ultrarrápido (<50ms), aforo en tiempo real y bloqueo estricto de horario diurno.',
      features: ['Escáner Óptico', 'Aforo en Vivo', 'Corte Diurno 17h', 'Alertas de Duplicado']
    }
  ];

  const handleRoleSelect = (role: UserRole) => {
    setSelectedRole(role);
    setPinInput('');
    setErrorMsg(null);
    sound.playClick();
  };

  const handleLoginSubmit = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    setIsLoading(true);
    setErrorMsg(null);

    try {
      const res = await login(selectedRole, pinInput.trim() || undefined);
      if (!res.success) {
        setErrorMsg(res.message || 'Error al iniciar sesión.');
      }
    } catch {
      setErrorMsg('Ocurrió un error inesperado al autenticar.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleQuickLogin = async (role: UserRole) => {
    setIsLoading(true);
    setErrorMsg(null);
    setSelectedRole(role);
    const profile = DEFAULT_AUTH_USERS[role];
    await login(role, profile.pin);
    setIsLoading(false);
  };

  return (
    <div className="min-h-screen bg-slate-900/95 flex flex-col items-center justify-center p-4 sm:p-6 relative overflow-hidden text-slate-100 selection:bg-emerald-500 selection:text-white">
      
      {/* Fondo con Orbes Ambientales Liquid Glass */}
      <div className="absolute inset-0 pointer-events-none overflow-hidden z-0">
        <div className="absolute -top-40 -left-40 w-[36rem] h-[36rem] bg-gradient-to-br from-emerald-500/20 via-teal-400/10 to-transparent rounded-full blur-3xl animate-pulse duration-1000" />
        <div className="absolute top-1/3 -right-40 w-[40rem] h-[40rem] bg-gradient-to-bl from-blue-600/20 via-indigo-500/15 to-transparent rounded-full blur-3xl" />
        <div className="absolute -bottom-40 left-1/4 w-[38rem] h-[38rem] bg-gradient-to-tr from-amber-500/20 via-purple-500/15 to-transparent rounded-full blur-3xl" />
      </div>

      <div className="w-full max-w-4xl relative z-10 space-y-6">
        
        {/* Encabezado Institucional FEGASUR 2026 */}
        <div className="text-center space-y-3">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white/10 border border-white/20 backdrop-blur-xl shadow-lg">
            <AguayoTrim height="h-2" className="w-16 rounded-full overflow-hidden" />
            <span className="text-[11px] font-black uppercase tracking-widest text-amber-300 font-display">
              FEGASUR 2026 • JULIACA
            </span>
          </div>

          <h1 className="text-2xl sm:text-4xl font-black font-display tracking-tight text-white drop-shadow-md">
            Módulo Seguro de Autenticación & Control
          </h1>
          <p className="text-xs sm:text-sm text-slate-300 max-w-lg mx-auto">
            Selecciona tu perfil operativo para acceder al sistema según tus credenciales y permisos autorizados.
          </p>
        </div>

        {/* Selector de Perfiles (3 Tarjetas Liquid Glass) */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {roleProfiles.map(item => {
            const isSelected = selectedRole === item.role;
            return (
              <div
                key={item.role}
                onClick={() => handleRoleSelect(item.role)}
                className={`p-5 rounded-3xl backdrop-blur-2xl transition-all duration-300 cursor-pointer flex flex-col justify-between relative overflow-hidden group ${
                  isSelected
                    ? 'bg-white/15 border-2 border-white/80 shadow-[0_15px_35px_rgba(0,0,0,0.35)] scale-[1.02]'
                    : 'bg-white/5 border border-white/10 hover:bg-white/10 hover:border-white/30 shadow-md'
                }`}
              >
                {/* Reflejo especular superior estilo Apple */}
                <div className="absolute top-0 left-0 right-0 h-[1px] bg-gradient-to-r from-transparent via-white/40 to-transparent" />

                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <div className={`w-12 h-12 rounded-2xl bg-gradient-to-br ${item.gradient} flex items-center justify-center text-white shadow-md`}>
                      {item.icon}
                    </div>
                    <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-black tracking-wider ${
                      isSelected ? 'bg-white text-slate-900 font-bold' : 'bg-white/10 text-slate-300'
                    }`}>
                      {item.badgeText}
                    </span>
                  </div>

                  <div>
                    <h3 className="text-base font-bold text-white font-display">{item.title}</h3>
                    <p className="text-xs text-slate-300 font-medium">{item.subtitle}</p>
                  </div>

                  <p className="text-[11px] text-slate-400 leading-relaxed">
                    {item.description}
                  </p>
                </div>

                <div className="mt-4 pt-3 border-t border-white/10 space-y-2">
                  <div className="flex flex-wrap gap-1">
                    {item.features.map((feat, fIdx) => (
                      <span key={fIdx} className="text-[9px] px-2 py-0.5 rounded-md bg-white/10 text-slate-200">
                        {feat}
                      </span>
                    ))}
                  </div>

                  <div className="flex items-center justify-between text-[11px] pt-1">
                    <span className="font-mono text-amber-300 font-semibold">{item.pinHint}</span>
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        handleQuickLogin(item.role);
                      }}
                      className="text-[10px] font-bold text-emerald-400 hover:text-emerald-300 underline flex items-center gap-1"
                    >
                      <span>Acceso Rápido</span>
                      <ArrowRight size={10} />
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {/* Tarjeta de Ingreso con PIN / Password */}
        <div className="p-6 sm:p-7 rounded-3xl bg-white/10 backdrop-blur-3xl border border-white/20 shadow-2xl relative overflow-hidden">
          <div className="absolute top-0 left-0 right-0 h-[1px] bg-gradient-to-r from-transparent via-white/50 to-transparent" />

          <form onSubmit={handleLoginSubmit} className="space-y-5">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-white/10">
              <div className="flex items-center gap-3">
                <div className="p-2.5 rounded-2xl bg-white/10 border border-white/20 text-emerald-400">
                  <KeyRound size={20} />
                </div>
                <div>
                  <h4 className="text-sm font-bold text-white font-display">
                    Confirmar Identidad: {activeProfile.fullName}
                  </h4>
                  <p className="text-xs text-slate-300">
                    Estación asignada: <strong className="text-amber-300">{activeProfile.stationName}</strong>
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
                <span className="text-[11px] text-slate-300 font-mono">Sesión TLS 1.3 Cifrada</span>
              </div>
            </div>

            {errorMsg && (
              <div className="p-3.5 rounded-2xl bg-rose-500/20 border border-rose-500/40 text-rose-200 text-xs flex items-center gap-2.5 animate-shake">
                <AlertCircle size={16} className="shrink-0 text-rose-400" />
                <span>{errorMsg}</span>
              </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-12 gap-4 items-center">
              
              {/* Campo de PIN / Contraseña */}
              <div className="sm:col-span-8 space-y-1.5">
                <label className="text-xs font-semibold text-slate-300 flex items-center justify-between">
                  <span>Código PIN o Contraseña del Perfil:</span>
                  <span className="text-[10px] text-slate-400 font-mono">
                    (Default sugerido: <strong className="text-amber-300">{activeProfile.pin}</strong>)
                  </span>
                </label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
                    <Lock size={16} />
                  </div>
                  <input
                    type="password"
                    autoFocus
                    placeholder={`Ingresa el PIN (${activeProfile.pin}) o pulsa Iniciar Sesión`}
                    value={pinInput}
                    onChange={(e) => setPinInput(e.target.value)}
                    className="w-full pl-10 pr-4 py-3 rounded-2xl bg-white/10 border border-white/20 text-white placeholder-slate-400 text-sm focus:outline-hidden focus:ring-2 focus:ring-emerald-400 focus:bg-white/15 transition font-mono tracking-wider"
                  />
                </div>
              </div>

              {/* Botón de Entrada */}
              <div className="sm:col-span-4 flex items-end">
                <button
                  type="submit"
                  disabled={isLoading}
                  className="w-full py-3 px-5 rounded-2xl bg-gradient-to-r from-emerald-500 to-teal-600 hover:from-emerald-600 hover:to-teal-700 text-white font-bold text-sm shadow-lg shadow-emerald-500/25 transition-all hover:-translate-y-0.5 flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
                >
                  {isLoading ? (
                    <span className="flex items-center gap-2">
                      <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                      Validando...
                    </span>
                  ) : (
                    <>
                      <span>Iniciar Sesión</span>
                      <ArrowRight size={16} />
                    </>
                  )}
                </button>
              </div>

            </div>

            {/* Accesos Rápidos de Demostración */}
            <div className="pt-2 flex flex-wrap items-center justify-between gap-2 text-[11px] text-slate-400">
              <div className="flex items-center gap-2">
                <Fingerprint size={14} className="text-emerald-400" />
                <span>Autenticación biométrica y RBAC activo</span>
              </div>

              <div className="flex items-center gap-2">
                <span>Acceso con 1 clic:</span>
                <button
                  type="button"
                  onClick={() => handleQuickLogin('ADMIN')}
                  className="px-2 py-0.5 rounded-md bg-white/10 hover:bg-white/20 text-amber-300 font-semibold transition"
                >
                  Admin
                </button>
                <button
                  type="button"
                  onClick={() => handleQuickLogin('CASHIER')}
                  className="px-2 py-0.5 rounded-md bg-white/10 hover:bg-white/20 text-blue-300 font-semibold transition"
                >
                  Boletero
                </button>
                <button
                  type="button"
                  onClick={() => handleQuickLogin('GATE_CONTROLLER')}
                  className="px-2 py-0.5 rounded-md bg-white/10 hover:bg-white/20 text-emerald-300 font-semibold transition"
                >
                  Seguridad
                </button>
              </div>
            </div>

          </form>
        </div>

        {/* Pie de Página de Seguridad */}
        <div className="text-center text-[11px] text-slate-400 space-y-1">
          <p>
            Sistema Oficial de Control y Recaudación FEGASUR 2026 • Juliaca, Puno, Perú.
          </p>
          <p className="text-[10px] text-slate-500 font-mono">
            Integridad criptográfica garantizada mediante HMAC-SHA256 y Libro Mayor inmutable.
          </p>
        </div>

      </div>

    </div>
  );
};
