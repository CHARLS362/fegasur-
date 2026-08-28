import React, { useState } from 'react';
import { useFegasur } from '../../../context/FegasurContext';
import { TICKET_CATEGORIES } from '../../../data/categories';
import { TicketCategoryCode, PaymentMethod, Ticket } from '../../../types';
import { formatCurrency } from '../../../utils/formatters';
import { TicketPrintModal } from '../../ticket/TicketPrintModal';
import { 
  ShoppingBag, 
  CreditCard, 
  Banknote, 
  QrCode, 
  Printer, 
  UserCheck, 
  ScanBarcode, 
  ArrowRight, 
  Zap,
  CheckCircle2,
  AlertTriangle
} from 'lucide-react';

export const POSTerminalModule: React.FC = () => {
  const { 
    tickets, 
    activeShift, 
    closeShift, 
    activateTicketByBarcodeScan, 
    setActiveModule 
  } = useFegasur();

  // Workflow State
  const [selectedCategoryCode, setSelectedCategoryCode] = useState<TicketCategoryCode>('VIP_GANADERO');
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('EFECTIVO');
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

  const selectedCategory = TICKET_CATEGORIES.find(c => c.id === selectedCategoryCode) || TICKET_CATEGORIES[0];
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
        paymentMethod,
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
    <div className="space-y-4 animate-fadeIn text-slate-900">
      
      {/* Compact Top Bar */}
      <div className="px-5 py-3 rounded-2xl bg-white border border-stone-200 shadow-2xs flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="p-2 rounded-xl bg-amber-50 text-amber-700 border border-amber-200">
            <ShoppingBag size={18} />
          </div>
          <div>
            <h1 className="text-base sm:text-lg font-black font-display text-slate-900 tracking-tight leading-none">
              Venta en Taquilla & Activación con Código de Barras
            </h1>
            <p className="text-xs text-slate-500 mt-0.5">
              1. Selecciona la entrada • 2. Valida el cobro • 3. Escanea el boleto físico para habilitar el ingreso
            </p>
          </div>
        </div>

        {/* Cashier Shift Capsule & Actions */}
        <div className="flex items-center gap-2">
          <div className="px-3 py-1.5 rounded-xl bg-emerald-50 border border-emerald-200 text-xs flex items-center gap-2">
            <UserCheck size={14} className="text-emerald-700" />
            <span className="font-bold text-emerald-950">{activeShift.cashierName}</span>
            <span className="text-[10px] text-slate-500 font-medium">({activeShift.posStation})</span>
          </div>

          <button
            onClick={() => setIsShiftModalOpen(true)}
            className="px-3 py-1.5 rounded-xl bg-stone-100 hover:bg-stone-200 border border-stone-300 text-xs text-slate-800 font-bold transition shadow-2xs"
          >
            Arqueo de Caja
          </button>
        </div>
      </div>

      {/* 3-Column Balanced Dashboard (Grid 12 cols) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        
        {/* Column 1 (4/12): Step 1 - Category Selection */}
        <div className="lg:col-span-4 p-4 rounded-2xl bg-white border border-stone-200 shadow-2xs space-y-3 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between border-b border-stone-100 pb-2 mb-2.5">
              <div className="flex items-center gap-1.5">
                <span className="w-5 h-5 rounded-full bg-emerald-700 text-white font-bold text-[11px] flex items-center justify-center">
                  1
                </span>
                <h3 className="text-xs font-bold uppercase tracking-wider text-slate-900">
                  Tipo de Entrada
                </h3>
              </div>
              <span className="text-[11px] text-slate-500 font-medium">
                {preEmittedStock.length} en stock
              </span>
            </div>

            {/* Category Cards */}
            <div className="space-y-2">
              {TICKET_CATEGORIES.map(cat => {
                const isSelected = selectedCategoryCode === cat.id;
                const stockCount = tickets.filter(t => t.categoryCode === cat.id && t.status === 'PRE_EMITIDO').length;
                
                return (
                  <button
                    key={cat.id}
                    onClick={() => {
                      setSelectedCategoryCode(cat.id);
                      setActivationResult(null);
                    }}
                    className={`w-full p-2.5 rounded-xl border text-left transition-all flex items-center justify-between gap-3 ${
                      isSelected
                        ? 'bg-amber-50/80 border-amber-500 ring-2 ring-amber-300/80 shadow-2xs'
                        : 'bg-stone-50/70 border-stone-200 hover:border-stone-300 hover:bg-stone-50'
                    }`}
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <div 
                        className="w-3 h-3 rounded-full shrink-0" 
                        style={{ backgroundColor: cat.colorScheme.primary }}
                      />
                      <div className="min-w-0">
                        <div className="flex items-center gap-1.5">
                          <span className="text-xs font-bold text-slate-900 truncate">
                            {cat.name}
                          </span>
                          <span className="text-[9px] px-1.5 py-0.2 rounded font-semibold bg-white border border-stone-200 text-slate-600 shrink-0">
                            {stockCount} un.
                          </span>
                        </div>
                        <p className="text-[10px] text-slate-500 truncate">
                          {cat.sectorName}
                        </p>
                      </div>
                    </div>

                    <span className="text-sm font-black font-display text-emerald-950 shrink-0">
                      {formatCurrency(cat.price)}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="p-2 rounded-xl bg-stone-50 border border-stone-200 text-[11px] text-slate-600 font-medium flex items-center justify-between">
            <span>Entrada seleccionada:</span>
            <span className="font-bold text-slate-900">{selectedCategory.shortName}</span>
          </div>
        </div>

        {/* Column 2 (3/12): Step 2 - Payment & Quick Change */}
        <div className="lg:col-span-3 p-4 rounded-2xl bg-white border border-stone-200 shadow-2xs space-y-3 flex flex-col justify-between">
          <div className="space-y-3">
            <div className="flex items-center justify-between border-b border-stone-100 pb-2">
              <div className="flex items-center gap-1.5">
                <span className="w-5 h-5 rounded-full bg-emerald-700 text-white font-bold text-[11px] flex items-center justify-center">
                  2
                </span>
                <h3 className="text-xs font-bold uppercase tracking-wider text-slate-900">
                  Forma de Cobro
                </h3>
              </div>
              <span className="text-xs font-black font-display text-emerald-900">
                {formatCurrency(ticketPrice)}
              </span>
            </div>

            {/* Payment Method Selector */}
            <div className="grid grid-cols-3 gap-1.5">
              <button
                type="button"
                onClick={() => setPaymentMethod('EFECTIVO')}
                className={`p-2 rounded-xl border text-xs font-bold flex flex-col items-center gap-1 transition ${
                  paymentMethod === 'EFECTIVO'
                    ? 'bg-emerald-50 border-emerald-500 text-emerald-950 shadow-2xs'
                    : 'bg-stone-50 border-stone-200 text-slate-700 hover:border-stone-300'
                }`}
              >
                <Banknote size={16} className="text-emerald-700" />
                <span className="text-[11px]">Efectivo</span>
              </button>

              <button
                type="button"
                onClick={() => setPaymentMethod('YAPE_PLIN')}
                className={`p-2 rounded-xl border text-xs font-bold flex flex-col items-center gap-1 transition ${
                  paymentMethod === 'YAPE_PLIN'
                    ? 'bg-purple-50 border-purple-500 text-purple-950 shadow-2xs'
                    : 'bg-stone-50 border-stone-200 text-slate-700 hover:border-stone-300'
                }`}
              >
                <QrCode size={16} className="text-purple-700" />
                <span className="text-[11px]">Yape</span>
              </button>

              <button
                type="button"
                onClick={() => setPaymentMethod('TARJETA_POS')}
                className={`p-2 rounded-xl border text-xs font-bold flex flex-col items-center gap-1 transition ${
                  paymentMethod === 'TARJETA_POS'
                    ? 'bg-blue-50 border-blue-500 text-blue-950 shadow-2xs'
                    : 'bg-stone-50 border-stone-200 text-slate-700 hover:border-stone-300'
                }`}
              >
                <CreditCard size={16} className="text-blue-700" />
                <span className="text-[11px]">Tarjeta</span>
              </button>
            </div>

            {/* Cash change calculator */}
            {paymentMethod === 'EFECTIVO' ? (
              <div className="p-3 bg-stone-50 rounded-xl border border-stone-200 space-y-2">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-semibold text-slate-700">Monto Recibido:</span>
                  <input
                    type="number"
                    value={cashReceived || ''}
                    onChange={e => setCashReceived(Number(e.target.value))}
                    placeholder={`S/. ${ticketPrice.toFixed(2)}`}
                    className="w-24 px-2 py-1 rounded-lg bg-white border border-stone-300 text-right font-bold text-xs text-slate-900 focus:outline-none focus:border-emerald-600"
                  />
                </div>

                {/* Quick Bills Buttons */}
                <div className="grid grid-cols-4 gap-1">
                  {[20, 50, 100, ticketPrice].map((val, idx) => (
                    <button
                      key={idx}
                      type="button"
                      onClick={() => setCashReceived(val)}
                      className="py-1 rounded bg-white hover:bg-stone-100 border border-stone-200 text-[10px] font-bold text-slate-700"
                    >
                      S/. {val}
                    </button>
                  ))}
                </div>

                <div className="flex items-center justify-between text-xs pt-1.5 border-t border-stone-200 font-mono">
                  <span className="text-slate-600 font-sans text-[11px]">Vuelto al cliente:</span>
                  <span className="font-black text-amber-900 text-sm">
                    {formatCurrency(changeGiven)}
                  </span>
                </div>
              </div>
            ) : (
              <div className="p-3 bg-purple-50/60 rounded-xl border border-purple-200 text-center text-xs text-purple-950 font-medium">
                Listo para cobrar S/. {ticketPrice.toFixed(2)} vía transferencia o tarjeta.
              </div>
            )}
          </div>

          <div className="p-2.5 rounded-xl bg-emerald-50 border border-emerald-200 text-center">
            <span className="text-[10px] uppercase font-bold text-emerald-800 tracking-wider block">Total a Cobrar</span>
            <span className="text-xl font-black font-display text-emerald-950">{formatCurrency(ticketPrice)}</span>
          </div>
        </div>

        {/* Column 3 (5/12): Step 3 - Physical Ticket Barcode Scanner Viewport & Feedback */}
        <div className="lg:col-span-5 p-4 rounded-2xl bg-white border border-stone-200 shadow-2xs space-y-3">
          <div className="flex items-center justify-between border-b border-stone-100 pb-2">
            <div className="flex items-center gap-1.5">
              <span className="w-5 h-5 rounded-full bg-emerald-700 text-white font-bold text-[11px] flex items-center justify-center">
                3
              </span>
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-900">
                Escanear Código del Boleto Físico
              </h3>
            </div>
            <span className="text-[11px] font-semibold text-emerald-800 bg-emerald-50 px-2 py-0.5 rounded border border-emerald-200">
              Listo para escanear
            </span>
          </div>

          {/* Light-Theme Barcode Scanner Box */}
          <div className="p-3.5 rounded-xl bg-gradient-to-br from-emerald-50/60 via-stone-50 to-amber-50/30 border-2 border-dashed border-emerald-300 space-y-3">
            <div className="flex items-center justify-between text-xs">
              <span className="text-emerald-900 flex items-center gap-1 font-bold text-[11px]">
                <ScanBarcode size={15} className="text-emerald-700" />
                LECTOR ÓPTICO DE TAQUILLA
              </span>
              <span className="text-[10px] text-slate-500 font-medium">Talonario: {selectedCategory.shortName}</span>
            </div>

            {/* Input and Action */}
            <div className="flex gap-2">
              <input
                type="text"
                placeholder="Escanea código de barras o escribe número..."
                value={scannedBarcodeInput}
                onChange={e => setScannedBarcodeInput(e.target.value)}
                onKeyDown={e => e.key === 'Enter' && handleScanAndActivate()}
                className="flex-1 px-3 py-1.5 rounded-xl bg-white border border-stone-300 text-xs font-mono text-slate-900 placeholder-slate-400 focus:outline-none focus:border-emerald-600 shadow-2xs"
              />
              
              <button
                type="button"
                onClick={() => handleScanAndActivate()}
                disabled={!scannedBarcodeInput.trim() || isScanning}
                className="px-4 py-1.5 rounded-xl bg-emerald-700 hover:bg-emerald-600 disabled:opacity-40 text-white text-xs font-bold uppercase tracking-wider flex items-center gap-1 transition shadow-2xs"
              >
                <Zap size={14} />
                <span>{isScanning ? 'Activando...' : 'Activar'}</span>
              </button>
            </div>

            {/* Quick 1-Click Physical Ticket Selector from Counter */}
            <div className="pt-2 border-t border-stone-200 space-y-1.5">
              <div className="flex items-center justify-between text-[10px]">
                <span className="text-slate-600 font-medium">
                  Boletos disponibles en mano:
                </span>
                <span className="text-amber-800 font-bold">1-clic para simular escaneo</span>
              </div>

              <div className="flex flex-wrap gap-1 max-h-24 overflow-y-auto">
                {preEmittedStock.length === 0 ? (
                  <div className="text-[10px] text-slate-400 py-1">
                    No quedan boletos en talonario. Genera un lote en Módulo 1.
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
                      className="px-2 py-1 rounded-lg bg-white hover:bg-emerald-50 hover:border-emerald-400 border border-stone-300 text-slate-800 text-[10px] font-mono transition flex items-center gap-1 shadow-2xs font-semibold"
                      title="Simular escaneo de este boleto físico"
                    >
                      <ScanBarcode size={10} className="text-emerald-700" />
                      <span>{t.serialNumber}</span>
                    </button>
                  ))
                )}
              </div>
            </div>
          </div>

          {/* Feedback Card */}
          {activationResult && (
            <div className={`p-3 rounded-xl border transition-all animate-fadeIn ${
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
                    {activationResult.success ? '¡Entrada Activada con Éxito!' : 'Error de Activación'}
                  </h4>
                  <p className="text-[11px] font-medium">
                    {activationResult.message}
                  </p>

                  {activationResult.ticket && (
                    <div className="mt-1.5 pt-1.5 border-t border-emerald-200 font-mono text-[10px] flex items-center justify-between gap-1">
                      <span>FOLIO: <strong>{activationResult.ticket.serialNumber}</strong></span>
                      <span className="px-2 py-0.2 rounded bg-emerald-200 text-emerald-950 font-bold text-[9px]">
                        LISTO PARA PUERTA
                      </span>
                    </div>
                  )}
                </div>
              </div>

              {activationResult.success && activationResult.ticket && (
                <div className="mt-2 pt-2 border-t border-emerald-200 flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      setPrintModalTickets([activationResult.ticket!]);
                      setIsPrintModalOpen(true);
                    }}
                    className="flex-1 py-1.5 rounded-lg bg-white hover:bg-emerald-100 border border-emerald-300 text-emerald-950 text-xs font-bold flex items-center justify-center gap-1 transition"
                  >
                    <Printer size={13} />
                    <span>Ver Comprobante</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setActiveModule('ACCESS')}
                    className="flex-1 py-1.5 rounded-lg bg-emerald-700 hover:bg-emerald-600 text-white text-xs font-bold flex items-center justify-center gap-1 transition shadow-2xs"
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

      {/* Cashier Shift Modal */}
      {isShiftModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs">
          <div className="w-full max-w-md bg-white border border-stone-300 rounded-2xl p-5 shadow-2xl space-y-4">
            <h3 className="text-base font-bold font-display text-slate-900">
              Resumen y Cierre de Caja
            </h3>

            <div className="space-y-2 text-xs text-slate-800">
              <div className="flex justify-between p-2.5 rounded-xl bg-stone-50 border border-stone-200">
                <span className="text-slate-600">Cajero en turno:</span>
                <span className="font-bold text-slate-900">{activeShift.cashierName}</span>
              </div>
              <div className="flex justify-between p-2.5 rounded-xl bg-stone-50 border border-stone-200">
                <span className="text-slate-600">Dinero inicial en caja:</span>
                <span className="text-slate-900 font-bold">{formatCurrency(activeShift.initialCash)}</span>
              </div>
              <div className="flex justify-between p-2.5 rounded-xl bg-stone-50 border border-stone-200">
                <span className="text-slate-600">Total cobrado en efectivo:</span>
                <span className="text-emerald-900 font-bold">{formatCurrency(activeShift.totalCashSales)}</span>
              </div>
              <div className="flex justify-between p-2.5 rounded-xl bg-stone-50 border border-stone-200">
                <span className="text-slate-600">Total cobrado digital (Yape / POS):</span>
                <span className="text-purple-900 font-bold">{formatCurrency(activeShift.totalDigitalSales)}</span>
              </div>
              <div className="flex justify-between p-2.5 rounded-xl bg-stone-50 border border-stone-200 text-sm">
                <span className="text-slate-700 font-semibold">Total de entradas vendidas:</span>
                <span className="font-bold text-amber-900">{activeShift.totalTicketsSold} entradas</span>
              </div>
            </div>

            <div className="flex items-center gap-2 pt-1">
              <button
                type="button"
                onClick={() => setIsShiftModalOpen(false)}
                className="flex-1 py-2 rounded-xl bg-stone-100 hover:bg-stone-200 text-xs font-semibold text-slate-700 transition border border-stone-300"
              >
                Volver
              </button>
              <button
                type="button"
                onClick={() => {
                  closeShift();
                  setIsShiftModalOpen(false);
                }}
                className="flex-1 py-2 rounded-xl bg-rose-700 hover:bg-rose-600 text-xs font-bold text-white transition shadow-2xs"
              >
                Cerrar Turno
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
