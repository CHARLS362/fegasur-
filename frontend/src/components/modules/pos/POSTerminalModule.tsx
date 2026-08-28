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

  // Workflow Steps: 1 = Select Plan, 2 = Payment & Barcode Scan Activation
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
    }, 300);
  };

  return (
    <div className="space-y-8 animate-fadeIn text-slate-900">
      
      {/* Module Title Banner */}
      <div className="p-6 rounded-3xl bg-white border border-stone-200 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-amber-700">
            <ShoppingBag size={16} />
            <span>Ventanilla de Boletería Oficial</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-black font-display text-slate-900 tracking-tight mt-1">
            Venta y Activación de Entradas
          </h1>
          <p className="text-sm text-slate-600 mt-1 max-w-2xl">
            1. Elige el tipo de entrada, 2. Confirma el cobro, y 3. <strong>Escanea la entrada física del talonario</strong> para habilitarle el ingreso al cliente en tiempo real.
          </p>
        </div>

        {/* Cashier Shift Capsule */}
        <div className="flex items-center gap-3">
          <div className="px-4 py-2 rounded-2xl bg-emerald-50 border border-emerald-200 text-xs flex flex-col items-end">
            <div className="flex items-center gap-1.5 text-emerald-950 font-bold">
              <UserCheck size={14} className="text-emerald-700" />
              <span>Cajero: {activeShift.cashierName}</span>
            </div>
            <span className="text-[11px] text-slate-600 font-medium">{activeShift.posStation}</span>
          </div>

          <button
            onClick={() => setIsShiftModalOpen(true)}
            className="px-4 py-2.5 rounded-2xl bg-stone-100 hover:bg-stone-200 border border-stone-300 text-xs text-slate-800 font-bold transition shadow-2xs"
          >
            Arqueo de Caja
          </button>
        </div>
      </div>

      {/* Main POS Workflow Stage (Grid 12 cols) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        
        {/* Left Column (6/12): Step 1 & 2 */}
        <div className="lg:col-span-6 space-y-6">
          
          <div className="p-6 rounded-3xl bg-white border border-stone-200 shadow-sm space-y-5">
            <div className="flex items-center justify-between border-b border-stone-100 pb-3">
              <div className="flex items-center gap-2">
                <span className="w-6 h-6 rounded-full bg-emerald-700 text-white font-bold text-xs flex items-center justify-center">
                  1
                </span>
                <h3 className="text-sm font-bold uppercase tracking-wider text-slate-900">
                  ¿Qué entrada desea comprar el cliente?
                </h3>
              </div>
              <span className="text-xs text-slate-500 font-medium">
                {preEmittedStock.length} disponibles en mano
              </span>
            </div>

            {/* Category Cards */}
            <div className="space-y-2.5">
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
                    className={`w-full p-4 rounded-2xl border text-left transition-all flex items-center justify-between gap-4 ${
                      isSelected
                        ? 'bg-amber-50/80 border-amber-500 ring-2 ring-amber-300 shadow-xs'
                        : 'bg-stone-50/70 border-stone-200 hover:border-stone-300 hover:bg-stone-50'
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <div 
                        className="w-3.5 h-3.5 rounded-full shrink-0" 
                        style={{ backgroundColor: cat.colorScheme.primary }}
                      />
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="text-xs font-bold text-slate-900">
                            {cat.name}
                          </span>
                          <span className="text-[10px] px-2 py-0.5 rounded-md font-semibold bg-white border border-stone-200 text-slate-700">
                            {stockCount} en talonario
                          </span>
                        </div>
                        <p className="text-[11px] text-slate-500 line-clamp-1 mt-0.5 font-medium">
                          {cat.sectorName}
                        </p>
                      </div>
                    </div>

                    <div className="text-right shrink-0">
                      <span className="text-base font-black font-display text-emerald-950 block">
                        {formatCurrency(cat.price)}
                      </span>
                    </div>
                  </button>
                );
              })}
            </div>

            {/* Payment Method Selector */}
            <div className="pt-3 border-t border-stone-100 space-y-3">
              <div className="flex items-center gap-2">
                <span className="w-6 h-6 rounded-full bg-emerald-700 text-white font-bold text-xs flex items-center justify-center">
                  2
                </span>
                <h4 className="text-xs font-bold uppercase tracking-wider text-slate-800">
                  ¿Cómo va a pagar el cliente?
                </h4>
              </div>

              <div className="grid grid-cols-3 gap-2">
                <button
                  type="button"
                  onClick={() => setPaymentMethod('EFECTIVO')}
                  className={`p-3 rounded-2xl border text-xs font-bold flex flex-col items-center gap-1.5 transition ${
                    paymentMethod === 'EFECTIVO'
                      ? 'bg-emerald-50 border-emerald-500 text-emerald-950 shadow-2xs'
                      : 'bg-stone-50 border-stone-200 text-slate-700 hover:border-stone-300'
                  }`}
                >
                  <Banknote size={18} className="text-emerald-700" />
                  <span>Efectivo</span>
                </button>

                <button
                  type="button"
                  onClick={() => setPaymentMethod('YAPE_PLIN')}
                  className={`p-3 rounded-2xl border text-xs font-bold flex flex-col items-center gap-1.5 transition ${
                    paymentMethod === 'YAPE_PLIN'
                      ? 'bg-purple-50 border-purple-500 text-purple-950 shadow-2xs'
                      : 'bg-stone-50 border-stone-200 text-slate-700 hover:border-stone-300'
                  }`}
                >
                  <QrCode size={18} className="text-purple-700" />
                  <span>Yape / Plin</span>
                </button>

                <button
                  type="button"
                  onClick={() => setPaymentMethod('TARJETA_POS')}
                  className={`p-3 rounded-2xl border text-xs font-bold flex flex-col items-center gap-1.5 transition ${
                    paymentMethod === 'TARJETA_POS'
                      ? 'bg-blue-50 border-blue-500 text-blue-950 shadow-2xs'
                      : 'bg-stone-50 border-stone-200 text-slate-700 hover:border-stone-300'
                  }`}
                >
                  <CreditCard size={18} className="text-blue-700" />
                  <span>Tarjeta</span>
                </button>
              </div>

              {/* Cash change calculator */}
              {paymentMethod === 'EFECTIVO' && (
                <div className="p-3.5 bg-stone-50 rounded-2xl border border-stone-200 space-y-2">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-semibold text-slate-700">Monto entregado por el cliente:</span>
                    <input
                      type="number"
                      value={cashReceived || ''}
                      onChange={e => setCashReceived(Number(e.target.value))}
                      placeholder={`S/. ${ticketPrice.toFixed(2)}`}
                      className="w-28 px-2.5 py-1.5 rounded-xl bg-white border border-stone-300 text-right font-bold text-slate-900 focus:outline-none focus:border-emerald-600"
                    />
                  </div>

                  <div className="flex items-center justify-between text-xs pt-2 border-t border-stone-200 font-mono">
                    <span className="text-slate-600 font-sans font-medium">Vuelto a entregar al cliente:</span>
                    <span className="font-black text-amber-900 text-base">
                      {formatCurrency(changeGiven)}
                    </span>
                  </div>
                </div>
              )}
            </div>

          </div>

        </div>

        {/* Right Column (6/12): Step 3 - Light Theme Barcode Scanner Viewport */}
        <div className="lg:col-span-6 space-y-6">
          
          <div className="p-6 rounded-3xl bg-white border border-stone-200 shadow-sm space-y-5">
            <div className="flex items-center justify-between border-b border-stone-100 pb-3">
              <div className="flex items-center gap-2">
                <span className="w-6 h-6 rounded-full bg-emerald-700 text-white font-bold text-xs flex items-center justify-center">
                  3
                </span>
                <h3 className="text-sm font-bold uppercase tracking-wider text-slate-900">
                  Escanea el Código del Boleto Físico
                </h3>
              </div>
              <span className="text-xs font-bold text-emerald-900 bg-emerald-50 px-2.5 py-1 rounded-md border border-emerald-200">
                COBRAR: {formatCurrency(ticketPrice)}
              </span>
            </div>

            <p className="text-xs text-slate-600">
              Toma el boleto físico del talonario y <strong>pásalo por la lectora de código de barras</strong> para activarlo en tiempo real:
            </p>

            {/* LIGHT-THEME Barcode Scanner Viewport */}
            <div className="p-5 rounded-3xl bg-gradient-to-br from-emerald-50/60 via-stone-50 to-amber-50/40 border-2 border-dashed border-emerald-300 space-y-4 shadow-xs">
              <div className="flex items-center justify-between text-xs">
                <span className="text-emerald-900 flex items-center gap-1.5 font-bold">
                  <ScanBarcode size={17} className="text-emerald-700" />
                  LECTOR DE BARRAS DE TAQUILLA
                </span>
                <span className="text-[11px] font-semibold text-emerald-800 bg-emerald-100/80 px-2.5 py-0.5 rounded-full border border-emerald-300">
                  Listo para escanear
                </span>
              </div>

              {/* Barcode Input Form */}
              <div className="flex gap-2">
                <input
                  type="text"
                  placeholder="Escanea o escribe el número de la entrada..."
                  value={scannedBarcodeInput}
                  onChange={e => setScannedBarcodeInput(e.target.value)}
                  onKeyDown={e => e.key === 'Enter' && handleScanAndActivate()}
                  className="flex-1 px-3.5 py-2.5 rounded-xl bg-white border border-stone-300 text-xs font-mono text-slate-900 placeholder-slate-400 focus:outline-none focus:border-emerald-600 focus:ring-2 focus:ring-emerald-200 shadow-2xs"
                />
                
                <button
                  type="button"
                  onClick={() => handleScanAndActivate()}
                  disabled={!scannedBarcodeInput.trim() || isScanning}
                  className="px-5 py-2.5 rounded-xl bg-emerald-700 hover:bg-emerald-600 disabled:opacity-40 text-white text-xs font-bold uppercase tracking-wider flex items-center gap-1.5 transition shadow-xs"
                >
                  <Zap size={15} />
                  <span>{isScanning ? 'Activando...' : 'Activar Entrada'}</span>
                </button>
              </div>

              {/* Quick 1-Click Physical Ticket Selector from Counter */}
              <div className="pt-3 border-t border-stone-200/80 space-y-2">
                <div className="flex items-center justify-between text-[11px]">
                  <span className="text-slate-700 font-semibold">
                    Entradas en el Mostrador ({selectedCategory.shortName}):
                  </span>
                  <span className="text-amber-800 text-[10px] font-bold">Haz 1-clic para simular el escaneo</span>
                </div>

                <div className="flex flex-wrap gap-1.5 max-h-28 overflow-y-auto pr-1">
                  {preEmittedStock.length === 0 ? (
                    <div className="text-[11px] text-slate-500 py-1">
                      No quedan entradas disponibles en talonario. Crea un lote en la sección de Talonarios.
                    </div>
                  ) : (
                    preEmittedStock.slice(0, 8).map(t => (
                      <button
                        key={t.id}
                        type="button"
                        onClick={() => {
                          setScannedBarcodeInput(t.serialNumber);
                          handleScanAndActivate(t.serialNumber);
                        }}
                        className="px-3 py-1.5 rounded-xl bg-white hover:bg-emerald-50 hover:border-emerald-400 border border-stone-300 text-slate-800 text-[11px] font-mono transition flex items-center gap-1.5 shadow-2xs font-semibold"
                        title="Simular escaneo de esta entrada física"
                      >
                        <ScanBarcode size={12} className="text-emerald-700" />
                        <span>{t.serialNumber}</span>
                      </button>
                    ))
                  )}
                </div>
              </div>
            </div>

            {/* Live Activation Result Feedback Card */}
            {activationResult && (
              <div className={`p-4 rounded-3xl border transition-all duration-300 animate-fadeIn ${
                activationResult.success
                  ? 'bg-emerald-50 border-emerald-300 text-emerald-950'
                  : 'bg-rose-50 border-rose-300 text-rose-950'
              }`}>
                <div className="flex items-start gap-3">
                  {activationResult.success ? (
                    <CheckCircle2 size={24} className="text-emerald-700 shrink-0 mt-0.5" />
                  ) : (
                    <AlertTriangle size={24} className="text-rose-700 shrink-0 mt-0.5" />
                  )}

                  <div className="space-y-1 flex-1">
                    <h4 className="text-xs font-bold uppercase tracking-wider">
                      {activationResult.success ? '¡Entrada Cobrada y Activada!' : 'No se pudo activar'}
                    </h4>
                    <p className="text-xs font-medium">
                      {activationResult.message}
                    </p>

                    {activationResult.ticket && (
                      <div className="mt-2 pt-2 border-t border-emerald-200 font-mono text-[11px] flex flex-wrap items-center justify-between gap-2">
                        <span>Nº BOLETO: <strong>{activationResult.ticket.serialNumber}</strong></span>
                        <span className="px-2.5 py-0.5 rounded-full bg-emerald-200 text-emerald-950 font-bold text-[10px]">
                          VÁLIDO PARA INGRESAR POR PUERTA
                        </span>
                      </div>
                    )}
                  </div>
                </div>

                {activationResult.success && activationResult.ticket && (
                  <div className="mt-3 pt-2.5 border-t border-emerald-200 flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        setPrintModalTickets([activationResult.ticket!]);
                        setIsPrintModalOpen(true);
                      }}
                      className="flex-1 py-2 rounded-xl bg-white hover:bg-emerald-100 border border-emerald-300 text-emerald-950 text-xs font-bold flex items-center justify-center gap-1.5 transition"
                    >
                      <Printer size={14} />
                      <span>Ver Comprobante</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => setActiveModule('ACCESS')}
                      className="flex-1 py-2 rounded-xl bg-emerald-700 hover:bg-emerald-600 text-white text-xs font-bold flex items-center justify-center gap-1.5 transition shadow-xs"
                    >
                      <span>Probar Ingreso en Puerta</span>
                      <ArrowRight size={14} />
                    </button>
                  </div>
                )}
              </div>
            )}

          </div>

        </div>

      </div>

      {/* Cashier Shift Modal */}
      {isShiftModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs">
          <div className="w-full max-w-md bg-white border border-stone-300 rounded-3xl p-6 shadow-2xl space-y-5">
            <h3 className="text-lg font-bold font-display text-slate-900">
              Resumen y Cierre de Caja
            </h3>

            <div className="space-y-3 text-xs text-slate-800">
              <div className="flex justify-between p-3 rounded-xl bg-stone-50 border border-stone-200">
                <span className="text-slate-600">Cajero en turno:</span>
                <span className="font-bold text-slate-900">{activeShift.cashierName}</span>
              </div>
              <div className="flex justify-between p-3 rounded-xl bg-stone-50 border border-stone-200">
                <span className="text-slate-600">Dinero inicial en caja:</span>
                <span className="text-slate-900 font-bold">{formatCurrency(activeShift.initialCash)}</span>
              </div>
              <div className="flex justify-between p-3 rounded-xl bg-stone-50 border border-stone-200">
                <span className="text-slate-600">Total cobrado en efectivo:</span>
                <span className="text-emerald-900 font-bold">{formatCurrency(activeShift.totalCashSales)}</span>
              </div>
              <div className="flex justify-between p-3 rounded-xl bg-stone-50 border border-stone-200">
                <span className="text-slate-600">Total cobrado digital (Yape / POS):</span>
                <span className="text-purple-900 font-bold">{formatCurrency(activeShift.totalDigitalSales)}</span>
              </div>
              <div className="flex justify-between p-3 rounded-xl bg-stone-50 border border-stone-200 text-sm">
                <span className="text-slate-700 font-semibold">Total de entradas vendidas:</span>
                <span className="font-bold text-amber-900">{activeShift.totalTicketsSold} entradas</span>
              </div>
            </div>

            <div className="flex items-center gap-3 pt-2">
              <button
                type="button"
                onClick={() => setIsShiftModalOpen(false)}
                className="flex-1 py-2.5 rounded-xl bg-stone-100 hover:bg-stone-200 text-xs font-semibold text-slate-700 transition border border-stone-300"
              >
                Volver a Ventanilla
              </button>
              <button
                type="button"
                onClick={() => {
                  closeShift();
                  setIsShiftModalOpen(false);
                }}
                className="flex-1 py-2.5 rounded-xl bg-rose-700 hover:bg-rose-600 text-xs font-bold text-white transition shadow-xs"
              >
                Cerrar Turno del Día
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
