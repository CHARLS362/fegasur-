import React, { useState } from 'react';
import { useFegasur } from '../../../context/FegasurContext';
import { TicketCategoryCode, Ticket } from '../../../types';
import { formatCurrency } from '../../../utils/formatters';
import { TicketPrintModal } from '../../ticket/TicketPrintModal';
import { 
  CreditCard, 
  Banknote, 
  Printer, 
  UserCheck, 
  Scan, 
  ArrowRight, 
  Zap,
  CheckCircle2,
  AlertTriangle,
  Sun,
  Moon,
  Clock
} from 'lucide-react';

export const POSTerminalModule: React.FC = () => {
  const { 
    tickets, 
    categories,
    activeShift, 
    closeShift, 
    activateTicketByBarcodeScan, 
    setActiveModule,
    isNightShiftActive,
    currentTimeString
  } = useFegasur();

  // Workflow State
  const [selectedCategoryCode, setSelectedCategoryCode] = useState<TicketCategoryCode>(
    isNightShiftActive ? 'CONCIERTO_NOCHE' : 'GENERAL_FERIA'
  );
  const [cashReceived, setCashReceived] = useState<number>(0);
  
  // Barcode input for physical ticket
  const [scannedBarcodeInput, setScannedBarcodeInput] = useState<string>('');
  const [isScanning, setIsScanning] = useState(false);
  
  // Result feedback
  const [activationResult, setActivationResult] = useState<{
    success: boolean;
    message: string;
    ticket?: Ticket;
  } | null>(null);

  // Shift Modal & Print Modal
  const [isShiftModalOpen, setIsShiftModalOpen] = useState(false);
  const [isPrintModalOpen, setIsPrintModalOpen] = useState(false);
  const [printModalTickets, setPrintModalTickets] = useState<Ticket[]>([]);

  const selectedCategory = categories.find(c => c.id === selectedCategoryCode) || categories[0];
  const ticketPrice = selectedCategory.price;
  const changeGiven = Math.max(0, cashReceived - ticketPrice);

  // Available pre-existing printed tickets for this category in stock
  const preEmittedStock = tickets.filter(
    t => t.categoryCode === selectedCategoryCode && t.status === 'PRE_EMITIDO'
  );

  // Handler: Scan & Activate Ticket in Real Time
  const handleScanAndActivate = (barcodeToUse?: string) => {
    const code = barcodeToUse || scannedBarcodeInput;
    if (!code.trim()) return;

    setIsScanning(true);
    setTimeout(() => {
      setIsScanning(false);
      const res = activateTicketByBarcodeScan(
        code.trim(),
        selectedCategoryCode,
        'EFECTIVO',
        ticketPrice
      );

      setActivationResult({
        success: res.success,
        message: res.message,
        ticket: res.activatedTicket
      });

      if (res.success && res.activatedTicket) {
        setScannedBarcodeInput('');
        setCashReceived(0);
      }
    }, 250);
  };

  return (
    <div className="space-y-5 animate-fadeIn pb-8 text-slate-800">
      
      {/* Top Banner Institucional */}
      <div className="sis-card p-5 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex items-center gap-3.5">
          <div className="p-3 rounded-lg bg-blue-50 border border-blue-200 text-blue-700">
            <CreditCard size={22} />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-lg font-bold text-slate-900 tracking-tight">
                Terminal de Venta POS & Activación de Boletos
              </h1>
              <span className="px-2 py-0.5 rounded bg-blue-100 border border-blue-200 text-blue-900 text-[10px] font-bold">
                Rol: Taquillero
              </span>
            </div>
            <p className="text-xs text-slate-500 mt-0.5">
              Cobro en efectivo en ventanilla y habilitación inmediata de boletos físicos para ingreso.
            </p>
          </div>
        </div>

        {/* Info Cajero & Arqueo */}
        <div className="flex items-center gap-2.5">
          <div className="px-3.5 py-1.5 rounded-lg bg-slate-50 border border-slate-200 text-xs flex items-center gap-2">
            <UserCheck size={14} className="text-emerald-700" />
            <span className="font-bold text-slate-900">{activeShift.cashierName}</span>
            <span className="text-[10px] text-slate-500 font-mono">({activeShift.posStation})</span>
          </div>

          <button
            onClick={() => setIsShiftModalOpen(true)}
            className="px-3.5 py-1.5 sis-btn-secondary text-xs font-semibold"
          >
            Arqueo de Turno
          </button>
        </div>
      </div>

      {/* Banner Informativo de Horario */}
      <div className={`p-3.5 rounded-lg border flex items-center justify-between gap-3 text-xs ${
        isNightShiftActive
          ? 'bg-purple-50 border-purple-200 text-purple-950'
          : 'bg-emerald-50 border-emerald-200 text-emerald-950'
      }`}>
        <div className="flex items-center gap-2">
          {isNightShiftActive ? (
            <Moon size={16} className="text-purple-700" />
          ) : (
            <Sun size={16} className="text-amber-600" />
          )}
          <div>
            <strong className="text-slate-900">
              {isNightShiftActive ? 'RÉGIMEN NOCTURNO: CONCIERTOS EN VIVO' : 'RÉGIMEN DIURNO: FERIA DE EXPOSICIÓN GANADERA'}
            </strong>
            <span className="text-slate-600 ml-1.5">
              {isNightShiftActive 
                ? 'Venta de boletos de Concierto Estelar (17:00+). Las entradas de la feria diurna ya no son válidas.' 
                : 'Venta de entradas General Feria y Niños/CONADIS. Válidas hasta las 17:00 hrs.'}
            </span>
          </div>
        </div>

        <div className="font-mono font-bold text-slate-800 text-xs shrink-0">
          {currentTimeString}
        </div>
      </div>

      {/* Grid de 3 Columnas del Flujo de Taquilla */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        
        {/* Columna 1 (4/12): Paso 1 - Categoría */}
        <div className="lg:col-span-4 sis-card p-5 space-y-4 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between border-b border-slate-100 pb-2 mb-3">
              <div className="flex items-center gap-1.5">
                <span className="w-5 h-5 rounded-full bg-blue-600 text-white font-bold text-[11px] flex items-center justify-center">
                  1
                </span>
                <h3 className="text-xs font-bold uppercase tracking-wider text-slate-900">
                  Tipo de Entrada a Cobrar
                </h3>
              </div>
              <span className="text-[11px] text-slate-500 font-medium">
                {preEmittedStock.length} en stock
              </span>
            </div>

            {/* Lista de Categorías */}
            <div className="space-y-2">
              {categories.map(cat => {
                const isSelected = selectedCategoryCode === cat.id;
                const stockCount = tickets.filter(t => t.categoryCode === cat.id && t.status === 'PRE_EMITIDO').length;
                
                return (
                  <button
                    key={cat.id}
                    onClick={() => {
                      setSelectedCategoryCode(cat.id);
                      setActivationResult(null);
                    }}
                    className={`w-full p-3 rounded-lg border text-left transition flex items-center justify-between gap-3 ${
                      isSelected
                        ? 'bg-blue-50 border-blue-500 ring-2 ring-blue-200 shadow-2xs'
                        : 'bg-slate-50 border-slate-200 hover:bg-slate-100'
                    }`}
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <div 
                        className="w-2.5 h-2.5 rounded-full shrink-0" 
                        style={{ backgroundColor: cat.colorScheme.primary }}
                      />
                      <div className="min-w-0">
                        <div className="flex items-center gap-1.5">
                          <span className="text-xs font-bold text-slate-900 truncate">
                            {cat.name}
                          </span>
                          <span className="text-[9px] px-1.5 py-0.2 rounded bg-white border border-slate-200 text-slate-600 font-semibold shrink-0">
                            {stockCount} un.
                          </span>
                        </div>
                        <p className="text-[10px] text-slate-500 truncate mt-0.5">
                          {cat.validSchedule === 'DIURNO_HASTA_17' ? 'Válido hasta 17:00 hrs' : cat.validSchedule === 'NOCHE_CONCIERTO' ? 'Concierto (17:00+)' : 'Protocolo S/. 0'}
                        </p>
                      </div>
                    </div>

                    <span className="text-sm font-bold font-mono text-slate-900 shrink-0">
                      {cat.price === 0 ? 'S/. 0.00' : formatCurrency(cat.price)}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="p-2.5 rounded-lg bg-slate-50 border border-slate-200 text-xs text-slate-600 font-medium flex items-center justify-between">
            <span>Entrada seleccionada:</span>
            <span className="font-bold text-slate-900">{selectedCategory.name}</span>
          </div>
        </div>

        {/* Columna 2 (3/12): Paso 2 - Cobro y Vuelto */}
        <div className="lg:col-span-3 sis-card p-5 space-y-4 flex flex-col justify-between">
          <div className="space-y-3.5">
            <div className="flex items-center justify-between border-b border-slate-100 pb-2">
              <div className="flex items-center gap-1.5">
                <span className="w-5 h-5 rounded-full bg-blue-600 text-white font-bold text-[11px] flex items-center justify-center">
                  2
                </span>
                <h3 className="text-xs font-bold uppercase tracking-wider text-slate-900">
                  Cobro en Efectivo
                </h3>
              </div>
              <span className="text-[10px] font-bold text-emerald-800 bg-emerald-50 px-2 py-0.5 rounded border border-emerald-200">
                EFECTIVO POS
              </span>
            </div>

            {/* Monto Total */}
            <div className="p-3.5 rounded-lg bg-emerald-50 border border-emerald-200 text-center">
              <span className="text-[10px] uppercase font-bold text-emerald-800 tracking-wider block">Total a Cobrar</span>
              <span className="text-2xl font-black font-mono text-emerald-950">{formatCurrency(ticketPrice)}</span>
            </div>

            {/* Calculadora de Vuelto */}
            <div className="p-3 bg-slate-50 rounded-lg border border-slate-200 space-y-2.5">
              <div className="flex items-center justify-between text-xs">
                <span className="font-semibold text-slate-700">Efectivo Recibido:</span>
                <input
                  type="number"
                  value={cashReceived || ''}
                  onChange={e => setCashReceived(Number(e.target.value))}
                  placeholder={`S/. ${ticketPrice.toFixed(2)}`}
                  className="w-24 px-2 py-1 sis-input text-right font-bold text-xs"
                />
              </div>

              {/* Billetes rápidos */}
              <div>
                <span className="text-[10px] text-slate-500 font-medium block mb-1">Billetes Frecuentes:</span>
                <div className="grid grid-cols-4 gap-1">
                  {[ticketPrice, 20, 50, 100].map((val, idx) => (
                    <button
                      key={idx}
                      type="button"
                      onClick={() => setCashReceived(val)}
                      className={`py-1 rounded border text-[10px] font-bold transition ${
                        cashReceived === val 
                          ? 'bg-blue-600 border-blue-600 text-white shadow-2xs' 
                          : 'bg-white hover:bg-slate-100 border-slate-200 text-slate-700'
                      }`}
                    >
                      S/. {val}
                    </button>
                  ))}
                </div>
              </div>

              {/* Vuelto */}
              <div className="flex items-center justify-between text-xs pt-2 border-t border-slate-200 font-mono">
                <span className="text-slate-600 font-sans text-xs font-semibold">Vuelto al cliente:</span>
                <span className="font-bold text-amber-800 text-sm">
                  {formatCurrency(changeGiven)}
                </span>
              </div>
            </div>
          </div>

          <div className="p-2 rounded-lg bg-amber-50 border border-amber-200 text-[10px] text-amber-900 text-center font-medium">
            Verifica el dinero antes de activar el boleto.
          </div>
        </div>

        {/* Columna 3 (5/12): Paso 3 - Escáner de Boleto Físico */}
        <div className="lg:col-span-5 sis-card p-5 space-y-4">
          <div className="flex items-center justify-between border-b border-slate-100 pb-2">
            <div className="flex items-center gap-1.5">
              <span className="w-5 h-5 rounded-full bg-blue-600 text-white font-bold text-[11px] flex items-center justify-center">
                3
              </span>
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-900">
                Escanear & Habilitar Boleto Físico
              </h3>
            </div>
            <span className="text-[10px] font-semibold text-emerald-800 bg-emerald-50 px-2 py-0.5 rounded border border-emerald-200">
              Lector Listo
            </span>
          </div>

          {/* Caja del Escáner */}
          <div className="p-3.5 rounded-lg bg-slate-50 border border-slate-200 space-y-3">
            <div className="flex items-center justify-between text-xs">
              <span className="text-emerald-800 flex items-center gap-1 font-bold text-xs">
                <Scan size={14} className="text-emerald-700" />
                LECTURA DE CÓDIGO DE BARRAS
              </span>
              <span className="text-[10px] text-slate-500 font-medium">{selectedCategory.shortName}</span>
            </div>

            {/* Input y botón */}
            <div className="flex gap-2">
              <input
                type="text"
                placeholder="Escanea con pistola o tipea número..."
                value={scannedBarcodeInput}
                onChange={e => setScannedBarcodeInput(e.target.value)}
                onKeyDown={e => e.key === 'Enter' && handleScanAndActivate()}
                className="flex-1 sis-input px-3 py-1.5 text-xs font-mono"
              />
              
              <button
                type="button"
                onClick={() => handleScanAndActivate()}
                disabled={!scannedBarcodeInput.trim() || isScanning}
                className="px-4 py-1.5 sis-btn-primary disabled:opacity-40 text-xs font-bold flex items-center gap-1 shadow-xs"
              >
                <Zap size={14} />
                <span>{isScanning ? 'Activando...' : 'Activar'}</span>
              </button>
            </div>

            {/* Boletos disponibles en mano para clic rápido */}
            <div className="pt-2 border-t border-slate-200 space-y-1.5">
              <div className="flex items-center justify-between text-[11px]">
                <span className="text-slate-600">
                  Boletos disponibles en talonario:
                </span>
                <span className="text-amber-800 font-bold text-[10px]">1-clic para simular escaneo</span>
              </div>

              <div className="flex flex-wrap gap-1 max-h-24 overflow-y-auto pr-1">
                {preEmittedStock.length === 0 ? (
                  <div className="text-xs text-slate-400 py-1">
                    No quedan boletos en este talonario. Emite más en el panel de Administrador.
                  </div>
                ) : (
                  preEmittedStock.slice(0, 6).map(t => (
                    <button
                      key={t.id}
                      type="button"
                      onClick={() => {
                        setScannedBarcodeInput(t.serialNumber);
                        handleScanAndActivate(t.serialNumber);
                      }}
                      className="px-2 py-1 rounded bg-white hover:bg-emerald-50 hover:border-emerald-400 border border-slate-300 text-slate-800 text-xs font-mono transition flex items-center gap-1 font-semibold"
                      title="Simular escaneo de este boleto físico"
                    >
                      <Scan size={10} className="text-emerald-700" />
                      <span>{t.serialNumber}</span>
                    </button>
                  ))
                )}
              </div>
            </div>
          </div>

          {/* Feedback Card */}
          {activationResult && (
            <div className={`p-3.5 rounded-lg border transition-all animate-fadeIn ${
              activationResult.success
                ? 'bg-emerald-50 border-emerald-300 text-emerald-950'
                : 'bg-rose-50 border-rose-300 text-rose-950'
            }`}>
              <div className="flex items-start gap-2">
                {activationResult.success ? (
                  <CheckCircle2 size={18} className="text-emerald-700 shrink-0 mt-0.5" />
                ) : (
                  <AlertTriangle size={18} className="text-rose-700 shrink-0 mt-0.5" />
                )}

                <div className="space-y-0.5 flex-1">
                  <h4 className="text-xs font-bold uppercase tracking-wider">
                    {activationResult.success ? '¡Entrada Cobrada y Activada en Taquilla!' : 'Error de Activación'}
                  </h4>
                  <p className="text-xs text-slate-700">
                    {activationResult.message}
                  </p>

                  {activationResult.ticket && (
                    <div className="mt-1.5 pt-1.5 border-t border-emerald-200 font-mono text-xs flex items-center justify-between gap-1">
                      <span>SERIE: <strong>{activationResult.ticket.serialNumber}</strong></span>
                      <span className="px-2 py-0.2 rounded bg-emerald-200 text-emerald-950 font-bold text-[9px]">
                        HABILITADO PARA PUERTA
                      </span>
                    </div>
                  )}
                </div>
              </div>

              {activationResult.success && activationResult.ticket && (
                <div className="mt-2.5 pt-2.5 border-t border-emerald-200 flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      setPrintModalTickets([activationResult.ticket!]);
                      setIsPrintModalOpen(true);
                    }}
                    className="flex-1 py-1.5 sis-btn-secondary text-xs font-bold flex items-center justify-center gap-1"
                  >
                    <Printer size={13} />
                    <span>Ver Comprobante</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setActiveModule('ACCESS')}
                    className="flex-1 py-1.5 sis-btn-primary text-xs font-bold flex items-center justify-center gap-1 shadow-xs"
                  >
                    <span>Probar en Puerta</span>
                    <ArrowRight size={13} />
                  </button>
                </div>
              )}
            </div>
          )}

        </div>

      </div>

      {/* Modal de Cierre / Arqueo de Turno */}
      {isShiftModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs animate-fadeIn">
          <div className="w-full max-w-md bg-white border border-slate-200 rounded-xl p-5 shadow-2xl space-y-4 text-slate-800">
            <h3 className="text-base font-bold text-slate-900">
              Arqueo de Efectivo en Caja POS
            </h3>

            <div className="space-y-2 text-xs">
              <div className="flex justify-between p-2.5 rounded-lg bg-slate-50 border border-slate-200">
                <span className="text-slate-500">Cajero en turno:</span>
                <span className="font-bold text-slate-900">{activeShift.cashierName}</span>
              </div>
              <div className="flex justify-between p-2.5 rounded-lg bg-slate-50 border border-slate-200">
                <span className="text-slate-500">Fondo Inicial:</span>
                <span className="text-slate-900 font-bold font-mono">{formatCurrency(activeShift.initialCash)}</span>
              </div>
              <div className="flex justify-between p-2.5 rounded-lg bg-slate-50 border border-slate-200">
                <span className="text-slate-500">Recaudación en Efectivo:</span>
                <span className="text-emerald-800 font-bold font-mono">{formatCurrency(activeShift.totalCashSales)}</span>
              </div>
              <div className="flex justify-between p-2.5 rounded-lg bg-slate-50 border border-slate-200">
                <span className="text-slate-500">Total Boletos Vendidos:</span>
                <span className="font-bold text-amber-800 font-mono">{activeShift.totalTicketsSold} entradas</span>
              </div>
            </div>

            <div className="flex items-center gap-2 pt-1">
              <button
                type="button"
                onClick={() => setIsShiftModalOpen(false)}
                className="flex-1 py-2 sis-btn-secondary text-xs font-semibold"
              >
                Volver a Ventanilla
              </button>
              <button
                type="button"
                onClick={() => {
                  closeShift();
                  setIsShiftModalOpen(false);
                }}
                className="flex-1 py-2 sis-btn-danger text-xs font-bold shadow-xs"
              >
                Cerrar Turno (Arqueo)
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Ticket Print Modal */}
      <TicketPrintModal
        tickets={printModalTickets}
        isOpen={isPrintModalOpen}
        onClose={() => setIsPrintModalOpen(false)}
      />

    </div>
  );
};
