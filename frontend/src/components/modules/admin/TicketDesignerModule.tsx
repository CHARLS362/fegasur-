import React, { useState } from 'react';
import { useFegasur } from '../../../context/FegasurContext';
import { TicketCategoryCode, Ticket } from '../../../types';
import { HorizontalTicket } from '../../ticket/HorizontalTicket';
import { StatusBadge } from '../../common/StatusBadge';
import { TicketPrintModal } from '../../ticket/TicketPrintModal';
import { SecuritySticker } from '../../ticket/SecuritySticker';
import { StickerPrintModal } from '../../ticket/StickerPrintModal';
import { formatCurrency, formatNumber } from '../../../utils/formatters';
import { InvitationsModule } from './InvitationsModule';
import { 
  Printer, 
  PlusCircle, 
  Ban, 
  Search, 
  CheckCircle, 
  FileCheck, 
  Tag, 
  Sliders, 
  Save, 
  Award, 
  Layers, 
  Clock, 
  Shield,
  Scissors,
  QrCode,
  Sparkles,
  Barcode,
  CheckCircle2,
  Download,
  AlertTriangle,
  Zap
} from 'lucide-react';

export const TicketDesignerModule: React.FC = () => {
  const { 
    tickets, 
    categories, 
    updateCategoryPrice, 
    generateBatch, 
    revokeTicket,
    physicalBatches,
    registerPhysicalRange
  } = useFegasur();

  // Active Admin Sub-Tab
  const [adminTab, setAdminTab] = useState<'TARIFAS' | 'LOTES' | 'STICKERS' | 'INVITACIONES' | 'ANULACION'>('TARIFAS');

  // State for Batch Generation
  const [selectedCategory, setSelectedCategory] = useState<TicketCategoryCode>('GENERAL_FERIA');
  const [prefix, setPrefix] = useState('FEGA-2026-GEN');
  const [startNum, setStartNum] = useState(501);
  const [batchCount, setBatchCount] = useState(50);
  const [showBatchSuccess, setShowBatchSuccess] = useState(false);

  // State for Sticker Serializer & Audit (4,000 Existing Tickets)
  const [stickerCategory, setStickerCategory] = useState<TicketCategoryCode>('GENERAL_FERIA');
  const [stickerPrefix, setStickerPrefix] = useState('FEGA-2026-GEN');
  const [stickerStartNum, setStickerStartNum] = useState(1);
  const [stickerCount, setStickerCount] = useState(4000);
  const [stickerActNumber, setStickerActNumber] = useState('ACTA-ADM-2026-002');
  const [stickerCustodian, setStickerCustodian] = useState('Comisión Central FEGASUR');
  const [stickerNotes, setStickerNotes] = useState('Asignación oficial de talonarios preexistentes con sello de seguridad.');
  const [isStickerModalOpen, setIsStickerModalOpen] = useState(false);
  const [stickerModalTickets, setStickerModalTickets] = useState<Ticket[]>([]);
  const [stickerSize, setStickerSize] = useState<'standard' | 'compact' | 'large'>('standard');
  const [stickerSuccessMsg, setStickerSuccessMsg] = useState<string | null>(null);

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
    createdAt: new Date().toISOString(),
    validSchedule: currentCategoryData.validSchedule,
    isInvitation: currentCategoryData.isInvitation
  };

  const handleCategoryChange = (catId: TicketCategoryCode) => {
    setSelectedCategory(catId);
    if (catId === 'GENERAL_FERIA') setPrefix('FEGA-2026-GEN');
    else if (catId === 'PREFERENCIAL_FERIA') setPrefix('FEGA-2026-PREF');
    else if (catId === 'AUTORIDAD_INVITACION') setPrefix('FEGA26-INV');
    else if (catId === 'CONCIERTO_NOCHE') setPrefix('FEGA-2026-CONC');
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
                          t.batchId.toLowerCase().includes(searchTerm.toLowerCase()) ||
                          (t.recipientName && t.recipientName.toLowerCase().includes(searchTerm.toLowerCase()));
    const matchesStatus = statusFilter === 'ALL' || t.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  return (
    <div className="space-y-5 animate-fadeIn pb-8 text-slate-800">
      
      {/* Banner Superior Institucional */}
      <div className="sis-card p-5 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex items-center gap-3.5">
          <div className="p-3 rounded-lg bg-blue-50 border border-blue-200 text-blue-700">
            <Sliders size={22} />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-lg font-bold text-slate-900 tracking-tight">
                Módulo de Administración & Gestión de Boletaje
              </h1>
              <span className="px-2 py-0.5 rounded bg-blue-100 border border-blue-200 text-blue-900 text-[10px] font-bold">
                Rol: Administrador
              </span>
            </div>
            <p className="text-xs text-slate-500 mt-0.5">
              Parametrización de precios oficiales, emisión correlativa de talonarios físicos y control de seguridad.
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => {
              setPrintModalTickets(tickets.slice(0, 8));
              setIsPrintModalOpen(true);
            }}
            className="px-4 py-2 sis-btn-primary text-xs font-bold flex items-center gap-2 shadow-xs"
          >
            <Printer size={15} />
            <span>Impresión Masiva de Talonarios</span>
          </button>
        </div>
      </div>

      {/* Pestañas de Sub-Navegación */}
      <div className="flex items-center gap-1.5 border-b border-slate-200 pb-1 overflow-x-auto no-scrollbar">
        <button
          onClick={() => setAdminTab('TARIFAS')}
          className={`px-3.5 py-2 rounded-lg text-xs font-semibold transition flex items-center gap-1.5 ${
            adminTab === 'TARIFAS'
              ? 'bg-blue-600 text-white shadow-xs'
              : 'bg-white border border-slate-200 text-slate-700 hover:bg-slate-50'
          }`}
        >
          <Tag size={14} />
          <span>1. Tarifas & Horarios</span>
        </button>

        <button
          onClick={() => setAdminTab('LOTES')}
          className={`px-3.5 py-2 rounded-lg text-xs font-semibold transition flex items-center gap-1.5 ${
            adminTab === 'LOTES'
              ? 'bg-blue-600 text-white shadow-xs'
              : 'bg-white border border-slate-200 text-slate-700 hover:bg-slate-50'
          }`}
        >
          <Layers size={14} />
          <span>2. Emisión de Lotes</span>
        </button>

        <button
          onClick={() => setAdminTab('STICKERS')}
          className={`px-3.5 py-2 rounded-lg text-xs font-semibold transition flex items-center gap-1.5 ${
            adminTab === 'STICKERS'
              ? 'bg-emerald-600 text-white shadow-xs font-bold'
              : 'bg-white border border-slate-200 text-slate-700 hover:bg-slate-50'
          }`}
        >
          <Barcode size={14} />
          <span>3. Serializador de Stickers (4,000 Boletos)</span>
          <span className="px-1.5 py-0.2 rounded-full text-[9px] font-black bg-amber-400 text-slate-950">
            NUEVO
          </span>
        </button>

        <button
          onClick={() => setAdminTab('INVITACIONES')}
          className={`px-3.5 py-2 rounded-lg text-xs font-semibold transition flex items-center gap-1.5 ${
            adminTab === 'INVITACIONES'
              ? 'bg-amber-600 text-white shadow-xs font-bold'
              : 'bg-white border border-slate-200 text-slate-700 hover:bg-slate-50'
          }`}
        >
          <Award size={14} />
          <span>4. Pases de Honor / Autoridades (S/. 0.00)</span>
        </button>

        <button
          onClick={() => setAdminTab('ANULACION')}
          className={`px-3.5 py-2 rounded-lg text-xs font-semibold transition flex items-center gap-1.5 ${
            adminTab === 'ANULACION'
              ? 'bg-rose-600 text-white shadow-xs font-bold'
              : 'bg-white border border-slate-200 text-slate-700 hover:bg-slate-50'
          }`}
        >
          <Ban size={14} />
          <span>5. Anulación de Series</span>
        </button>
      </div>

      {/* RENDER ACTIVE TAB */}
      {adminTab === 'INVITACIONES' ? (
        <InvitationsModule />
      ) : (
        <>
          {/* Vista Previa del Boleto Horizontal */}
          <section className="sis-card p-5 space-y-3">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-100 pb-3">
              <div>
                <h2 className="text-sm font-bold text-slate-900 flex items-center gap-1.5">
                  <span>Diseño del Boleto Panorámico Oficial (Proporción 3.5:1)</span>
                </h2>
                <p className="text-xs text-slate-500">
                  Formato con talón de control desglosable a la derecha con código de barras Code-128 y código QR.
                </p>
              </div>

              <div className="flex items-center gap-2">
                <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md bg-slate-100 text-slate-700 text-xs font-medium border border-slate-200">
                  <Scissors size={12} className="text-slate-500" />
                  <span>Talón desglosable interactivo</span>
                </span>
              </div>
            </div>

            {/* Canvas Stage */}
            <div className="p-4 bg-slate-100 rounded-xl border border-slate-200 flex items-center justify-center overflow-x-auto shadow-inner">
              <HorizontalTicket 
                ticket={previewTicket} 
                interactiveTear={true}
                showStatusOverlay={true}
                scale={ticketZoom}
                fullWidth={true}
              />
            </div>

            {/* Selector de Categorías para Preview */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5 pt-1">
              {categories.map(cat => {
                const isSelected = selectedCategory === cat.id;

                return (
                  <button
                    key={cat.id}
                    onClick={() => handleCategoryChange(cat.id)}
                    className={`p-3 rounded-lg border text-left text-xs transition-all flex flex-col justify-between ${
                      isSelected
                        ? 'bg-blue-50 border-blue-500 ring-2 ring-blue-200 shadow-2xs'
                        : 'bg-slate-50 border-slate-200 text-slate-700 hover:bg-slate-100'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-1 mb-1.5">
                      <span 
                        className="w-2.5 h-2.5 rounded-full" 
                        style={{ backgroundColor: cat.colorScheme.primary }}
                      />
                      <span className="font-bold font-mono text-slate-900 text-xs">
                        {cat.price === 0 ? 'S/. 0.00 (Gratuito)' : formatCurrency(cat.price)}
                      </span>
                    </div>
                    
                    <span className="font-bold text-slate-900 truncate">{cat.name}</span>
                    
                    <div className="flex items-center gap-1 text-[10px] text-slate-500 mt-1">
                      <Clock size={11} className="text-slate-400" />
                      <span>{cat.validSchedule === 'DIURNO_HASTA_17' ? 'Diurno (Hasta 17:00)' : cat.validSchedule === 'NOCHE_CONCIERTO' ? 'Concierto (17:00+)' : 'Protocolar'}</span>
                    </div>
                  </button>
                );
              })}
            </div>
          </section>

          {/* TAB 1: TARIFAS & HORARIOS */}
          {adminTab === 'TARIFAS' && (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 animate-fadeIn">
              <div className="lg:col-span-8 sis-card p-5 space-y-4">
                <div className="flex items-center justify-between pb-3 border-b border-slate-100">
                  <div className="flex items-center gap-2 text-sm font-bold text-slate-900">
                    <Tag size={16} className="text-emerald-700" />
                    <h2>Configuración de Precios Feriales</h2>
                  </div>
                  <span className="text-xs text-slate-500 font-medium">Moneda: Soles (PEN)</span>
                </div>

                <p className="text-xs text-slate-500">
                  Modifica los precios oficiales que cobrarán los cajeros en las taquillas:
                </p>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  {categories.map(cat => (
                    <div 
                      key={cat.id} 
                      className={`p-3.5 rounded-lg border ${
                        cat.isInvitation 
                          ? 'bg-amber-50/50 border-amber-200' 
                          : 'bg-slate-50 border-slate-200'
                      } flex flex-col justify-between gap-2.5`}
                    >
                      <div>
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-xs font-bold text-slate-900">{cat.name}</span>
                          {cat.isInvitation && (
                            <span className="text-[9px] font-bold px-1.5 py-0.2 rounded bg-amber-200 text-amber-900">
                              GRATUITO
                            </span>
                          )}
                        </div>
                        <p className="text-[11px] text-slate-500 mt-0.5">{cat.description}</p>
                      </div>

                      <div className="flex items-center justify-between pt-2 border-t border-slate-200">
                        <div className="text-[11px] text-slate-500 flex items-center gap-1">
                          <Clock size={11} className="text-slate-400" />
                          <span>{cat.validFromTime} a {cat.validToTime}</span>
                        </div>

                        {cat.isInvitation ? (
                          <span className="text-xs font-bold text-amber-800 font-mono">S/. 0.00</span>
                        ) : (
                          <div className="flex items-center gap-1.5">
                            <span className="text-xs font-bold text-slate-500">S/.</span>
                            <input
                              type="number"
                              value={editingPrices[cat.id] ?? cat.price}
                              onChange={e => setEditingPrices({ ...editingPrices, [cat.id]: Number(e.target.value) })}
                              className="w-18 px-2 py-1 sis-input text-right font-bold text-xs"
                            />
                            <button
                              type="button"
                              onClick={() => handleSavePrice(cat.id)}
                              className="p-1.5 sis-btn-primary text-white rounded"
                              title="Guardar tarifa"
                            >
                              <Save size={13} />
                            </button>
                          </div>
                        )}
                      </div>
                    </div>
                  ))}
                </div>

                {priceSaveMessage && (
                  <div className="p-2.5 rounded-lg bg-emerald-50 border border-emerald-300 text-xs text-emerald-950 flex items-center gap-2 animate-fadeIn">
                    <CheckCircle size={15} className="text-emerald-700 shrink-0" />
                    <span>{priceSaveMessage}</span>
                  </div>
                )}
              </div>

              {/* Panel de Normativa Horaria */}
              <div className="lg:col-span-4 sis-card p-5 space-y-3 border-purple-200 bg-purple-50/40">
                <div className="flex items-center gap-2 text-purple-900 font-bold text-xs pb-2 border-b border-purple-200">
                  <Shield size={16} className="text-purple-700" />
                  <span>Regla de Corte Horario (17:00 hrs)</span>
                </div>

                <div className="space-y-2 text-xs text-slate-700 leading-relaxed">
                  <p>
                    <strong className="text-slate-900">1. Feria Diurna (08:00 a 17:00):</strong> Válido exclusivamente para <em>General Feria</em> y <em>Niños/CONADIS</em>.
                  </p>
                  <p>
                    <strong className="text-slate-900">2. Conciertos Noche (17:00 en adelante):</strong> Se requiere boleto de <em>Concierto Estelar</em>.
                  </p>
                  <div className="p-2.5 rounded bg-purple-100 border border-purple-300 text-[11px] text-purple-950 font-medium mt-1">
                    ⚠️ <strong>Restricción del sistema:</strong> El escáner de la puerta principal rechaza automáticamente boletos diurnos pasada las 5:00 PM.
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* TAB 2: EMISIÓN Y SERIALIZACIÓN */}
          {adminTab === 'LOTES' && (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 animate-fadeIn">
              <div className="lg:col-span-5 sis-card p-5 space-y-4">
                <div className="flex items-center gap-2 pb-3 border-b border-slate-100">
                  <PlusCircle size={16} className="text-blue-600" />
                  <h2 className="text-sm font-bold text-slate-900">
                    Generador de Lotes Físicos para Imprenta
                  </h2>
                </div>

                <form onSubmit={handleGenerateBatch} className="space-y-3">
                  <div>
                    <label className="text-xs font-semibold text-slate-700 block mb-1">
                      Categoría de Entrada:
                    </label>
                    <select
                      value={selectedCategory}
                      onChange={e => handleCategoryChange(e.target.value as TicketCategoryCode)}
                      className="w-full sis-input px-3 py-2 text-xs"
                    >
                      {categories.map(c => (
                        <option key={c.id} value={c.id}>
                          {c.name} — {c.price === 0 ? 'S/. 0.00 (Gratis)' : formatCurrency(c.price)}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="text-xs font-semibold text-slate-700 block mb-1">
                      Prefijo de Serie:
                    </label>
                    <input
                      type="text"
                      value={prefix}
                      onChange={e => setPrefix(e.target.value)}
                      className="w-full sis-input px-3 py-2 text-xs font-mono font-bold text-slate-900"
                      required
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="text-xs font-semibold text-slate-700 block mb-1">
                        Número Inicial:
                      </label>
                      <input
                        type="number"
                        value={startNum}
                        onChange={e => setStartNum(Number(e.target.value))}
                        className="w-full sis-input px-3 py-2 text-xs font-mono"
                        required
                      />
                    </div>

                    <div>
                      <label className="text-xs font-semibold text-slate-700 block mb-1">
                        Cantidad de Boletos:
                      </label>
                      <select
                        value={batchCount}
                        onChange={e => setBatchCount(Number(e.target.value))}
                        className="w-full sis-input px-3 py-2 text-xs"
                      >
                        <option value="25">25 boletos</option>
                        <option value="50">50 boletos</option>
                        <option value="100">100 boletos</option>
                        <option value="250">250 boletos</option>
                      </select>
                    </div>
                  </div>

                  <button
                    type="submit"
                    className="w-full py-2.5 rounded-lg sis-btn-primary font-bold text-xs flex items-center justify-center gap-1.5 mt-2"
                  >
                    <FileCheck size={15} />
                    <span>Emitir Lote de {batchCount} Boletos</span>
                  </button>

                  {showBatchSuccess && (
                    <div className="p-2.5 rounded-lg bg-emerald-50 border border-emerald-300 text-xs text-emerald-950 flex items-center gap-2 animate-fadeIn">
                      <CheckCircle size={15} className="text-emerald-700 shrink-0" />
                      <span>¡Lote de {batchCount} boletos emitido exitosamente!</span>
                    </div>
                  )}
                </form>
              </div>

              {/* Resumen de Lotes */}
              <div className="lg:col-span-7 sis-card p-5 space-y-4">
                <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2 pb-2 border-b border-slate-100">
                  <Layers size={16} className="text-blue-600" />
                  <span>Estado General del Inventario</span>
                </h3>

                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                  <div className="p-3 rounded-lg bg-slate-50 border border-slate-200 text-center">
                    <span className="text-[10px] text-slate-500 block">Total Emitidos</span>
                    <span className="text-lg font-bold text-slate-900 font-mono">{tickets.length}</span>
                  </div>
                  <div className="p-3 rounded-lg bg-slate-50 border border-slate-200 text-center">
                    <span className="text-[10px] text-slate-500 block">En Talonarios</span>
                    <span className="text-lg font-bold text-amber-700 font-mono">
                      {tickets.filter(t => t.status === 'PRE_EMITIDO').length}
                    </span>
                  </div>
                  <div className="p-3 rounded-lg bg-slate-50 border border-slate-200 text-center">
                    <span className="text-[10px] text-slate-500 block">Vendidos / Activos</span>
                    <span className="text-lg font-bold text-blue-700 font-mono">
                      {tickets.filter(t => t.status === 'ACTIVADO').length}
                    </span>
                  </div>
                  <div className="p-3 rounded-lg bg-slate-50 border border-slate-200 text-center">
                    <span className="text-[10px] text-slate-500 block">Ingresados</span>
                    <span className="text-lg font-bold text-emerald-700 font-mono">
                      {tickets.filter(t => t.status === 'INGRESADO').length}
                    </span>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* TAB 3: SERIALIZADOR DE STICKERS (4,000 BOLETOS FÍSICOS) */}
          {adminTab === 'STICKERS' && (
            <div className="space-y-6 animate-fadeIn">
              
              {/* Banner de Estrategia Operativa */}
              <div className="p-5 rounded-3xl bg-gradient-to-r from-emerald-900 via-teal-900 to-slate-900 text-white shadow-xl flex flex-col md:flex-row md:items-center justify-between gap-4 relative overflow-hidden">
                <div className="space-y-1 relative z-10">
                  <div className="flex items-center gap-2">
                    <span className="px-2.5 py-0.5 rounded-full text-[10px] font-black bg-amber-400 text-slate-950 uppercase tracking-widest">
                      Solución para Boletos Ya Impresos
                    </span>
                    <span className="text-xs text-emerald-300 font-semibold">• 4 Millares Existentes</span>
                  </div>
                  <h2 className="text-base sm:text-xl font-black font-display tracking-tight text-white">
                    Serializador de Stickers de Seguridad con Código de Barras (Code 128)
                  </h2>
                  <p className="text-xs text-slate-300 max-w-2xl">
                    Registra los 4,000 boletos físicos de imprenta en el sistema como <strong>PRE_EMITIDO</strong>, imprime las planchas adhesivas A4 o rollo térmico, y pégalas en los talonarios. En ventanilla POS se pistolean para cobrar/activar y en puerta para validar en &lt; 50ms.
                  </p>
                </div>

                <button
                  onClick={() => {
                    setStickerModalTickets(tickets.filter(t => t.status === 'PRE_EMITIDO').slice(0, 48));
                    setIsStickerModalOpen(true);
                  }}
                  className="px-5 py-3 rounded-2xl bg-gradient-to-r from-emerald-500 to-teal-500 hover:from-emerald-400 hover:to-teal-400 text-slate-950 font-black text-xs shadow-lg shadow-emerald-500/30 transition-all hover:-translate-y-0.5 flex items-center justify-center gap-2 shrink-0 relative z-10 cursor-pointer"
                >
                  <Printer size={16} />
                  <span>Imprimir Planchas de Stickers</span>
                </button>
              </div>

              {/* Grid: Generador de Stickers + Previsualizador en Vivo */}
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                
                {/* Columna Izquierda (7/12): Wizard de Registro Masivo */}
                <div className="lg:col-span-7 p-6 rounded-3xl bg-white/85 backdrop-blur-2xl border border-white/90 shadow-[0_10px_30px_rgba(0,0,0,0.03)] space-y-5">
                  <div className="flex items-center justify-between pb-3 border-b border-slate-100">
                    <div className="flex items-center gap-2 text-sm font-bold text-slate-900 font-display">
                      <Barcode size={18} className="text-emerald-600" />
                      <h3>Asistente de Registro & Pre-Existencia</h3>
                    </div>
                    <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-slate-100 text-slate-700">
                      Estado: PRE_EMITIDO
                    </span>
                  </div>

                  {/* Acceso Rápido por Presets Feriales */}
                  <div className="space-y-2">
                    <label className="text-xs font-bold text-slate-700 block">
                      Presets Rápidos para la Feria:
                    </label>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                      <button
                        type="button"
                        onClick={() => {
                          generateBatch('GENERAL_FERIA', 'FEGA-2026-GEN', 1, 4000);
                          setStickerSuccessMsg('¡4,000 boletos Generales registrados exitosamente (Series FEGA-2026-GEN-00001 a 04000)!');
                          setTimeout(() => setStickerSuccessMsg(null), 5000);
                        }}
                        className="p-3 rounded-2xl bg-emerald-50 hover:bg-emerald-100 border border-emerald-200 text-left transition flex items-start gap-2.5 group"
                      >
                        <Zap size={16} className="text-emerald-700 shrink-0 mt-0.5 group-hover:scale-110 transition" />
                        <div>
                          <strong className="text-xs font-bold text-emerald-950 block">4,000 Boletos Generales</strong>
                          <span className="text-[10px] text-emerald-800">Series 0001 al 4000 • S/ 10.00</span>
                        </div>
                      </button>

                      <button
                        type="button"
                        onClick={() => {
                          generateBatch('GENERAL_FERIA', 'FEGA-2026-GEN', 1, 2500);
                          generateBatch('PREFERENCIAL_FERIA', 'FEGA-2026-PREF', 1, 1000);
                          generateBatch('CONCIERTO_NOCHE', 'FEGA-2026-CONC', 1, 500);
                          setStickerSuccessMsg('¡4,000 boletos mixtos registrados (2500 Gen + 1000 Pref + 500 Noche)!');
                          setTimeout(() => setStickerSuccessMsg(null), 5000);
                        }}
                        className="p-3 rounded-2xl bg-blue-50 hover:bg-blue-100 border border-blue-200 text-left transition flex items-start gap-2.5 group"
                      >
                        <Layers size={16} className="text-blue-700 shrink-0 mt-0.5 group-hover:scale-110 transition" />
                        <div>
                          <strong className="text-xs font-bold text-blue-950 block">4,000 Boletos Mixtos</strong>
                          <span className="text-[10px] text-blue-800">2,500 Gen + 1,000 Pref + 500 Noche</span>
                        </div>
                      </button>
                    </div>
                  </div>

                  {stickerSuccessMsg && (
                    <div className="p-3.5 rounded-2xl bg-emerald-50 border border-emerald-300 text-xs text-emerald-950 flex items-center gap-2.5 animate-fadeIn">
                      <CheckCircle2 size={16} className="text-emerald-700 shrink-0" />
                      <span className="font-semibold">{stickerSuccessMsg}</span>
                    </div>
                  )}

                  {/* Formulario Manual de Lotes con Auditoría */}
                  <div className="pt-2 border-t border-slate-100 space-y-3">
                    <span className="text-xs font-bold text-slate-700 block">
                      Definición Formal del Rango por la Administración:
                    </span>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <div>
                        <label className="text-[11px] text-slate-500 font-semibold block mb-1">N° de Acta / Resolución:</label>
                        <input
                          type="text"
                          value={stickerActNumber}
                          onChange={e => setStickerActNumber(e.target.value)}
                          placeholder="Ej. ACTA-ADM-2026-003"
                          className="w-full px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 text-xs font-mono font-bold text-slate-900"
                        />
                      </div>

                      <div>
                        <label className="text-[11px] text-slate-500 font-semibold block mb-1">Custodio / Responsable:</label>
                        <input
                          type="text"
                          value={stickerCustodian}
                          onChange={e => setStickerCustodian(e.target.value)}
                          placeholder="Ej. Lic. Sonia Quispe (Tesorera)"
                          className="w-full px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 text-xs font-semibold text-slate-900"
                        />
                      </div>

                      <div>
                        <label className="text-[11px] text-slate-500 font-semibold block mb-1">Categoría de Entrada:</label>
                        <select
                          value={stickerCategory}
                          onChange={e => {
                            const cat = e.target.value as TicketCategoryCode;
                            setStickerCategory(cat);
                            if (cat === 'GENERAL_FERIA') setStickerPrefix('FEGA-2026-GEN');
                            else if (cat === 'PREFERENCIAL_FERIA') setStickerPrefix('FEGA-2026-PREF');
                            else if (cat === 'CONCIERTO_NOCHE') setStickerPrefix('FEGA-2026-CONC');
                          }}
                          className="w-full px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 text-xs font-semibold"
                        >
                          {categories.map(c => (
                            <option key={c.id} value={c.id}>{c.name} — {formatCurrency(c.price)}</option>
                          ))}
                        </select>
                      </div>

                      <div>
                        <label className="text-[11px] text-slate-500 font-semibold block mb-1">Prefijo de Serie:</label>
                        <input
                          type="text"
                          value={stickerPrefix}
                          onChange={e => setStickerPrefix(e.target.value)}
                          className="w-full px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 text-xs font-mono font-bold"
                        />
                      </div>

                      <div>
                        <label className="text-[11px] text-slate-500 font-semibold block mb-1">Número Inicial:</label>
                        <input
                          type="number"
                          value={stickerStartNum}
                          onChange={e => setStickerStartNum(Number(e.target.value))}
                          className="w-full px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 text-xs font-mono"
                        />
                      </div>

                      <div>
                        <label className="text-[11px] text-slate-500 font-semibold block mb-1">Cantidad de Boletos:</label>
                        <input
                          type="number"
                          value={stickerCount}
                          onChange={e => setStickerCount(Number(e.target.value))}
                          className="w-full px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 text-xs font-mono"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="text-[11px] text-slate-500 font-semibold block mb-1">Notas de Auditoría:</label>
                      <input
                        type="text"
                        value={stickerNotes}
                        onChange={e => setStickerNotes(e.target.value)}
                        placeholder="Observaciones de entrega de talonarios físicos..."
                        className="w-full px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 text-xs text-slate-800"
                      />
                    </div>

                    <button
                      type="button"
                      onClick={() => {
                        const rec = registerPhysicalRange({
                          actNumber: stickerActNumber,
                          custodianName: stickerCustodian,
                          categoryCode: stickerCategory,
                          prefix: stickerPrefix,
                          startNumber: stickerStartNum,
                          count: stickerCount,
                          notes: stickerNotes
                        });
                        setStickerSuccessMsg(`¡${formatNumber(stickerCount)} boletos registrados bajo el acta ${rec.actNumber} y asentados en el Libro Mayor Criptográfico!`);
                        setStickerStartNum(prev => prev + stickerCount);
                        setTimeout(() => setStickerSuccessMsg(null), 5000);
                      }}
                      className="w-full py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs shadow-xs transition flex items-center justify-center gap-2 cursor-pointer"
                    >
                      <Shield size={14} className="text-emerald-400" />
                      <span>Registrar Rango y Firmar en Libro Mayor</span>
                    </button>
                  </div>

                </div>

                {/* Columna Derecha (5/12): Previsualizador en Vivo del Sticker */}
                <div className="lg:col-span-5 p-6 rounded-3xl bg-white/85 backdrop-blur-2xl border border-white/90 shadow-[0_10px_30px_rgba(0,0,0,0.03)] flex flex-col justify-between space-y-5">
                  <div className="flex items-center justify-between pb-3 border-b border-slate-100">
                    <div className="flex items-center gap-2 text-sm font-bold text-slate-900 font-display">
                      <Sparkles size={16} className="text-amber-500" />
                      <h3>Previsualización del Sticker</h3>
                    </div>

                    {/* Selector de Tamaño */}
                    <div className="flex items-center p-0.5 rounded-xl bg-slate-100 border border-slate-200 text-[10px]">
                      <button
                        type="button"
                        onClick={() => setStickerSize('compact')}
                        className={`px-2 py-0.5 rounded-lg font-semibold transition ${stickerSize === 'compact' ? 'bg-white text-slate-900 font-bold shadow-2xs' : 'text-slate-500'}`}
                      >
                        50x25
                      </button>
                      <button
                        type="button"
                        onClick={() => setStickerSize('standard')}
                        className={`px-2 py-0.5 rounded-lg font-semibold transition ${stickerSize === 'standard' ? 'bg-white text-slate-900 font-bold shadow-2xs' : 'text-slate-500'}`}
                      >
                        60x30
                      </button>
                      <button
                        type="button"
                        onClick={() => setStickerSize('large')}
                        className={`px-2 py-0.5 rounded-lg font-semibold transition ${stickerSize === 'large' ? 'bg-white text-slate-900 font-bold shadow-2xs' : 'text-slate-500'}`}
                      >
                        70x35
                      </button>
                    </div>
                  </div>

                  {/* Canvas de Muestra */}
                  <div className="p-6 bg-slate-100/80 rounded-2xl border border-slate-200/80 flex items-center justify-center shadow-inner">
                    <SecuritySticker 
                      ticket={{
                        id: 'sample-sticker-01',
                        serialNumber: `${stickerPrefix}-${stickerStartNum.toString().padStart(5, '0')}`,
                        categoryCode: stickerCategory,
                        batchId: 'LOTE-EXISTENTE-01',
                        status: 'PRE_EMITIDO',
                        price: categories.find(c => c.id === stickerCategory)?.price || 10,
                        cryptoHash: '9D4E2F1A8C0B7E5D3A1F9C7E5D3A1F9C',
                        shortHash: '9D4E2F',
                        createdAt: new Date().toISOString(),
                        validSchedule: 'DIURNO_HASTA_17'
                      }}
                      categoryName={categories.find(c => c.id === stickerCategory)?.name || 'General Feria'}
                      size={stickerSize}
                    />
                  </div>

                  {/* Acciones Rápidas */}
                  <div className="space-y-2">
                    <button
                      type="button"
                      onClick={() => {
                        setStickerModalTickets(tickets.filter(t => t.status === 'PRE_EMITIDO').slice(0, 48));
                        setIsStickerModalOpen(true);
                      }}
                      className="w-full py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs shadow-md shadow-emerald-600/20 transition flex items-center justify-center gap-2 cursor-pointer"
                    >
                      <Printer size={14} />
                      <span>Imprimir Muestra de Stickers (48 etiquetas)</span>
                    </button>
                  </div>

                  {/* Resumen de Flujo de Operación */}
                  <div className="p-3.5 rounded-2xl bg-amber-50/80 border border-amber-200/80 text-[11px] text-amber-950 space-y-1">
                    <strong className="flex items-center gap-1.5 font-bold text-amber-900">
                      <AlertTriangle size={13} className="text-amber-600" />
                      Auditoría & Trazabilidad Inmutable:
                    </strong>
                    <p className="text-amber-900/90 leading-relaxed">
                      Cada rango asignado por la administración genera un registro en el <strong>Libro Mayor Contable con hash SHA-256</strong>, impidiendo la alteración de correlativos o la omisión de talonarios.
                    </p>
                  </div>

                </div>

              </div>

              {/* Tabla de Actas & Auditoría de Rangos Físicos */}
              <div className="p-6 rounded-3xl bg-white/85 backdrop-blur-2xl border border-white/90 shadow-[0_10px_30px_rgba(0,0,0,0.03)] space-y-4">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-slate-100">
                  <div>
                    <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2 font-display">
                      <Layers size={16} className="text-emerald-700" />
                      <span>Libro Oficial de Actas de Talonarios y Rangos ({physicalBatches.length} registros)</span>
                    </h3>
                    <p className="text-xs text-slate-500">
                      Historial administrativo de lotes físicos habilitados, custodios y estados de ejecución
                    </p>
                  </div>

                  <span className="text-[11px] font-bold px-3 py-1 rounded-full bg-emerald-50 text-emerald-800 border border-emerald-200">
                    Total Patrimonial: S/. {formatNumber(physicalBatches.reduce((acc, b) => acc + b.totalAssetValue, 0))}
                  </span>
                </div>

                <div className="overflow-x-auto rounded-2xl border border-slate-200/80">
                  <table className="w-full text-left text-xs">
                    <thead className="bg-slate-50/80 text-slate-600 border-b border-slate-200 font-bold">
                      <tr>
                        <th className="p-3">N° Acta / Lote</th>
                        <th className="p-3">Rango de Series</th>
                        <th className="p-3">Categoría</th>
                        <th className="p-3">Custodio Responsable</th>
                        <th className="p-3 text-center">Cantidad</th>
                        <th className="p-3 text-right">Valor Total</th>
                        <th className="p-3 text-right">Acciones</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {physicalBatches.map(batch => {
                        const batchTickets = tickets.filter(t => t.batchId === batch.batchId);
                        const activated = batchTickets.filter(t => t.status === 'ACTIVADO' || t.status === 'INGRESADO').length;

                        return (
                          <tr key={batch.id} className="hover:bg-slate-50/60 transition">
                            <td className="p-3">
                              <div className="font-bold text-slate-900 font-mono">{batch.actNumber}</div>
                              <span className="text-[10px] text-slate-500">{new Date(batch.registeredAt).toLocaleDateString()}</span>
                            </td>
                            <td className="p-3">
                              <div className="font-bold font-mono text-emerald-900">
                                {batch.prefix}-{batch.startNumber.toString().padStart(5, '0')} al {batch.endNumber.toString().padStart(5, '0')}
                              </div>
                              <span className="text-[10px] text-slate-500">{batch.notes}</span>
                            </td>
                            <td className="p-3">
                              <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-slate-100 text-slate-800">
                                {batch.categoryCode}
                              </span>
                            </td>
                            <td className="p-3 font-medium text-slate-800">
                              {batch.custodianName}
                            </td>
                            <td className="p-3 text-center">
                              <span className="font-bold font-mono text-slate-900">{formatNumber(batch.count)}</span>
                              {batchTickets.length > 0 && (
                                <div className="text-[10px] text-slate-500">
                                  {activated} activados
                                </div>
                              )}
                            </td>
                            <td className="p-3 text-right font-bold font-mono text-slate-900">
                              {formatCurrency(batch.totalAssetValue)}
                            </td>
                            <td className="p-3 text-right">
                              <button
                                onClick={() => {
                                  const list = batchTickets.length > 0 ? batchTickets : tickets.slice(0, 48);
                                  setStickerModalTickets(list);
                                  setIsStickerModalOpen(true);
                                }}
                                className="px-2.5 py-1.5 rounded-xl bg-emerald-50 hover:bg-emerald-100 text-emerald-800 font-bold text-[11px] border border-emerald-200 transition inline-flex items-center gap-1 cursor-pointer"
                              >
                                <Printer size={12} />
                                <span>Imprimir Lote</span>
                              </button>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>

              </div>

            </div>
          )}

          {/* TAB 5: ANULACIÓN DE SERIES */}
          {adminTab === 'ANULACION' && (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 animate-fadeIn">
              <div className="lg:col-span-6 sis-card p-5 space-y-4 border-rose-200">
                <div className="flex items-center gap-2 pb-3 border-b border-rose-100 text-rose-800 font-bold text-sm">
                  <Ban size={16} className="text-rose-600" />
                  <h2>Anulación de Serie por Robo o Extravío</h2>
                </div>

                <form onSubmit={handleRevokeSubmit} className="space-y-3">
                  <div>
                    <label className="text-xs font-semibold text-slate-700 block mb-1">
                      Serie del Boleto a Inhabilitar:
                    </label>
                    <input
                      type="text"
                      placeholder="Ej. FEGA-2026-GEN-00505"
                      value={revokeSerial}
                      onChange={e => setRevokeSerial(e.target.value)}
                      className="w-full sis-input px-3 py-2 text-xs font-mono font-bold text-rose-700"
                      required
                    />
                  </div>

                  <div>
                    <label className="text-xs font-semibold text-slate-700 block mb-1">
                      Motivo de la Baja:
                    </label>
                    <select
                      value={revokeReason}
                      onChange={e => setRevokeReason(e.target.value)}
                      className="w-full sis-input px-3 py-2 text-xs"
                    >
                      <option value="Pérdida de talonario físico">Pérdida de talonario físico</option>
                      <option value="Robo o sustracción de entradas">Robo o sustracción de entradas</option>
                      <option value="Boleto físico dañado / código ilegible">Boleto físico dañado / código ilegible</option>
                    </select>
                  </div>

                  <button
                    type="submit"
                    className="w-full py-2.5 sis-btn-danger text-xs font-bold flex items-center justify-center gap-1.5"
                  >
                    <Ban size={14} />
                    <span>Inhabilitar Serie Inmediatamente</span>
                  </button>

                  {revokeMessage && (
                    <div className="p-2.5 rounded-lg bg-rose-50 border border-rose-200 text-xs text-rose-950 flex items-center gap-2 animate-fadeIn">
                      <CheckCircle size={15} className="text-rose-700 shrink-0" />
                      <span>{revokeMessage}</span>
                    </div>
                  )}
                </form>
              </div>
            </div>
          )}

          {/* Inventario Global de Boletos */}
          <div className="sis-card p-5 space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-slate-100">
              <div>
                <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
                  <Layers size={16} className="text-slate-600" />
                  <span>Inventario General de Boletos ({filteredTickets.length} registros)</span>
                </h3>
                <p className="text-xs text-slate-500">
                  Control de estado de cada serie física registrada en el sistema
                </p>
              </div>

              <div className="flex items-center gap-2 flex-wrap">
                <div className="relative min-w-[200px]">
                  <Search size={13} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                  <input
                    type="text"
                    placeholder="Buscar serie o lote..."
                    value={searchTerm}
                    onChange={e => setSearchTerm(e.target.value)}
                    className="w-full sis-input pl-8 pr-3 py-1.5 text-xs"
                  />
                </div>

                <select
                  value={statusFilter}
                  onChange={e => setStatusFilter(e.target.value)}
                  className="sis-input px-3 py-1.5 text-xs font-semibold"
                >
                  <option value="ALL">Todos los Estados</option>
                  <option value="PRE_EMITIDO">En Talonario (Sin Vender)</option>
                  <option value="ACTIVADO">Vendidos (Por Ingresar)</option>
                  <option value="INGRESADO">Ya Ingresaron</option>
                  <option value="DADO_DE_BAJA">Anulados</option>
                </select>
              </div>
            </div>

            {/* Tabla Estructurada */}
            <div className="overflow-x-auto rounded-lg border border-slate-200">
              <table className="w-full text-left sis-table">
                <thead>
                  <tr>
                    <th>Número de Serie</th>
                    <th>Categoría</th>
                    <th>Horario de Validez</th>
                    <th>Estado</th>
                    <th>Precio</th>
                    <th className="text-right">Acción</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredTickets.slice(0, 10).map((t) => (
                    <tr key={t.id}>
                      <td className="font-bold font-mono text-slate-900">{t.serialNumber}</td>
                      <td>
                        {t.isInvitation ? (
                          <span className="text-amber-800 font-bold flex items-center gap-1 text-xs">
                            <Award size={12} className="text-amber-600" /> {t.recipientName || 'Invitación Autoridad'}
                          </span>
                        ) : (
                          t.categoryCode
                        )}
                      </td>
                      <td className="text-slate-500 text-xs">
                        {t.validSchedule === 'DIURNO_HASTA_17' ? 'Diurno (Hasta 17:00)' : t.validSchedule === 'NOCHE_CONCIERTO' ? 'Noche Concierto' : 'Todo Horario'}
                      </td>
                      <td>
                        <StatusBadge status={t.status} size="sm" />
                      </td>
                      <td className="font-bold font-mono text-slate-900">
                        {t.price === 0 ? 'S/. 0.00' : formatCurrency(t.price)}
                      </td>
                      <td className="text-right">
                        <button
                          onClick={() => {
                            setPrintModalTickets([t]);
                            setIsPrintModalOpen(true);
                          }}
                          className="px-2.5 py-1 sis-btn-secondary text-xs font-semibold"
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
        </>
      )}

      {/* Ticket Print Modal */}
      <TicketPrintModal
        tickets={printModalTickets}
        isOpen={isPrintModalOpen}
        onClose={() => setIsPrintModalOpen(false)}
      />

      {/* Sticker Sheet Print Modal */}
      <StickerPrintModal
        tickets={stickerModalTickets}
        categories={categories}
        isOpen={isStickerModalOpen}
        onClose={() => setIsStickerModalOpen(false)}
      />

    </div>
  );
};
