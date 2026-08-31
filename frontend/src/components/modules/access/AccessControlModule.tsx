import React, { useState } from 'react';
import { useFegasur } from '../../../context/FegasurContext';
import { ScanValidationResult } from '../../../types';
import { 
  DoorOpen, 
  CheckCircle2, 
  XCircle, 
  Users, 
  Search, 
  Zap, 
  RotateCcw, 
  Camera,
  History,
  Scan,
  TrendingUp,
  Clock,
  Calendar,
  Sun,
  Moon,
  Award,
  ShieldCheck
} from 'lucide-react';
import { 
  AreaChart, 
  Area, 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  Tooltip, 
  ResponsiveContainer, 
  CartesianGrid 
} from 'recharts';

export const AccessControlModule: React.FC = () => {
  const { 
    tickets, 
    validateTicketByCodeOrSerial, 
    lastScanResult, 
    clearLastScan,
    totalCapacity,
    currentInside,
    hourlyTraffic,
    dailyTraffic,
    simulatedHour,
    setSimulatedHour,
    isNightShiftActive,
    currentTimeString,
    setActiveModule
  } = useFegasur();

  const [scanInput, setScanInput] = useState('');
  const [scanHistory, setScanHistory] = useState<ScanValidationResult[]>([]);
  const [activeChartTab, setActiveChartTab] = useState<'HOURLY' | 'DAILY'>('HOURLY');

  const aforoPercentage = Math.min(100, Math.round((currentInside / totalCapacity) * 100));

  // Conteo de ingresados por tipo
  const enteredGeneral = tickets.filter(t => t.status === 'INGRESADO' && t.categoryCode === 'GENERAL_FERIA').length;
  const enteredPreferencial = tickets.filter(t => t.status === 'INGRESADO' && t.categoryCode === 'PREFERENCIAL_FERIA').length;
  const enteredInvitados = tickets.filter(t => t.status === 'INGRESADO' && t.categoryCode === 'AUTORIDAD_INVITACION').length;
  const enteredConcierto = tickets.filter(t => t.status === 'INGRESADO' && t.categoryCode === 'CONCIERTO_NOCHE').length;

  const handleScanSubmit = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!scanInput.trim()) return;

    const result = validateTicketByCodeOrSerial(scanInput.trim());
    setScanHistory(prev => [result, ...prev.slice(0, 9)]);
    setScanInput('');
  };

  // Quick Test Scenarios
  const handleQuickTest = (scenario: 'DIURNO_VALIDO' | 'DIURNO_VENCIDO_17' | 'AUTORIDAD_HONOR' | 'CONCIERTO_VALIDO' | 'YA_USADO' | 'ANULADO') => {
    let targetSerial = '';

    if (scenario === 'DIURNO_VALIDO') {
      setSimulatedHour(14); // 14:30 hrs Diurno
      const found = tickets.find(t => t.categoryCode === 'GENERAL_FERIA' && t.status === 'ACTIVADO');
      targetSerial = found?.serialNumber || 'FEGA-2026-GEN-00511';
    } else if (scenario === 'DIURNO_VENCIDO_17') {
      setSimulatedHour(19); // 19:00 hrs Noche (después de las 17:00)
      const found = tickets.find(t => t.categoryCode === 'GENERAL_FERIA');
      targetSerial = found?.serialNumber || 'FEGA-2026-GEN-00512';
    } else if (scenario === 'AUTORIDAD_HONOR') {
      const found = tickets.find(t => t.categoryCode === 'AUTORIDAD_INVITACION' && t.status === 'ACTIVADO');
      targetSerial = found?.serialNumber || 'FEGA26-INV-0003';
    } else if (scenario === 'CONCIERTO_VALIDO') {
      setSimulatedHour(20); // 20:00 hrs Noche
      const found = tickets.find(t => t.categoryCode === 'CONCIERTO_NOCHE' && t.status === 'ACTIVADO');
      targetSerial = found?.serialNumber || 'FEGA-2026-CONC-00105';
    } else if (scenario === 'YA_USADO') {
      const found = tickets.find(t => t.status === 'INGRESADO');
      targetSerial = found?.serialNumber || 'FEGA-2026-GEN-00501';
    } else if (scenario === 'ANULADO') {
      const found = tickets.find(t => t.status === 'DADO_DE_BAJA');
      targetSerial = found?.serialNumber || 'FEGA-2026-GEN-00530';
    }

    setScanInput(targetSerial);
    setTimeout(() => {
      const result = validateTicketByCodeOrSerial(targetSerial);
      setScanHistory(prev => [result, ...prev.slice(0, 9)]);
      setScanInput('');
    }, 250);
  };

  return (
    <div className="space-y-5 animate-fadeIn pb-8 text-slate-800">
      
      {/* Banner Principal del Puesto de Control */}
      <div className="sis-card p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="flex items-center gap-3.5">
          <div className="p-3 rounded-lg bg-emerald-50 border border-emerald-200 text-emerald-700">
            <DoorOpen size={22} />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-lg font-bold text-slate-900 tracking-tight">
                Control de Ingreso & Aforo — Puerta Principal FEGASUR
              </h1>
              <span className="px-2 py-0.5 rounded bg-emerald-100 border border-emerald-200 text-emerald-900 text-[10px] font-bold">
                Acceso Unificado
              </span>
            </div>
            <p className="text-xs text-slate-500 mt-0.5">
              Validación óptica de boletos, registro de afluencia, picos de hora y control estricto de horario diurno (corte 17:00 hrs).
            </p>
          </div>
        </div>

        {/* Régimen Activo Card */}
        <div className={`p-3 rounded-lg border text-xs flex items-center gap-3 ${
          isNightShiftActive
            ? 'bg-purple-50 border-purple-200 text-purple-950'
            : 'bg-emerald-50 border-emerald-200 text-emerald-950'
        }`}>
          <div className="p-2 rounded bg-white border border-slate-200">
            {isNightShiftActive ? (
              <Moon size={18} className="text-purple-700" />
            ) : (
              <Sun size={18} className="text-amber-600" />
            )}
          </div>
          <div>
            <div className="text-[10px] uppercase font-bold text-slate-500">Régimen Actual</div>
            <div className="font-bold text-slate-900 text-xs">
              {isNightShiftActive ? '🌙 Concierto Noche (17:00+)' : '☀️ Feria Diurna (Hasta 17:00)'}
            </div>
            <div className="text-[11px] text-slate-600 font-mono">
              Hora: <strong>{currentTimeString}</strong>
            </div>
          </div>
        </div>
      </div>

      {/* Grid: 4 Metric KPI Cards Tradicionales */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
        <div className="sis-card p-4 space-y-1">
          <div className="flex items-center justify-between text-xs text-slate-500 font-semibold">
            <span>Total Ingresos en Puerta</span>
            <Users size={16} className="text-blue-600" />
          </div>
          <div className="text-2xl font-bold text-slate-900 font-mono">{currentInside.toLocaleString()}</div>
          <div className="text-[11px] text-slate-500">
            Aforo: <strong className="text-slate-900">{aforoPercentage}%</strong> ocupado
          </div>
        </div>

        <div className="sis-card p-4 space-y-1 border-emerald-200 bg-emerald-50/30">
          <div className="flex items-center justify-between text-xs text-emerald-800 font-semibold">
            <span>General Feria (Diurna)</span>
            <div className="w-2.5 h-2.5 rounded-full bg-emerald-600" />
          </div>
          <div className="text-2xl font-bold text-emerald-900 font-mono">{enteredGeneral}</div>
          <div className="text-[11px] text-slate-500">
            Válido hasta 17:00 hrs (S/. 15.00)
          </div>
        </div>

        <div className="sis-card p-4 space-y-1 border-sky-200 bg-sky-50/30">
          <div className="flex items-center justify-between text-xs text-sky-800 font-semibold">
            <span>Niños & Preferencial</span>
            <div className="w-2.5 h-2.5 rounded-full bg-sky-600" />
          </div>
          <div className="text-2xl font-bold text-sky-900 font-mono">{enteredPreferencial}</div>
          <div className="text-[11px] text-slate-500">
            Tarifa reducida S/. 8.00
          </div>
        </div>

        <div className="sis-card p-4 space-y-1 border-amber-200 bg-amber-50/30">
          <div className="flex items-center justify-between text-xs text-amber-800 font-semibold">
            <span className="flex items-center gap-1">
              <Award size={13} /> Autoridades (Honor)
            </span>
            <span className="text-[9px] font-bold px-1.5 py-0.2 rounded bg-amber-200 text-amber-900">
              S/. 0.00
            </span>
          </div>
          <div className="text-2xl font-bold text-amber-900 font-mono">{enteredInvitados}</div>
          <div className="text-[11px] text-slate-500">
            Pases de protocolo
          </div>
        </div>
      </div>

      {/* Main Validation Scanner & Status Display */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        
        {/* Left Col (7/12): Optical Scanner Viewport */}
        <div className="lg:col-span-7 space-y-4">
          
          <div className="sis-card p-5 space-y-4">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div className="flex items-center gap-2 text-sm font-bold text-slate-900">
                <Camera size={16} className="text-emerald-700" />
                <span>Lector Óptico de Boletos & QR</span>
              </div>
              <span className="text-[11px] font-bold text-emerald-800 bg-emerald-50 px-2.5 py-0.5 rounded border border-emerald-200">
                SENSOR ACTIVO
              </span>
            </div>

            {/* Viewfinder Frame */}
            <div className="relative aspect-video rounded-xl bg-slate-900 border border-slate-700 overflow-hidden flex flex-col items-center justify-center p-6 text-white shadow-inner">
              
              {/* Corner targeting brackets */}
              <div className="absolute top-4 left-4 w-6 h-6 border-t-2 border-l-2 border-emerald-500" />
              <div className="absolute top-4 right-4 w-6 h-6 border-t-2 border-r-2 border-emerald-500" />
              <div className="absolute bottom-4 left-4 w-6 h-6 border-b-2 border-l-2 border-emerald-500" />
              <div className="absolute bottom-4 right-4 w-6 h-6 border-b-2 border-r-2 border-emerald-500" />

              {/* Laser Scan Line */}
              <div className="absolute inset-x-6 top-1/2 -translate-y-1/2 h-0.5 bg-gradient-to-r from-transparent via-emerald-400 to-transparent shadow-[0_0_8px_#10b981] animate-pulse" />

              <div className="z-10 text-center space-y-1.5">
                <Scan size={44} className="text-emerald-400 mx-auto opacity-90 animate-pulse" />
                <p className="text-xs font-bold text-white uppercase tracking-wider">
                  APROXIMA EL CÓDIGO QR O DE BARRAS DEL BOLETO
                </p>
                <p className="text-[11px] text-slate-400">
                  Validación instantánea de serie, vigencia y horario
                </p>
              </div>

              {/* Status Overlay Modal */}
              {lastScanResult && (
                <div className={`absolute inset-0 z-20 flex flex-col items-center justify-center p-6 text-center transition-all duration-200 ${
                  lastScanResult.isValid
                    ? 'bg-emerald-950/95 text-emerald-100 border-2 border-emerald-500'
                    : 'bg-rose-950/95 text-rose-100 border-2 border-rose-500'
                }`}>
                  {lastScanResult.isValid ? (
                    <CheckCircle2 size={48} className="text-emerald-400 mb-2 animate-bounce" />
                  ) : (
                    <XCircle size={48} className="text-rose-400 mb-2 animate-pulse" />
                  )}

                  <h3 className="text-lg font-bold text-white tracking-tight">
                    {lastScanResult.title}
                  </h3>
                  
                  <p className="text-xs max-w-md mt-1.5 font-medium text-slate-200 leading-relaxed">
                    {lastScanResult.message}
                  </p>

                  {lastScanResult.ticket && (
                    <div className="mt-2.5 p-2 rounded bg-black/60 border border-white/20 text-xs text-left space-y-0.5 max-w-sm w-full">
                      <div className="flex justify-between">
                        <span className="text-slate-400">Boleto:</span>
                        <strong className="text-white font-mono">{lastScanResult.ticket.serialNumber}</strong>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-slate-400">Categoría:</span>
                        <strong className="text-amber-300">{lastScanResult.ticket.categoryCode}</strong>
                      </div>
                      {lastScanResult.ticket.recipientName && (
                        <div className="flex justify-between">
                          <span className="text-slate-400">Autoridad:</span>
                          <strong className="text-amber-200">{lastScanResult.ticket.recipientName}</strong>
                        </div>
                      )}
                    </div>
                  )}

                  <button
                    type="button"
                    onClick={clearLastScan}
                    className="mt-3 px-4 py-1.5 rounded-lg bg-white/20 hover:bg-white/30 text-white text-xs font-bold flex items-center gap-1.5 transition"
                  >
                    <RotateCcw size={13} />
                    <span>Siguiente Asistente</span>
                  </button>
                </div>
              )}
            </div>

            {/* Input Manual y Pistola */}
            <form onSubmit={handleScanSubmit} className="flex gap-2">
              <div className="relative flex-1">
                <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                <input
                  type="text"
                  placeholder="Escanea con pistola o tipea serie (ej. FEGA-2026-GEN-00511)..."
                  value={scanInput}
                  onChange={e => setScanInput(e.target.value)}
                  className="w-full sis-input pl-9 pr-3 py-2 text-xs font-mono"
                />
              </div>

              <button
                type="submit"
                disabled={!scanInput.trim()}
                className="px-4 py-2 sis-btn-emerald disabled:opacity-40 text-xs font-bold flex items-center gap-1.5 shadow-xs"
              >
                <Zap size={14} />
                <span>Validar</span>
              </button>
            </form>

            {/* Casos de Prueba Rápida en 1 Clic */}
            <div className="pt-3 border-t border-slate-100 space-y-2">
              <span className="text-[11px] font-bold uppercase tracking-wider text-slate-600 block">
                Casos de Demostración y Regla de Horarios (17:00 hrs):
              </span>
              
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 text-xs">
                <button
                  type="button"
                  onClick={() => handleQuickTest('DIURNO_VALIDO')}
                  className="p-2.5 rounded-lg bg-emerald-50 border border-emerald-200 hover:bg-emerald-100 text-emerald-950 text-left transition"
                >
                  <div className="text-[10px] text-emerald-700 font-bold">1. General (Antes 17:00)</div>
                  <span className="font-semibold text-slate-900">Acceso Permitido</span>
                </button>

                <button
                  type="button"
                  onClick={() => handleQuickTest('DIURNO_VENCIDO_17')}
                  className="p-2.5 rounded-lg bg-rose-50 border border-rose-200 hover:bg-rose-100 text-rose-950 text-left transition"
                >
                  <div className="text-[10px] text-rose-700 font-bold">2. Diurna a las 19:00 PM</div>
                  <span className="font-semibold text-slate-900">Bloqueo: Expirada</span>
                </button>

                <button
                  type="button"
                  onClick={() => handleQuickTest('AUTORIDAD_HONOR')}
                  className="p-2.5 rounded-lg bg-amber-50 border border-amber-200 hover:bg-amber-100 text-amber-950 text-left transition"
                >
                  <div className="text-[10px] text-amber-700 font-bold">3. Pase Autoridad (S/.0)</div>
                  <span className="font-semibold text-slate-900">Honor Permitido</span>
                </button>

                <button
                  type="button"
                  onClick={() => handleQuickTest('CONCIERTO_VALIDO')}
                  className="p-2.5 rounded-lg bg-purple-50 border border-purple-200 hover:bg-purple-100 text-purple-950 text-left transition"
                >
                  <div className="text-[10px] text-purple-700 font-bold">4. Concierto Noche</div>
                  <span className="font-semibold text-slate-900">Válido en Noche</span>
                </button>

                <button
                  type="button"
                  onClick={() => handleQuickTest('YA_USADO')}
                  className="p-2.5 rounded-lg bg-blue-50 border border-blue-200 hover:bg-blue-100 text-blue-950 text-left transition"
                >
                  <div className="text-[10px] text-blue-700 font-bold">5. Boleto Ya Usado</div>
                  <span className="font-semibold text-slate-900">Reingreso Denegado</span>
                </button>

                <button
                  type="button"
                  onClick={() => handleQuickTest('ANULADO')}
                  className="p-2.5 rounded-lg bg-rose-50 border border-rose-200 hover:bg-rose-100 text-rose-950 text-left transition"
                >
                  <div className="text-[10px] text-rose-700 font-bold">6. Boleto Anulado</div>
                  <span className="font-semibold text-slate-900">Alerta de Baja</span>
                </button>
              </div>
            </div>

          </div>

        </div>

        {/* Right Col (5/12): Historial de Escaneos & Capacidad */}
        <div className="lg:col-span-5 space-y-4">
          
          {/* Card: Monitor de Aforo */}
          <div className="sis-card p-5 space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-slate-900">
                <Users size={16} className="text-emerald-700" />
                <span>Capacidad del Campo Ferial</span>
              </div>
              <span className="text-xs font-bold text-emerald-900 bg-emerald-50 px-2 py-0.5 rounded border border-emerald-200">
                {aforoPercentage}% LLENO
              </span>
            </div>

            {/* Barra de Aforo */}
            <div className="space-y-1">
              <div className="h-2.5 w-full bg-slate-100 rounded-full overflow-hidden border border-slate-200">
                <div 
                  className={`h-full transition-all duration-500 ${
                    aforoPercentage > 85 ? 'bg-rose-600' : aforoPercentage > 60 ? 'bg-amber-500' : 'bg-emerald-600'
                  }`}
                  style={{ width: `${Math.max(5, aforoPercentage)}%` }}
                />
              </div>
              <div className="flex justify-between text-xs text-slate-500 font-medium">
                <span>{currentInside.toLocaleString()} personas adentro</span>
                <span>Máximo: {totalCapacity.toLocaleString()}</span>
              </div>
            </div>
          </div>

          {/* Card: Historial de Lecturas Recientes */}
          <div className="sis-card p-5 space-y-3">
            <div className="flex items-center justify-between border-b border-slate-100 pb-2">
              <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-slate-900">
                <History size={16} className="text-blue-700" />
                <span>Últimas Validaciones en Puerta</span>
              </div>
              <span className="text-[11px] text-slate-500">{scanHistory.length} lecturas</span>
            </div>

            <div className="space-y-2 max-h-[300px] overflow-y-auto pr-1">
              {scanHistory.length === 0 ? (
                <div className="py-8 text-center text-xs text-slate-400">
                  No hay lecturas registradas en este turno.
                </div>
              ) : (
                scanHistory.map((item, idx) => (
                  <div 
                    key={idx}
                    className={`p-2.5 rounded-lg border text-xs flex items-center justify-between ${
                      item.isValid
                        ? 'bg-emerald-50 border-emerald-200 text-emerald-950'
                        : 'bg-rose-50 border-rose-200 text-rose-950'
                    }`}
                  >
                    <div className="flex items-center gap-2">
                      {item.isValid ? (
                        <CheckCircle2 size={15} className="text-emerald-700 shrink-0" />
                      ) : (
                        <XCircle size={15} className="text-rose-700 shrink-0" />
                      )}
                      <div>
                        <span className="font-bold font-mono text-slate-900 block">
                          {item.ticket?.serialNumber || 'Código Desconocido'}
                        </span>
                        <span className="text-[11px] text-slate-600">{item.title}</span>
                      </div>
                    </div>

                    <span className="text-[10px] text-slate-500 font-mono">
                      {new Date(item.timestamp).toLocaleTimeString('es-PE')}
                    </span>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>

      </div>

      {/* ========================================================================= */}
      {/* SECCIÓN INFORMATIVA & ENLACE AL CENTRO DE ANALÍTICA UNIFICADO */}
      {/* ========================================================================= */}
      <div className="p-5 rounded-3xl bg-white/80 backdrop-blur-2xl border border-white/90 shadow-[0_10px_30px_rgba(0,0,0,0.03)] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-2xl bg-gradient-to-br from-blue-600 to-indigo-700 flex items-center justify-center text-white shadow-md shadow-blue-600/20 shrink-0">
            <TrendingUp size={20} />
          </div>
          <div>
            <h3 className="text-sm font-bold text-slate-900 font-display flex items-center gap-2">
              Analítica de Afluencia & Picos de Tráfico
              <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-blue-50 text-blue-800 border border-blue-200">
                Centralizado
              </span>
            </h3>
            <p className="text-xs text-slate-500">
              Todas las curvas horarias, comparativas de 7 días y reportes de saturación están unificados en el Panel de Control.
            </p>
          </div>
        </div>

        <button
          onClick={() => setActiveModule('DASHBOARD')}
          className="flex items-center justify-center gap-2 px-4 py-2.5 rounded-2xl bg-slate-900 hover:bg-slate-800 text-white font-semibold text-xs shadow-md shadow-slate-900/20 transition-all hover:-translate-y-0.5 shrink-0"
        >
          <span>Abrir Centro de Analítica</span>
          <TrendingUp size={14} className="text-emerald-400" />
        </button>
      </div>

    </div>
  );
};
