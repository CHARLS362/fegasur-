import React, { useState } from 'react';
import { useFegasur } from '../../../context/FegasurContext';
import { TicketCategoryCode, Ticket } from '../../../types';
import { HorizontalTicket } from '../../ticket/HorizontalTicket';
import { StatusBadge } from '../../common/StatusBadge';
import { TicketPrintModal } from '../../ticket/TicketPrintModal';
import { formatCurrency } from '../../../utils/formatters';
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
  FileCheck,
  Tag,
  Sliders,
  Layers,
  Save
} from 'lucide-react';

export const TicketDesignerModule: React.FC = () => {
  const { 
    tickets, 
    categories, 
    updateCategoryPrice, 
    generateBatch, 
    revokeTicket 
  } = useFegasur();

  // State for Batch Generation
  const [selectedCategory, setSelectedCategory] = useState<TicketCategoryCode>('VIP_GANADERO');
  const [prefix, setPrefix] = useState('FEGA-2026-VIP');
  const [startNum, setStartNum] = useState(101);
  const [batchCount, setBatchCount] = useState(25);
  const [showBatchSuccess, setShowBatchSuccess] = useState(false);

  // State for Price Management
  const [editingPrices, setEditingPrices] = useState<Record<string, number>>(() => {
    const map: Record<string, number> = {};
    categories.forEach(c => { map[c.id] = c.price; });
    return map;
  });
  const [priceSaveMessage, setPriceSaveMessage] = useState<string | null>(null);

  // State for Invalidation Desk
  const [revokeSerial, setRevokeSerial] = useState('');
  const [revokeReason, setRevokeReason] = useState('Pérdida de talonario físico');
  const [revokeOperator, setRevokeOperator] = useState('Administrador General');
  const [revokeMessage, setRevokeMessage] = useState<string | null>(null);

  // State for Filter & Print
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('ALL');
  const [printModalTickets, setPrintModalTickets] = useState<Ticket[]>([]);
  const [isPrintModalOpen, setIsPrintModalOpen] = useState(false);
  const [ticketZoom, setTicketZoom] = useState<number>(1);

  const currentCategoryData = categories.find(c => c.id === selectedCategory) || categories[0];

  // Sample Ticket for Live Designer Preview
  const previewTicket: Ticket = {
    id: 'preview-ticket',
    serialNumber: `${prefix}-${startNum.toString().padStart(5, '0')}`,
    categoryCode: selectedCategory,
    batchId: 'TALONARIO-01',
    status: 'PRE_EMITIDO',
    price: currentCategoryData.price,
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

  const handleSavePrice = (catId: TicketCategoryCode) => {
    const newPrice = editingPrices[catId];
    if (newPrice !== undefined && newPrice >= 0) {
      updateCategoryPrice(catId, newPrice);
      setPriceSaveMessage(`Tarifa actualizada para ${catId}: S/. ${newPrice.toFixed(2)}`);
      setTimeout(() => setPriceSaveMessage(null), 3000);
    }
  };

  const handleRevokeSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!revokeSerial.trim()) return;
    revokeTicket(revokeSerial.trim(), revokeReason, revokeOperator);
    setRevokeMessage(`La serie física ${revokeSerial} ha sido bloqueada y anulada.`);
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
    <div className="space-y-5 animate-fadeIn text-slate-900">
      
      {/* Top Banner */}
      <div className="px-5 py-3.5 rounded-2xl bg-white border border-stone-200 shadow-2xs flex flex-col md:flex-row md:items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="p-2 rounded-xl bg-amber-50 text-amber-800 border border-amber-200">
            <Sliders size={18} />
          </div>
          <div>
            <h1 className="text-base sm:text-lg font-black font-display text-slate-900 tracking-tight leading-none">
              Gestión Operativa de Ticketería, Precios y Serialización
            </h1>
            <p className="text-xs text-slate-500 mt-0.5">
              Administración central de tarifas, emisión de talonarios físicos para imprenta y control de seguridad.
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => {
              setPrintModalTickets(tickets.slice(0, 6));
              setIsPrintModalOpen(true);
            }}
            className="px-3.5 py-1.5 rounded-xl bg-emerald-700 hover:bg-emerald-600 text-white text-xs font-bold flex items-center gap-1.5 shadow-2xs transition"
          >
            <Printer size={14} />
            <span>Boletos para Imprenta</span>
          </button>
        </div>
      </div>

      {/* ========================================================================= */}
      {/* 1. HORIZONTAL TICKET SHOWCASE CANVAS */}
      {/* ========================================================================= */}
      <section className="p-5 rounded-2xl bg-white border border-stone-200 shadow-2xs space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-stone-100 pb-3">
          <div>
            <h2 className="text-sm font-bold font-display text-slate-900 flex items-center gap-1.5">
              <Sparkles size={16} className="text-amber-600" />
              <span>Diseño del Boleto Horizontal Oficial (Proporción Panorámica 3.5:1)</span>
            </h2>
            <p className="text-[11px] text-slate-500">
              Formato ferial con talón de control desglosable a la derecha con código de barras Code-128 y QR HMAC.
            </p>
          </div>

          {/* Controls: Zoom & Tear */}
          <div className="flex items-center gap-2">
            <div className="flex items-center gap-1 bg-stone-50 p-1 rounded-xl border border-stone-200 text-xs">
              <button
                type="button"
                onClick={() => setTicketZoom(prev => Math.max(0.85, prev - 0.05))}
                className="p-1 rounded bg-white hover:bg-stone-200 text-slate-700 border border-stone-200"
                title="Reducir"
              >
                <Minimize2 size={12} />
              </button>
              <span className="font-bold text-[11px] px-1.5 text-slate-800">
                {Math.round(ticketZoom * 100)}%
              </span>
              <button
                type="button"
                onClick={() => setTicketZoom(prev => Math.min(1.15, prev + 0.05))}
                className="p-1 rounded bg-white hover:bg-stone-200 text-slate-700 border border-stone-200"
                title="Aumentar"
              >
                <Maximize2 size={12} />
              </button>
            </div>

            <span className="hidden sm:inline-flex items-center gap-1 px-2.5 py-1 rounded-xl bg-emerald-50 text-emerald-900 border border-emerald-300 text-[11px] font-semibold">
              <Scissors size={12} className="text-emerald-700" />
              <span>Prueba el corte en el talón derecho</span>
            </span>
          </div>
        </div>

        {/* Panoramic Canvas Stage */}
        <div className="p-4 sm:p-6 bg-gradient-to-b from-stone-100/80 via-stone-50 to-stone-100/80 rounded-2xl border border-stone-200 flex items-center justify-center overflow-x-auto shadow-inner">
          <HorizontalTicket 
            ticket={previewTicket} 
            interactiveTear={true}
            showStatusOverlay={true}
            scale={ticketZoom}
            fullWidth={true}
          />
        </div>

        {/* Category Selector */}
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-2 pt-1">
          {categories.map(cat => (
            <button
              key={cat.id}
              onClick={() => handleCategoryChange(cat.id)}
              className={`p-2.5 rounded-xl border text-left text-xs transition-all flex flex-col justify-between ${
                selectedCategory === cat.id
                  ? 'bg-amber-50 border-amber-500 ring-2 ring-amber-300 shadow-2xs'
                  : 'bg-stone-50/70 border-stone-200 text-slate-700 hover:border-stone-300 hover:bg-stone-100'
              }`}
            >
              <div className="flex items-center justify-between gap-1">
                <span 
                  className="w-2.5 h-2.5 rounded-full" 
                  style={{ backgroundColor: cat.colorScheme.primary }}
                />
                <span className="font-black text-emerald-950 font-display text-xs">
                  {formatCurrency(cat.price)}
                </span>
              </div>
              <span className="font-bold text-slate-900 mt-1.5 truncate text-[11px]">{cat.name}</span>
              <span className="text-[10px] text-slate-500 truncate mt-0.5">{cat.sectorName}</span>
            </button>
          ))}
        </div>
      </section>

      {/* ========================================================================= */}
      {/* 2. OPERATIONAL MANAGEMENT: PRICING & SERIALIZATION & REVOCATION */}
      {/* ========================================================================= */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        
        {/* Panel 1 (4/12): Gestión y Edición de Precios de Entradas */}
        <div className="lg:col-span-4 p-4 rounded-2xl bg-white border border-stone-200 shadow-2xs space-y-3">
          <div className="flex items-center justify-between border-b border-stone-100 pb-2">
            <div className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-slate-900">
              <Tag size={15} className="text-emerald-700" />
              <span>1. Configurar Tarifas (Precios en Soles)</span>
            </div>
          </div>
          
          <p className="text-[11px] text-slate-500">
            Ajusta los precios oficiales en Soles que cobrarán los cajeros en las taquillas:
          </p>

          <div className="space-y-2">
            {categories.map(cat => (
              <div key={cat.id} className="p-2.5 rounded-xl bg-stone-50 border border-stone-200 flex items-center justify-between gap-2">
                <div className="min-w-0">
                  <div className="text-xs font-bold text-slate-900 truncate">{cat.name}</div>
                  <div className="text-[10px] text-slate-500 truncate">{cat.sectorName}</div>
                </div>

                <div className="flex items-center gap-1.5 shrink-0">
                  <span className="text-xs font-bold text-slate-700">S/.</span>
                  <input
                    type="number"
                    value={editingPrices[cat.id] ?? cat.price}
                    onChange={e => setEditingPrices({ ...editingPrices, [cat.id]: Number(e.target.value) })}
                    className="w-16 px-1.5 py-1 rounded-lg bg-white border border-stone-300 text-right font-bold text-xs text-slate-900 focus:outline-none focus:border-emerald-600"
                  />
                  <button
                    type="button"
                    onClick={() => handleSavePrice(cat.id)}
                    className="p-1 rounded-lg bg-emerald-700 hover:bg-emerald-600 text-white shadow-2xs transition"
                    title="Guardar precio"
                  >
                    <Save size={13} />
                  </button>
                </div>
              </div>
            ))}
          </div>

          {priceSaveMessage && (
            <div className="p-2 rounded-xl bg-emerald-50 border border-emerald-300 text-xs text-emerald-950 flex items-center gap-1.5 animate-fadeIn">
              <CheckCircle size={14} className="text-emerald-700 shrink-0" />
              <span>{priceSaveMessage}</span>
            </div>
          )}
        </div>

        {/* Panel 2 (4/12): Emisión de Lotes y Serialización */}
        <div className="lg:col-span-4 p-4 rounded-2xl bg-white border border-stone-200 shadow-2xs space-y-3">
          <div className="flex items-center justify-between border-b border-stone-100 pb-2">
            <div className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-slate-900">
              <PlusCircle size={15} className="text-emerald-700" />
              <span>2. Emisión de Lotes & Serialización</span>
            </div>
          </div>
          
          <p className="text-[11px] text-slate-500">
            Define la regla de correlativos y genera talonarios físicos en estado *Sin Vender*:
          </p>

          <form onSubmit={handleGenerateBatch} className="space-y-2.5">
            <div>
              <label className="text-[11px] font-semibold text-slate-700 block mb-0.5">
                Prefijo y Máscara de Serie:
              </label>
              <input
                type="text"
                value={prefix}
                onChange={e => setPrefix(e.target.value)}
                className="w-full px-2.5 py-1.5 rounded-xl bg-stone-50 border border-stone-300 text-xs font-mono font-bold text-slate-900 focus:outline-none focus:border-emerald-600"
                required
              />
            </div>

            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className="text-[11px] font-semibold text-slate-700 block mb-0.5">
                  Número Inicio:
                </label>
                <input
                  type="number"
                  value={startNum}
                  onChange={e => setStartNum(Number(e.target.value))}
                  className="w-full px-2.5 py-1.5 rounded-xl bg-stone-50 border border-stone-300 text-xs font-bold text-slate-900 focus:outline-none focus:border-emerald-600"
                  required
                />
              </div>

              <div>
                <label className="text-[11px] font-semibold text-slate-700 block mb-0.5">
                  Boletos en Talonario:
                </label>
                <select
                  value={batchCount}
                  onChange={e => setBatchCount(Number(e.target.value))}
                  className="w-full px-2 py-1.5 rounded-xl bg-stone-50 border border-stone-300 text-xs font-bold text-slate-900 focus:outline-none focus:border-emerald-600"
                >
                  <option value="10">10 boletos</option>
                  <option value="25">25 boletos</option>
                  <option value="50">50 boletos</option>
                  <option value="100">100 boletos</option>
                </select>
              </div>
            </div>

            <button
              type="submit"
              className="w-full py-2.5 rounded-xl bg-emerald-700 hover:bg-emerald-600 text-white text-xs font-bold uppercase tracking-wider flex items-center justify-center gap-1.5 shadow-2xs transition"
            >
              <FileCheck size={14} />
              <span>Emitir Lote de {batchCount} Boletos Físicos</span>
            </button>

            {showBatchSuccess && (
              <div className="p-2 rounded-xl bg-emerald-50 border border-emerald-300 text-xs text-emerald-950 flex items-center gap-1.5 animate-fadeIn">
                <CheckCircle size={14} className="text-emerald-700 shrink-0" />
                <span>¡Lote emitido exitosamente en el sistema!</span>
              </div>
            )}
          </form>
        </div>

        {/* Panel 3 (4/12): Anulación de Series por Pérdida */}
        <div className="lg:col-span-4 p-4 rounded-2xl bg-white border border-rose-200 shadow-2xs space-y-3">
          <div className="flex items-center justify-between border-b border-rose-100 pb-2">
            <div className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-rose-900">
              <Ban size={15} className="text-rose-700" />
              <span>3. Anular Serie (Pérdida o Robo)</span>
            </div>
          </div>
          
          <p className="text-[11px] text-slate-500">
            Bloquea de inmediato cualquier boleto físico extraviado para impedir su cobro o ingreso:
          </p>

          <form onSubmit={handleRevokeSubmit} className="space-y-2.5">
            <div>
              <label className="text-[11px] font-semibold text-slate-700 block mb-0.5">
                Número de Serie a Bloquear:
              </label>
              <input
                type="text"
                placeholder="Ej. FEGA-2026-VIP-00105"
                value={revokeSerial}
                onChange={e => setRevokeSerial(e.target.value)}
                className="w-full px-2.5 py-1.5 rounded-xl bg-stone-50 border border-stone-300 text-xs font-mono font-bold text-slate-900 focus:outline-none focus:border-rose-600"
                required
              />
            </div>

            <div>
              <label className="text-[11px] font-semibold text-slate-700 block mb-0.5">
                Motivo del Bloqueo:
              </label>
              <select
                value={revokeReason}
                onChange={e => setRevokeReason(e.target.value)}
                className="w-full px-2 py-1.5 rounded-xl bg-stone-50 border border-stone-300 text-xs text-slate-900 focus:outline-none focus:border-rose-600"
              >
                <option value="Pérdida de talonario físico">Pérdida de talonario físico</option>
                <option value="Robo o sustracción de entradas">Robo o sustracción de entradas</option>
                <option value="Boleto físico dañado / código ilegible">Boleto físico dañado / código ilegible</option>
              </select>
            </div>

            <button
              type="submit"
              className="w-full py-2.5 rounded-xl bg-rose-700 hover:bg-rose-600 text-white text-xs font-bold uppercase tracking-wider flex items-center justify-center gap-1.5 shadow-2xs transition"
            >
              <Ban size={14} />
              <span>Bloquear y Anular Boleto</span>
            </button>

            {revokeMessage && (
              <div className="p-2 rounded-xl bg-rose-50 border border-rose-300 text-xs text-rose-950 flex items-center gap-1.5 animate-fadeIn">
                <CheckCircle size={14} className="text-rose-700 shrink-0" />
                <span>{revokeMessage}</span>
              </div>
            )}
          </form>
        </div>

      </div>

      {/* Global Inventory Table */}
      <div className="p-4 rounded-2xl bg-white border border-stone-200 shadow-2xs space-y-3">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h3 className="text-sm font-bold font-display text-slate-900">
              Inventario de Boletos Feriales ({filteredTickets.length} registros)
            </h3>
            <p className="text-[11px] text-slate-500">
              Control de estado de cada serie emitida en el sistema
            </p>
          </div>

          <div className="flex items-center gap-2">
            <div className="relative">
              <Search size={13} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                placeholder="Buscar por serie o lote..."
                value={searchTerm}
                onChange={e => setSearchTerm(e.target.value)}
                className="pl-8 pr-3 py-1 rounded-xl bg-stone-50 border border-stone-300 text-xs text-slate-900 placeholder-slate-400 focus:outline-none focus:border-emerald-600"
              />
            </div>

            <select
              value={statusFilter}
              onChange={e => setStatusFilter(e.target.value)}
              className="px-2.5 py-1 rounded-xl bg-stone-50 border border-stone-300 text-xs text-slate-800 focus:outline-none focus:border-emerald-600 font-medium"
            >
              <option value="ALL">Todos los Estados</option>
              <option value="PRE_EMITIDO">En Talonario (Sin Vender)</option>
              <option value="ACTIVADO">Vendidos (Listo para Entrar)</option>
              <option value="INGRESADO">Ya Ingresaron</option>
              <option value="DADO_DE_BAJA">Anulados</option>
            </select>
          </div>
        </div>

        {/* Table */}
        <div className="overflow-x-auto rounded-xl border border-stone-200">
          <table className="w-full text-left text-xs text-slate-800">
            <thead className="bg-stone-100 text-[10px] font-bold uppercase text-slate-600 border-b border-stone-200">
              <tr>
                <th className="p-2.5">Número de Boleto</th>
                <th className="p-2.5">Tipo de Entrada</th>
                <th className="p-2.5">Talonario / Lote</th>
                <th className="p-2.5">Estado Actual</th>
                <th className="p-2.5">Precio Unitario</th>
                <th className="p-2.5 text-right">Acción</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-stone-100">
              {filteredTickets.slice(0, 10).map((t) => (
                <tr key={t.id} className="hover:bg-stone-50 transition">
                  <td className="p-2.5 font-bold font-mono text-slate-900">{t.serialNumber}</td>
                  <td className="p-2.5 text-slate-700 font-medium">{t.categoryCode}</td>
                  <td className="p-2.5 text-slate-500 font-mono text-[11px]">{t.batchId}</td>
                  <td className="p-2.5">
                    <StatusBadge status={t.status} size="sm" />
                  </td>
                  <td className="p-2.5 text-emerald-900 font-bold">{formatCurrency(t.price)}</td>
                  <td className="p-2.5 text-right">
                    <button
                      onClick={() => {
                        setPrintModalTickets([t]);
                        setIsPrintModalOpen(true);
                      }}
                      className="px-2.5 py-1 rounded-lg bg-stone-100 hover:bg-stone-200 text-slate-800 text-xs font-semibold border border-stone-300 transition"
                    >
                      Ver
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
