import React, { useState } from 'react';
import { useFegasur } from '../../../context/FegasurContext';
import { TICKET_CATEGORIES } from '../../../data/categories';
import { TicketCategoryCode, Ticket } from '../../../types';
import { HorizontalTicket } from '../../ticket/HorizontalTicket';
import { StatusBadge } from '../../common/StatusBadge';
import { TicketPrintModal } from '../../ticket/TicketPrintModal';
import { 
  Printer, 
  PlusCircle, 
  Ban, 
  Search, 
  CheckCircle, 
  Sparkles,
  Maximize2,
  Minimize2,
  Scissors,
  HelpCircle,
  FileCheck
} from 'lucide-react';

export const TicketDesignerModule: React.FC = () => {
  const { tickets, generateBatch, revokeTicket } = useFegasur();

  // State for Batch Generation
  const [selectedCategory, setSelectedCategory] = useState<TicketCategoryCode>('VIP_GANADERO');
  const [prefix, setPrefix] = useState('FEGA-2026-VIP');
  const [startNum, setStartNum] = useState(101);
  const [batchCount, setBatchCount] = useState(25);
  const [showBatchSuccess, setShowBatchSuccess] = useState(false);

  // State for Invalidation Desk
  const [revokeSerial, setRevokeSerial] = useState('');
  const [revokeReason, setRevokeReason] = useState('Pérdida de talonario físico');
  const [revokeOperator, setRevokeOperator] = useState('Supervisor de Seguridad');
  const [revokeMessage, setRevokeMessage] = useState<string | null>(null);

  // State for Filter & Print
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('ALL');
  const [printModalTickets, setPrintModalTickets] = useState<Ticket[]>([]);
  const [isPrintModalOpen, setIsPrintModalOpen] = useState(false);
  const [ticketZoom, setTicketZoom] = useState<number>(1);

  // Sample Ticket for Live Designer Preview
  const previewTicket: Ticket = {
    id: 'preview-ticket',
    serialNumber: `${prefix}-${startNum.toString().padStart(5, '0')}`,
    categoryCode: selectedCategory,
    batchId: 'TALONARIO-01',
    status: 'PRE_EMITIDO',
    price: TICKET_CATEGORIES.find(c => c.id === selectedCategory)?.price || 35.0,
    cryptoHash: '9D4E2F1A8C0B7E5D3A1F9C7E5D3A1F9C',
    shortHash: '9D4E2F',
    createdAt: new Date().toISOString()
  };

  const handleCategoryChange = (catId: TicketCategoryCode) => {
    setSelectedCategory(catId);
    if (catId === 'VIP_GANADERO') setPrefix('FEGA-2026-VIP');
    else if (catId === 'GENERAL_ADULTO') setPrefix('FEGA-2026-GEN');
    else if (catId === 'NINOS_ADULTO_MAYOR') setPrefix('FEGA-2026-FAM');
    else if (catId === 'VEHICULAR_RUEDO') setPrefix('FEGA-2026-VEH');
    else if (catId === 'DELEGACION_EXTERIOR') setPrefix('FEGA-2026-EXT');
  };

  const handleGenerateBatch = (e: React.FormEvent) => {
    e.preventDefault();
    generateBatch(selectedCategory, prefix, startNum, Number(batchCount));
    setShowBatchSuccess(true);
    setStartNum(prev => prev + Number(batchCount));
    setTimeout(() => setShowBatchSuccess(false), 3500);
  };

  const handleRevokeSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!revokeSerial.trim()) return;
    revokeTicket(revokeSerial.trim(), revokeReason, revokeOperator);
    setRevokeMessage(`La entrada ${revokeSerial} ha sido anulada. Ya no podrá ser usada para entrar.`);
    setRevokeSerial('');
    setTimeout(() => setRevokeMessage(null), 4000);
  };

  // Filtered Tickets Table
  const filteredTickets = tickets.filter(t => {
    const matchesSearch = t.serialNumber.toLowerCase().includes(searchTerm.toLowerCase()) ||
                          t.shortHash.toLowerCase().includes(searchTerm.toLowerCase()) ||
                          t.batchId.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus = statusFilter === 'ALL' || t.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  return (
    <div className="space-y-8 animate-fadeIn text-slate-900">
      
      {/* Module Title Banner with Human-Friendly Explanation */}
      <div className="p-6 rounded-3xl bg-white border border-stone-200 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-amber-700">
            <Printer size={16} />
            <span>Administración de Entradas Físicas</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-black font-display text-slate-900 tracking-tight mt-1">
            Diseño e Impresión de Talonarios
          </h1>
          <p className="text-sm text-slate-600 mt-1 max-w-2xl">
            Crea los lotes de entradas que se imprimirán físicamente. Estos boletos nacen <strong>desactivados</strong> para evitar fraudes y se activan al momento de venderlos en boletería.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={() => {
              setPrintModalTickets(tickets.slice(0, 6));
              setIsPrintModalOpen(true);
            }}
            className="px-4 py-2.5 rounded-xl bg-emerald-700 hover:bg-emerald-600 text-white text-xs font-bold flex items-center gap-2 shadow-xs transition"
          >
            <Printer size={16} />
            <span>Ver Boletos Listos para Imprenta</span>
          </button>
        </div>
      </div>

      {/* ========================================================================= */}
      {/* FULL-WIDTH PANORAMIC HORIZONTAL TICKET SHOWCASE SECTION */}
      {/* ========================================================================= */}
      <section className="p-6 sm:p-8 rounded-3xl bg-white border border-stone-200 shadow-sm space-y-6">
        
        {/* Showcase Header */}
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 border-b border-stone-100 pb-5">
          <div>
            <div className="flex items-center gap-2">
              <span className="p-2 rounded-xl bg-amber-50 text-amber-800 border border-amber-200">
                <Sparkles size={18} />
              </span>
              <div>
                <h2 className="text-lg sm:text-xl font-bold font-display text-slate-900 leading-tight">
                  Vista Previa del Boleto Horizontal (Tamaño Oficial)
                </h2>
                <p className="text-xs text-slate-500 mt-0.5">
                  El boleto incluye el cuerpo principal informativo y un talón desglosable a la derecha con código de barras y QR.
                </p>
              </div>
            </div>
          </div>

          {/* Controls: Zoom and Tear Hint */}
          <div className="flex items-center gap-3">
            <div className="flex items-center gap-1.5 bg-stone-50 p-1.5 rounded-xl border border-stone-200 text-xs">
              <button
                type="button"
                onClick={() => setTicketZoom(prev => Math.max(0.85, prev - 0.05))}
                className="p-1.5 rounded-lg bg-white hover:bg-stone-200 text-slate-700 border border-stone-200"
                title="Reducir tamaño"
              >
                <Minimize2 size={13} />
              </button>
              <span className="font-bold text-xs px-2 text-slate-800">
                {Math.round(ticketZoom * 100)}%
              </span>
              <button
                type="button"
                onClick={() => setTicketZoom(prev => Math.min(1.15, prev + 0.05))}
                className="p-1.5 rounded-lg bg-white hover:bg-stone-200 text-slate-700 border border-stone-200"
                title="Aumentar tamaño"
              >
                <Maximize2 size={13} />
              </button>
            </div>

            <span className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-emerald-50 text-emerald-900 border border-emerald-300 text-xs font-semibold">
              <Scissors size={14} className="text-emerald-700" />
              <span>Haz clic en el talón derecho para probar el corte</span>
            </span>
          </div>
        </div>

        {/* Panoramic Ticket Stage Container */}
        <div className="p-6 sm:p-10 bg-gradient-to-b from-stone-100/80 via-stone-50 to-stone-100/80 rounded-2xl border border-stone-200 flex items-center justify-center overflow-x-auto shadow-inner">
          <HorizontalTicket 
            ticket={previewTicket} 
            interactiveTear={true}
            showStatusOverlay={true}
            scale={ticketZoom}
            fullWidth={true}
          />
        </div>

        {/* Category Switcher */}
        <div>
          <label className="text-xs font-bold uppercase tracking-wider text-slate-700 block mb-2.5">
            Ver cómo se ve el diseño en cada tipo de entrada:
          </label>
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
            {TICKET_CATEGORIES.map(cat => (
              <button
                key={cat.id}
                onClick={() => handleCategoryChange(cat.id)}
                className={`p-3 rounded-2xl border text-left text-xs transition-all flex flex-col justify-between ${
                  selectedCategory === cat.id
                    ? 'bg-amber-50 border-amber-500 ring-2 ring-amber-300 shadow-xs'
                    : 'bg-white border-stone-200 text-slate-700 hover:border-stone-300 hover:bg-stone-50'
                }`}
              >
                <div className="flex items-center justify-between gap-1">
                  <span 
                    className="w-3 h-3 rounded-full"
                    style={{ backgroundColor: cat.colorScheme.primary }}
                  />
                  <span className="font-bold text-amber-900 text-sm">
                    S/. {cat.price.toFixed(2)}
                  </span>
                </div>
                <span className="font-bold text-slate-900 mt-2 truncate">{cat.name}</span>
                <span className="text-[11px] text-slate-500 truncate mt-0.5">{cat.sectorName}</span>
              </button>
            ))}
          </div>
        </div>

      </section>

      {/* ========================================================================= */}
      {/* 2-COLUMN SECTION: CREAR TALONARIOS & ANULAR ENTRADAS */}
      {/* ========================================================================= */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        
        {/* Left Col (6/12): Formulario para Crear Lotes */}
        <div className="lg:col-span-6 p-6 rounded-3xl bg-white border border-stone-200 shadow-sm space-y-4">
          <div className="flex items-center gap-2 text-sm font-bold uppercase tracking-wider text-emerald-900">
            <PlusCircle size={18} className="text-emerald-700" />
            <span>1. Crear Nuevo Talonario de Boletos</span>
          </div>
          <p className="text-xs text-slate-600">
            Genera una serie de entradas físicas listas para imprimir y entregar a las ventanillas de boletería.
          </p>

          <form onSubmit={handleGenerateBatch} className="space-y-4 pt-1">
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="text-xs font-semibold text-slate-700 block mb-1">
                  Texto de la Serie:
                </label>
                <input
                  type="text"
                  value={prefix}
                  onChange={e => setPrefix(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl bg-stone-50 border border-stone-300 text-xs font-bold text-slate-900 focus:outline-none focus:border-emerald-600 focus:bg-white"
                  required
                />
              </div>

              <div>
                <label className="text-xs font-semibold text-slate-700 block mb-1">
                  Número de Inicio:
                </label>
                <input
                  type="number"
                  value={startNum}
                  onChange={e => setStartNum(Number(e.target.value))}
                  className="w-full px-3 py-2 rounded-xl bg-stone-50 border border-stone-300 text-xs font-bold text-slate-900 focus:outline-none focus:border-emerald-600 focus:bg-white"
                  required
                />
              </div>
            </div>

            <div>
              <label className="text-xs font-semibold text-slate-700 block mb-1">
                ¿Cuántos boletos tendrá este talonario?:
              </label>
              <div className="grid grid-cols-4 gap-2">
                {[10, 25, 50, 100].map(qty => (
                  <button
                    type="button"
                    key={qty}
                    onClick={() => setBatchCount(qty)}
                    className={`py-2 rounded-xl border text-xs font-bold transition ${
                      batchCount === qty
                        ? 'bg-emerald-700 border-emerald-700 text-white shadow-xs'
                        : 'bg-stone-50 border-stone-300 text-slate-700 hover:border-stone-400'
                    }`}
                  >
                    {qty} boletos
                  </button>
                ))}
              </div>
            </div>

            <button
              type="submit"
              className="w-full py-3 rounded-2xl bg-emerald-700 hover:bg-emerald-600 text-white text-xs font-bold uppercase tracking-wider flex items-center justify-center gap-2 shadow-xs transition"
            >
              <FileCheck size={16} />
              <span>Generar Talonario de {batchCount} Boletos</span>
            </button>

            {showBatchSuccess && (
              <div className="p-3.5 rounded-2xl bg-emerald-50 border border-emerald-300 text-xs text-emerald-950 flex items-center gap-2 animate-fadeIn font-medium">
                <CheckCircle size={18} className="text-emerald-700 shrink-0" />
                <span>¡Talonario generado con éxito! Los boletos ya están listos en el sistema.</span>
              </div>
            )}
          </form>
        </div>

        {/* Right Col (6/12): Anular Entradas */}
        <div className="lg:col-span-6 p-6 rounded-3xl bg-white border border-rose-200 shadow-sm space-y-4">
          <div className="flex items-center gap-2 text-sm font-bold uppercase tracking-wider text-rose-900">
            <Ban size={18} className="text-rose-700" />
            <span>2. Anular una Entrada (Pérdida o Robo)</span>
          </div>
          <p className="text-xs text-slate-600">
            Si un talonario o entrada se extravió, ingrésala aquí para bloquear su acceso de inmediato en todas las puertas.
          </p>

          <form onSubmit={handleRevokeSubmit} className="space-y-3 pt-1">
            <div>
              <label className="text-xs font-semibold text-slate-700 block mb-1">
                Número del Boleto a Bloquear:
              </label>
              <input
                type="text"
                placeholder="Ejemplo: FEGA-2026-VIP-00105"
                value={revokeSerial}
                onChange={e => setRevokeSerial(e.target.value)}
                className="w-full px-3 py-2 rounded-xl bg-stone-50 border border-stone-300 text-xs font-bold text-slate-900 focus:outline-none focus:border-rose-600 focus:bg-white"
                required
              />
            </div>

            <div>
              <label className="text-xs font-semibold text-slate-700 block mb-1">
                Motivo de la Anulación:
              </label>
              <select
                value={revokeReason}
                onChange={e => setRevokeReason(e.target.value)}
                className="w-full px-3 py-2 rounded-xl bg-stone-50 border border-stone-300 text-xs text-slate-900 focus:outline-none focus:border-rose-600 font-medium"
              >
                <option value="Pérdida de talonario físico">Pérdida de talonario físico</option>
                <option value="Robo o sustracción de entradas">Robo o sustracción de entradas</option>
                <option value="Boleto físico dañado / código ilegible">Boleto físico dañado / código ilegible</option>
                <option value="Error de emisión / Cambio de boleto">Error de emisión / Cambio de boleto</option>
              </select>
            </div>

            <button
              type="submit"
              className="w-full py-3 rounded-2xl bg-rose-700 hover:bg-rose-600 text-white text-xs font-bold uppercase tracking-wider flex items-center justify-center gap-2 transition shadow-xs"
            >
              <Ban size={16} />
              <span>Bloquear y Anular Entrada</span>
            </button>

            {revokeMessage && (
              <div className="p-3.5 rounded-2xl bg-rose-50 border border-rose-300 text-xs text-rose-950 flex items-center gap-2 animate-fadeIn font-medium">
                <CheckCircle size={18} className="text-rose-700 shrink-0" />
                <span>{revokeMessage}</span>
              </div>
            )}
          </form>
        </div>

      </div>

      {/* Global Inventory Table */}
      <div className="p-6 rounded-3xl bg-white border border-stone-200 shadow-sm space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h3 className="text-base font-bold font-display text-slate-900">
              Registro General de Todas las Entradas ({filteredTickets.length} boletos)
            </h3>
            <p className="text-xs text-slate-500">
              Consulta el estado de cada boleto para saber si está en talonario, vendido o si ya ingresó.
            </p>
          </div>

          {/* Search and Filters */}
          <div className="flex items-center gap-3">
            <div className="relative">
              <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                placeholder="Buscar por número o serie..."
                value={searchTerm}
                onChange={e => setSearchTerm(e.target.value)}
                className="pl-8 pr-3 py-1.5 rounded-xl bg-stone-50 border border-stone-300 text-xs text-slate-900 placeholder-slate-400 focus:outline-none focus:border-emerald-600"
              />
            </div>

            <select
              value={statusFilter}
              onChange={e => setStatusFilter(e.target.value)}
              className="px-3 py-1.5 rounded-xl bg-stone-50 border border-stone-300 text-xs text-slate-800 focus:outline-none focus:border-emerald-600 font-medium"
            >
              <option value="ALL">Todos los Estados</option>
              <option value="PRE_EMITIDO">En Talonario (Sin Vender)</option>
              <option value="ACTIVADO">Vendidos (Listo para Entrar)</option>
              <option value="INGRESADO">Ya Ingresaron al Evento</option>
              <option value="DADO_DE_BAJA">Anulados / Bloqueados</option>
            </select>
          </div>
        </div>

        {/* Table */}
        <div className="overflow-x-auto rounded-2xl border border-stone-200">
          <table className="w-full text-left text-xs text-slate-800">
            <thead className="bg-stone-100 text-[11px] font-bold text-slate-700 border-b border-stone-200">
              <tr>
                <th className="p-3.5">Número de Boleto</th>
                <th className="p-3.5">Tipo de Entrada</th>
                <th className="p-3.5">Talonario</th>
                <th className="p-3.5">Estado Actual</th>
                <th className="p-3.5">Precio</th>
                <th className="p-3.5 text-right">Acción</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-stone-100">
              {filteredTickets.slice(0, 12).map((t) => (
                <tr key={t.id} className="hover:bg-stone-50 transition">
                  <td className="p-3.5 font-bold font-mono text-slate-900">{t.serialNumber}</td>
                  <td className="p-3.5 text-slate-700 font-medium">{t.categoryCode}</td>
                  <td className="p-3.5 text-slate-500 font-mono">{t.batchId}</td>
                  <td className="p-3.5">
                    <StatusBadge status={t.status} size="sm" />
                  </td>
                  <td className="p-3.5 text-emerald-900 font-bold">S/. {t.price.toFixed(2)}</td>
                  <td className="p-3.5 text-right">
                    <button
                      onClick={() => {
                        setPrintModalTickets([t]);
                        setIsPrintModalOpen(true);
                      }}
                      className="px-3 py-1 rounded-lg bg-stone-100 hover:bg-stone-200 text-slate-800 text-xs font-semibold border border-stone-300 transition"
                    >
                      Ver Entrada
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Print Modal */}
      <TicketPrintModal
        tickets={printModalTickets}
        isOpen={isPrintModalOpen}
        onClose={() => setIsPrintModalOpen(false)}
      />

    </div>
  );
};
