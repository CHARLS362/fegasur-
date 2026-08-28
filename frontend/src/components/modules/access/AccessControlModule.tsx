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
  DoorClosed,
  History,
  ScanBarcode
} from 'lucide-react';

export const AccessControlModule: React.FC = () => {
  const { 
    gates, 
    selectedGateId, 
    setSelectedGateId, 
    tickets, 
    validateTicketByCodeOrSerial, 
    lastScanResult, 
    clearLastScan,
    totalCapacity,
    currentInside
  } = useFegasur();

  const [scanInput, setScanInput] = useState('');
  const [isScanningSim, setIsScanningSim] = useState(false);
  const [scanHistory, setScanHistory] = useState<ScanValidationResult[]>([]);

  const activeGate = gates.find(g => g.id === selectedGateId) || gates[0];
  const aforoPercentage = Math.min(100, Math.round((currentInside / totalCapacity) * 100));

  const handleScanSubmit = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!scanInput.trim()) return;

    const result = validateTicketByCodeOrSerial(scanInput.trim());
    setScanHistory(prev => [result, ...prev.slice(0, 9)]);
    setScanInput('');
  };

  // Quick Test helper to test different scenarios
  const handleQuickTest = (scenario: 'ACTIVADO' | 'PRE_EMITIDO' | 'INGRESADO' | 'DADO_DE_BAJA' | 'FAKE') => {
    let targetSerial = '';

    if (scenario === 'FAKE') {
      targetSerial = 'FEGA-2026-FALSA-99999';
    } else {
      const found = tickets.find(t => t.status === scenario);
      if (found) {
        targetSerial = found.serialNumber;
      } else {
        targetSerial = `FEGA-2026-VIP-00101`;
      }
    }

    setScanInput(targetSerial);
    setIsScanningSim(true);
    setTimeout(() => {
      setIsScanningSim(false);
      const result = validateTicketByCodeOrSerial(targetSerial);
      setScanHistory(prev => [result, ...prev.slice(0, 9)]);
      setScanInput('');
    }, 300);
  };

  return (
    <div className="space-y-8 animate-fadeIn text-slate-900">
      
      {/* Module Title Banner & Gate Selector */}
      <div className="p-6 rounded-3xl bg-white border border-stone-200 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-amber-700">
            <DoorOpen size={16} />
            <span>Puesto de Control de Ingreso</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-black font-display text-slate-900 tracking-tight mt-1">
            Control de Entrada en Puertas
          </h1>
          <p className="text-sm text-slate-600 mt-1 max-w-2xl">
            Escanea el código QR o código de barras de la entrada para dar la bienvenida a los asistentes y controlar el aforo en tiempo real.
          </p>
        </div>

        {/* Gate Switcher */}
        <div className="flex items-center gap-2 bg-stone-50 p-1.5 rounded-2xl border border-stone-200">
          {gates.map(gate => (
            <button
              key={gate.id}
              onClick={() => {
                setSelectedGateId(gate.id);
                clearLastScan();
              }}
              className={`px-3.5 py-2.5 rounded-xl text-xs font-bold transition flex items-center gap-2 ${
                selectedGateId === gate.id
                  ? 'bg-emerald-700 text-white shadow-xs'
                  : 'text-slate-700 hover:text-slate-900 hover:bg-stone-200'
              }`}
            >
              <DoorClosed size={14} />
              <span>{gate.id === 'GATE_01' ? 'Puerta 1 (Principal)' : gate.id === 'GATE_02' ? 'Puerta 2 (Ganadera)' : 'Puerta 3 (Vehicular)'}</span>
            </button>
          ))}
        </div>
      </div>

      {/* Main Validation Scanner & Status Display */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        
        {/* Left Col (7/12): Optical Camera & Scanner Simulator */}
        <div className="lg:col-span-7 space-y-6">
          
          {/* Scanner Viewport */}
          <div className="p-6 rounded-3xl bg-white border border-stone-200 shadow-sm space-y-5">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Camera size={18} className="text-emerald-700" />
                <span className="text-sm font-bold uppercase tracking-wider text-slate-900">
                  Lector de Entradas de Puerta
                </span>
              </div>
              <span className="text-xs font-bold text-emerald-900 bg-emerald-50 px-3 py-1 rounded-full border border-emerald-200">
                PUESTO: {activeGate.name.split('—')[0]}
              </span>
            </div>

            {/* LIGHT Visual Viewfinder Simulation */}
            <div className="relative aspect-video rounded-3xl bg-gradient-to-b from-stone-100 via-stone-50 to-emerald-50/40 border-2 border-dashed border-emerald-300 overflow-hidden flex flex-col items-center justify-center p-6 shadow-inner">
              
              {/* Corner targeting brackets */}
              <div className="absolute top-5 left-5 w-8 h-8 border-t-2 border-l-2 border-emerald-600" />
              <div className="absolute top-5 right-5 w-8 h-8 border-t-2 border-r-2 border-emerald-600" />
              <div className="absolute bottom-5 left-5 w-8 h-8 border-b-2 border-l-2 border-emerald-600" />
              <div className="absolute bottom-5 right-5 w-8 h-8 border-b-2 border-r-2 border-emerald-600" />

              {/* Laser Scan Line Animation */}
              <div className="absolute inset-x-8 top-1/2 -translate-y-1/2 h-0.5 bg-gradient-to-r from-transparent via-emerald-600 to-transparent shadow-[0_0_8px_rgba(5,150,105,0.6)] animate-pulse" />

              <div className="z-10 text-center space-y-2 text-slate-800">
                <ScanBarcode size={48} className="text-emerald-700 mx-auto opacity-90" />
                <p className="text-sm font-bold text-slate-900">
                  PASA EL CÓDIGO QR O DE BARRAS POR EL LECTOR
                </p>
                <p className="text-xs text-slate-500 font-medium">
                  Validación instantánea y registro de entrada al recinto
                </p>
              </div>

              {/* Big Status Overlay */}
              {lastScanResult && (
                <div className={`absolute inset-0 z-20 flex flex-col items-center justify-center p-6 text-center backdrop-blur-xs transition-all duration-300 ${
                  lastScanResult.isValid
                    ? 'bg-emerald-950/95 text-emerald-100 border-2 border-emerald-400'
                    : 'bg-rose-950/95 text-rose-100 border-2 border-rose-500'
                }`}>
                  {lastScanResult.isValid ? (
                    <CheckCircle2 size={60} className="text-emerald-300 mb-2 animate-bounce" />
                  ) : (
                    <XCircle size={60} className="text-rose-300 mb-2 animate-pulse" />
                  )}

                  <h3 className="text-2xl font-black font-display tracking-tight text-white">
                    {lastScanResult.title}
                  </h3>
                  
                  <p className="text-xs max-w-md mt-1.5 font-medium text-slate-200">
                    {lastScanResult.message}
                  </p>

                  {lastScanResult.ticket && (
                    <div className="mt-3 p-2.5 rounded-xl bg-black/50 border border-white/20 text-xs text-left space-y-0.5">
                      <div>Nº Boleto: <strong className="text-white font-mono">{lastScanResult.ticket.serialNumber}</strong></div>
                      <div>Categoría: <strong className="text-amber-300">{lastScanResult.ticket.categoryCode}</strong></div>
                    </div>
                  )}

                  <button
                    type="button"
                    onClick={clearLastScan}
                    className="mt-4 px-5 py-2 rounded-xl bg-white/20 hover:bg-white/30 text-white text-xs font-bold flex items-center gap-1.5 transition"
                  >
                    <RotateCcw size={14} />
                    <span>Listo para el siguiente asistente</span>
                  </button>
                </div>
              )}
            </div>

            {/* Manual Input Form */}
            <form onSubmit={handleScanSubmit} className="flex gap-2">
              <div className="relative flex-1">
                <Search size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
                <input
                  type="text"
                  placeholder="Escanea o tipea el número del boleto (ej. FEGA-2026-VIP-00101)..."
                  value={scanInput}
                  onChange={e => setScanInput(e.target.value)}
                  className="w-full pl-10 pr-3 py-2.5 rounded-xl bg-stone-50 border border-stone-300 text-xs font-mono text-slate-900 placeholder-slate-400 focus:outline-none focus:border-emerald-600 focus:bg-white"
                />
              </div>

              <button
                type="submit"
                disabled={!scanInput.trim()}
                className="px-5 py-2.5 rounded-xl bg-emerald-700 hover:bg-emerald-600 disabled:opacity-40 text-white text-xs font-bold uppercase tracking-wider flex items-center gap-1.5 transition shadow-xs"
              >
                <Zap size={15} />
                <span>Verificar</span>
              </button>
            </form>

            {/* Quick Test Scenarios Bar */}
            <div className="pt-3 border-t border-stone-100 space-y-2">
              <span className="text-[11px] font-bold uppercase tracking-wider text-slate-600 block">
                Probar Casos de Demostración Rápida:
              </span>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-xs font-bold">
                <button
                  type="button"
                  onClick={() => handleQuickTest('ACTIVADO')}
                  className="p-2.5 rounded-2xl bg-emerald-50 border border-emerald-300 hover:bg-emerald-100 text-emerald-950 text-left transition shadow-2xs"
                >
                  <div className="text-[10px] text-emerald-700 font-semibold">Caso 1: Permitido</div>
                  <span>Entrada Pagada</span>
                </button>

                <button
                  type="button"
                  onClick={() => handleQuickTest('PRE_EMITIDO')}
                  className="p-2.5 rounded-2xl bg-amber-50 border border-amber-300 hover:bg-amber-100 text-amber-950 text-left transition shadow-2xs"
                >
                  <div className="text-[10px] text-amber-700 font-semibold">Caso 2: Bloqueado</div>
                  <span>Sin Vender en Caja</span>
                </button>

                <button
                  type="button"
                  onClick={() => handleQuickTest('INGRESADO')}
                  className="p-2.5 rounded-2xl bg-blue-50 border border-blue-300 hover:bg-blue-100 text-blue-950 text-left transition shadow-2xs"
                >
                  <div className="text-[10px] text-blue-700 font-semibold">Caso 3: Bloqueado</div>
                  <span>Ya Entró Antes</span>
                </button>

                <button
                  type="button"
                  onClick={() => handleQuickTest('DADO_DE_BAJA')}
                  className="p-2.5 rounded-2xl bg-rose-50 border border-rose-300 hover:bg-rose-100 text-rose-950 text-left transition shadow-2xs"
                >
                  <div className="text-[10px] text-rose-700 font-semibold">Caso 4: Alerta</div>
                  <span>Entrada Anulada</span>
                </button>
              </div>
            </div>

          </div>

        </div>

        {/* Right Col (5/12): Aforo Speedometer & Live Scans Feed */}
        <div className="lg:col-span-5 space-y-6">
          
          {/* Card 1: Aforo Monitor */}
          <div className="p-6 rounded-3xl bg-white border border-stone-200 shadow-sm space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2 text-sm font-bold uppercase tracking-wider text-slate-900">
                <Users size={18} className="text-amber-600" />
                <span>Capacidad del Campo Ferial</span>
              </div>
              <span className="text-xs font-bold text-emerald-900 bg-emerald-50 px-2.5 py-0.5 rounded-md border border-emerald-200">
                {aforoPercentage}% LLENO
              </span>
            </div>

            {/* Aforo Progress Bar */}
            <div className="space-y-1.5">
              <div className="h-3.5 w-full bg-stone-100 rounded-full overflow-hidden border border-stone-200">
                <div 
                  className={`h-full transition-all duration-500 ${
                    aforoPercentage > 85 ? 'bg-rose-600' : aforoPercentage > 60 ? 'bg-amber-500' : 'bg-emerald-600'
                  }`}
                  style={{ width: `${Math.max(5, aforoPercentage)}%` }}
                />
              </div>
              <div className="flex justify-between text-xs font-semibold text-slate-600">
                <span>{currentInside.toLocaleString()} personas adentro</span>
                <span>Máximo: {totalCapacity.toLocaleString()}</span>
              </div>
            </div>

            {/* Gate Entries Breakdown */}
            <div className="pt-3 border-t border-stone-100 space-y-2">
              <span className="text-[11px] font-bold uppercase tracking-wider text-slate-600 block">
                Personas que ingresaron por cada puerta:
              </span>
              {gates.map(g => (
                <div key={g.id} className="flex items-center justify-between text-xs p-2.5 rounded-xl bg-stone-50 border border-stone-200">
                  <span className="font-semibold text-slate-800">{g.name}</span>
                  <span className="font-bold text-emerald-900">{g.totalEntries} personas</span>
                </div>
              ))}
            </div>
          </div>

          {/* Card 2: Recent Scans History Feed */}
          <div className="p-6 rounded-3xl bg-white border border-stone-200 shadow-sm space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2 text-sm font-bold uppercase tracking-wider text-slate-900">
                <History size={18} className="text-emerald-700" />
                <span>Últimos Asistentes Atendidos</span>
              </div>
              <span className="text-xs text-slate-500">{scanHistory.length} lecturas</span>
            </div>

            <div className="space-y-2 max-h-60 overflow-y-auto">
              {scanHistory.length === 0 ? (
                <div className="py-6 text-center text-xs text-slate-400">
                  No hay lecturas registradas en este turno.
                </div>
              ) : (
                scanHistory.map((item, idx) => (
                  <div 
                    key={idx}
                    className={`p-2.5 rounded-2xl border text-xs flex items-center justify-between ${
                      item.isValid
                        ? 'bg-emerald-50/70 border-emerald-200 text-emerald-950'
                        : 'bg-rose-50/70 border-rose-200 text-rose-950'
                    }`}
                  >
                    <div className="flex items-center gap-2">
                      {item.isValid ? (
                        <CheckCircle2 size={16} className="text-emerald-600 shrink-0" />
                      ) : (
                        <XCircle size={16} className="text-rose-600 shrink-0" />
                      )}
                      <div>
                        <span className="font-bold font-mono block text-slate-900">{item.ticket?.serialNumber || 'Código Desconocido'}</span>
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

    </div>
  );
};
