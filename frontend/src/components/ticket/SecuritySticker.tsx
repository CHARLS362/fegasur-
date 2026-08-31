import React from 'react';
import { Ticket } from '../../types';
import { BarcodeRenderer } from './BarcodeRenderer';
import { ShieldCheck, Lock, Sparkles } from 'lucide-react';
import { formatCurrency } from '../../utils/formatters';

interface SecurityStickerProps {
  ticket: Ticket;
  categoryName?: string;
  size?: 'standard' | 'compact' | 'large'; // standard: 60x30mm, compact: 50x25mm, large: 70x35mm
  className?: string;
}

export const SecuritySticker: React.FC<SecurityStickerProps> = ({
  ticket,
  categoryName = 'General Feria',
  size = 'standard',
  className = ''
}) => {
  const isNight = ticket.categoryCode === 'CONCIERTO_NOCHE';
  const isInvitation = ticket.isInvitation;

  const categoryColor = isInvitation 
    ? 'border-amber-500 text-amber-900 bg-amber-50/90' 
    : isNight 
      ? 'border-purple-600 text-purple-950 bg-purple-50/90' 
      : 'border-emerald-600 text-emerald-950 bg-emerald-50/90';

  const badgeColor = isInvitation 
    ? 'bg-amber-600 text-white' 
    : isNight 
      ? 'bg-purple-700 text-white' 
      : 'bg-emerald-700 text-white';

  return (
    <div className={`relative bg-white border-2 border-slate-800 rounded-xl p-2.5 shadow-xs flex flex-col justify-between overflow-hidden font-sans select-none print:shadow-none print:border-black ${
      size === 'compact' ? 'w-[200px] h-[95px] text-[9px]' : size === 'large' ? 'w-[280px] h-[135px] text-xs' : 'w-[240px] h-[115px] text-[10px]'
    } ${className}`}>
      
      {/* Micro-patrón de seguridad en marca de agua */}
      <div className="absolute inset-0 opacity-[0.03] pointer-events-none bg-[radial-gradient(#000_1px,transparent_1px)] [background-size:6px_6px]" />
      
      {/* Borde guilloche de seguridad superior */}
      <div className="flex items-center justify-between pb-1 border-b border-slate-300 relative z-10">
        <div className="flex items-center gap-1.5 min-w-0">
          <div className={`p-0.5 rounded ${badgeColor} shrink-0`}>
            <ShieldCheck size={11} />
          </div>
          <span className="font-black font-display uppercase tracking-wider text-slate-900 text-[10px] truncate">
            FEGASUR 2026
          </span>
        </div>

        <span className="text-[9px] font-mono font-bold px-1.5 py-0.2 rounded bg-slate-100 text-slate-700 border border-slate-300 shrink-0">
          {ticket.shortHash ? `#${ticket.shortHash}` : 'SEC-OK'}
        </span>
      </div>

      {/* Código de Barras Central de Alta Densidad */}
      <div className="my-auto py-1 px-1 bg-slate-50/80 rounded border border-slate-200/80 flex flex-col items-center justify-center relative z-10">
        <BarcodeRenderer 
          value={ticket.serialNumber} 
          height={size === 'compact' ? 24 : size === 'large' ? 36 : 28} 
          width={size === 'compact' ? 1.0 : size === 'large' ? 1.4 : 1.2} 
          displayValue={false}
          className="w-full flex justify-center"
        />
        <div className="text-[9px] sm:text-[10px] font-mono font-black tracking-widest text-slate-900 mt-0.5">
          {ticket.serialNumber}
        </div>
      </div>

      {/* Pie del Sticker: Tarifa & Validación */}
      <div className="flex items-center justify-between pt-1 border-t border-slate-300 text-[9px] relative z-10">
        <span className={`px-1.5 py-0.2 rounded font-bold uppercase truncate max-w-[140px] ${categoryColor}`}>
          {isInvitation ? 'PASE DE HONOR' : categoryName}
        </span>

        <span className="font-mono font-black text-slate-900">
          {isInvitation ? 'S/. 0.00' : formatCurrency(ticket.price)}
        </span>
      </div>

      {/* Microtexto perimetral */}
      <div className="absolute -bottom-1 -right-1 opacity-20 text-[6px] font-mono pointer-events-none">
        VALIDACIÓN DIGITAL OBLIGATORIA
      </div>
    </div>
  );
};
