import React, { useState } from 'react';
import { Ticket } from '../../types';
import { HorizontalTicket } from './HorizontalTicket';
import { X, Printer, Download, Check, FileText } from 'lucide-react';

interface TicketPrintModalProps {
  tickets: Ticket[];
  isOpen: boolean;
  onClose: () => void;
}

export const TicketPrintModal: React.FC<TicketPrintModalProps> = ({
  tickets,
  isOpen,
  onClose
}) => {
  const [copied, setCopied] = useState(false);

  if (!isOpen || tickets.length === 0) return null;

  const handlePrint = () => {
    window.print();
  };

  const handleCopySerials = () => {
    const text = tickets.map(t => `${t.serialNumber} | Hash: ${t.shortHash} | Estado: ${t.status}`).join('\n');
    navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs overflow-y-auto">
      <div className="relative w-full max-w-5xl bg-white border border-stone-300 rounded-2xl shadow-2xl overflow-hidden my-8">
        
        {/* Modal Header */}
        <div className="p-4 sm:p-5 border-b border-stone-200 bg-stone-50 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-lg bg-emerald-50 border border-emerald-300 text-emerald-800">
              <FileText size={20} />
            </div>
            <div>
              <h3 className="text-lg font-bold font-display text-slate-900">
                Centro de Impresión y Emisión — FEGASUR 2026
              </h3>
              <p className="text-xs text-slate-600">
                {tickets.length} {tickets.length === 1 ? 'boleto preparado' : 'boletos preparados'} para impresión oficial o despacho digital
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={handleCopySerials}
              className="px-3 py-1.5 rounded-lg bg-white hover:bg-stone-100 border border-stone-300 text-xs text-slate-800 font-semibold flex items-center gap-1.5 transition"
            >
              {copied ? <Check size={14} className="text-emerald-700" /> : <Download size={14} />}
              <span>{copied ? 'Copiado' : 'Copiar Series'}</span>
            </button>
            <button
              onClick={handlePrint}
              className="px-4 py-1.5 rounded-lg bg-emerald-700 hover:bg-emerald-600 text-white text-xs font-bold flex items-center gap-1.5 shadow-sm transition"
            >
              <Printer size={14} />
              <span>Imprimir Documento</span>
            </button>
            <button
              onClick={onClose}
              className="p-1.5 rounded-lg bg-stone-100 hover:bg-stone-200 text-slate-600 hover:text-slate-900 transition ml-2 border border-stone-200"
            >
              <X size={18} />
            </button>
          </div>
        </div>

        {/* Modal Body: Ticket list preview */}
        <div className="p-6 max-h-[70vh] overflow-y-auto space-y-6 bg-stone-100/50">
          <div className="flex items-center justify-between pb-2 border-b border-stone-200 text-xs text-slate-600">
            <span>Formato Oficial: <strong>Boleto Horizontal Ferial (3:1)</strong></span>
            <span>Resolución de Código: <strong>300 DPI Criptográfico</strong></span>
          </div>

          <div className="space-y-6 flex flex-col items-center">
            {tickets.map((ticket) => (
              <div key={ticket.id} className="w-full flex justify-center">
                <HorizontalTicket 
                  ticket={ticket} 
                  interactiveTear={false}
                  showStatusOverlay={true}
                />
              </div>
            ))}
          </div>
        </div>

        {/* Modal Footer */}
        <div className="p-4 border-t border-stone-200 bg-stone-50 flex items-center justify-between text-xs text-slate-600">
          <span>Gobierno Regional de Puno — Campo Ferial Juliaca</span>
          <span className="font-mono text-slate-500">IEEE 830 / RUP Cryptographic Print Service</span>
        </div>

      </div>
    </div>
  );
};
