import React, { useState } from 'react';
import { Ticket, TicketCategory } from '../../types';
import { SecuritySticker } from './SecuritySticker';
import { Printer, X, LayoutGrid, Sliders, Layers, FileDown, CheckCircle2 } from 'lucide-react';
import { formatNumber } from '../../utils/formatters';

interface StickerPrintModalProps {
  isOpen: boolean;
  onClose: () => void;
  tickets: Ticket[];
  categories: TicketCategory[];
  batchTitle?: string;
}

export const StickerPrintModal: React.FC<StickerPrintModalProps> = ({
  isOpen,
  onClose,
  tickets,
  categories,
  batchTitle = 'Lote de Stickers de Seguridad'
}) => {
  const [layoutMode, setLayoutMode] = useState<'A4_GRID' | 'ROLL'>('A4_GRID');
  const [stickerSize, setStickerSize] = useState<'standard' | 'compact' | 'large'>('standard');
  const [columnsCount, setColumnsCount] = useState<number>(3);

  if (!isOpen || tickets.length === 0) return null;

  const categoryMap = new Map(categories.map(c => [c.id, c.name]));

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-2 sm:p-4 bg-slate-900/80 backdrop-blur-md animate-fadeIn">
      
      {/* Contenedor Modal */}
      <div className="bg-white rounded-3xl w-full max-w-5xl max-h-[92vh] flex flex-col shadow-2xl border border-slate-200 overflow-hidden">
        
        {/* Header del Modal (No se imprime) */}
        <div className="p-4 sm:p-5 border-b border-slate-200 bg-slate-50 flex items-center justify-between gap-3 print:hidden">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-emerald-600 flex items-center justify-center text-white shadow-md shadow-emerald-600/20">
              <Printer size={20} />
            </div>
            <div>
              <h2 className="text-base sm:text-lg font-bold text-slate-900 font-display">
                Impresor de Planchas de Stickers — {batchTitle}
              </h2>
              <p className="text-xs text-slate-500">
                {formatNumber(tickets.length)} etiquetas preparadas para serializar boletos preexistentes.
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={handlePrint}
              className="flex items-center gap-2 px-4 py-2 rounded-2xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs shadow-md shadow-emerald-600/20 transition-all hover:-translate-y-0.5 cursor-pointer"
            >
              <Printer size={15} />
              <span>Imprimir Stickers</span>
            </button>

            <button
              onClick={onClose}
              className="p-2 rounded-2xl bg-slate-200 hover:bg-slate-300 text-slate-700 transition"
              title="Cerrar"
            >
              <X size={18} />
            </button>
          </div>
        </div>

        {/* Controles de Configuración de Plancha (No se imprimen) */}
        <div className="px-5 py-3 bg-white border-b border-slate-100 flex flex-wrap items-center justify-between gap-3 text-xs print:hidden">
          
          {/* Formato de Impresión */}
          <div className="flex items-center gap-2">
            <span className="font-bold text-slate-700">Formato de Papel:</span>
            <div className="flex items-center p-0.5 rounded-xl bg-slate-100 border border-slate-200">
              <button
                onClick={() => { setLayoutMode('A4_GRID'); setColumnsCount(3); }}
                className={`px-3 py-1 rounded-lg font-semibold transition ${layoutMode === 'A4_GRID' ? 'bg-white text-emerald-800 shadow-2xs font-bold' : 'text-slate-500'}`}
              >
                Plancha A4 (3 Col.)
              </button>
              <button
                onClick={() => { setLayoutMode('A4_GRID'); setColumnsCount(4); }}
                className={`px-3 py-1 rounded-lg font-semibold transition ${layoutMode === 'A4_GRID' && columnsCount === 4 ? 'bg-white text-emerald-800 shadow-2xs font-bold' : 'text-slate-500'}`}
              >
                Plancha A4 (4 Col.)
              </button>
              <button
                onClick={() => { setLayoutMode('ROLL'); setColumnsCount(1); }}
                className={`px-3 py-1 rounded-lg font-semibold transition ${layoutMode === 'ROLL' ? 'bg-white text-emerald-800 shadow-2xs font-bold' : 'text-slate-500'}`}
              >
                Rollo Térmico Continuo
              </button>
            </div>
          </div>

          {/* Tamaño del Sticker */}
          <div className="flex items-center gap-2">
            <span className="font-bold text-slate-700">Tamaño del Sticker:</span>
            <div className="flex items-center p-0.5 rounded-xl bg-slate-100 border border-slate-200">
              <button
                onClick={() => setStickerSize('compact')}
                className={`px-2.5 py-1 rounded-lg font-semibold transition ${stickerSize === 'compact' ? 'bg-white text-slate-900 shadow-2xs font-bold' : 'text-slate-500'}`}
              >
                50x25 mm (Compacto)
              </button>
              <button
                onClick={() => setStickerSize('standard')}
                className={`px-2.5 py-1 rounded-lg font-semibold transition ${stickerSize === 'standard' ? 'bg-white text-slate-900 shadow-2xs font-bold' : 'text-slate-500'}`}
              >
                60x30 mm (Estándar)
              </button>
            </div>
          </div>

          {/* Guía de Aplicación */}
          <div className="text-[11px] text-slate-500 bg-amber-50 px-3 py-1.5 rounded-xl border border-amber-200 flex items-center gap-1.5">
            <CheckCircle2 size={13} className="text-amber-600" />
            <span>Pega el sticker en el anverso del boleto físico ya impreso.</span>
          </div>

        </div>

        {/* Área de Visualización e Impresión */}
        <div className="flex-1 overflow-y-auto p-6 bg-slate-100/60 print:bg-white print:p-0 print:overflow-visible">
          
          <div className={`mx-auto bg-white p-4 sm:p-6 rounded-2xl shadow-sm border border-slate-200 print:shadow-none print:border-none print:p-0 ${
            layoutMode === 'A4_GRID' ? 'max-w-[210mm]' : 'max-w-[80mm]'
          }`}>
            
            <div className={`grid gap-3 print:gap-2 justify-items-center ${
              layoutMode === 'ROLL' 
                ? 'grid-cols-1' 
                : columnsCount === 4 
                  ? 'grid-cols-2 sm:grid-cols-4' 
                  : 'grid-cols-1 sm:grid-cols-2 md:grid-cols-3'
            }`}>
              {tickets.map(ticket => (
                <div key={ticket.id} className="break-inside-avoid print:mb-2">
                  <SecuritySticker 
                    ticket={ticket} 
                    categoryName={categoryMap.get(ticket.categoryCode) || 'General Feria'} 
                    size={stickerSize} 
                  />
                </div>
              ))}
            </div>

          </div>

        </div>

        {/* Footer del Modal */}
        <div className="p-4 bg-slate-50 border-t border-slate-200 flex items-center justify-between text-xs text-slate-500 print:hidden">
          <span>Configurado para hojas adhesivas A4 de 3x8 (24 etiquetas) o 4x10 (40 etiquetas).</span>
          <button
            onClick={onClose}
            className="px-4 py-2 rounded-xl bg-slate-200 hover:bg-slate-300 text-slate-800 font-semibold transition"
          >
            Cerrar Ventana
          </button>
        </div>

      </div>

    </div>
  );
};
