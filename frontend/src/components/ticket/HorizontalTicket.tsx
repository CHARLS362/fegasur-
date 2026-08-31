import React, { useState } from 'react';
import { Ticket } from '../../types';
import { TICKET_CATEGORIES } from '../../data/categories';
import { StatusBadge } from '../common/StatusBadge';
import { EscarapelaBadge } from '../common/EscarapelaBadge';
import { AguayoTrim } from '../common/AguayoTrim';
import { BarcodeRenderer } from './BarcodeRenderer';
import { QRCodeRenderer } from './QRCodeRenderer';
import { Scissors, MapPin, Calendar, Clock, ShieldCheck, Sparkles, Building2, Award } from 'lucide-react';
import { formatCurrency } from '../../utils/formatters';

interface HorizontalTicketProps {
  ticket: Ticket;
  interactiveTear?: boolean;
  scale?: number;
  showStatusOverlay?: boolean;
  onTear?: () => void;
  fullWidth?: boolean;
}

export const HorizontalTicket: React.FC<HorizontalTicketProps> = ({
  ticket,
  interactiveTear = true,
  scale = 1,
  showStatusOverlay = true,
  onTear,
  fullWidth = false
}) => {
  const [isTorn, setIsTorn] = useState(false);
  const category = TICKET_CATEGORIES.find(c => c.id === ticket.categoryCode) || TICKET_CATEGORIES[0];
  const isHonorInvitation = ticket.isInvitation || category.isInvitation;

  const handleTearClick = () => {
    if (interactiveTear) {
      setIsTorn(!isTorn);
      if (onTear) onTear();
    }
  };

  return (
    <div 
      className={`relative transition-all duration-300 font-sans select-none ${fullWidth ? 'w-full' : 'max-w-5xl w-full'}`}
      style={{ transform: scale !== 1 ? `scale(${scale})` : undefined, transformOrigin: 'top center' }}
    >
      {/* Outer Panoramic Horizontal Ticket */}
      <div className={`relative flex flex-col md:flex-row w-full min-h-[275px] rounded-3xl shadow-2xl overflow-hidden border-2 ${
        isHonorInvitation 
          ? 'border-amber-400 bg-gradient-to-r from-amber-50/90 via-white to-amber-50/80 shadow-[0_0_30px_rgba(245,158,11,0.2)]' 
          : 'border-stone-300/80 bg-white'
      } transition-all duration-500 ${
        isTorn ? 'gap-4 md:gap-6' : 'gap-0'
      }`}>
        
        {/* Top/Bottom Notch Cuts */}
        {!isTorn && (
          <>
            <div className="hidden md:block absolute right-[28%] top-0 -translate-y-1/2 w-6 h-6 rounded-full bg-slate-900 border border-stone-400 z-30 shadow-inner" />
            <div className="hidden md:block absolute right-[28%] bottom-0 translate-y-1/2 w-6 h-6 rounded-full bg-slate-900 border border-stone-400 z-30 shadow-inner" />
          </>
        )}

        {/* Status Watermark Badge */}
        {showStatusOverlay && (
          <div className="absolute top-4 right-4 z-40 pointer-events-none">
            <StatusBadge status={ticket.status} size="sm" />
          </div>
        )}

        {/* ========================================================= */}
        {/* 1. MAIN BODY SECTION (72% PANORAMIC WIDTH) */}
        {/* ========================================================= */}
        <div className="flex-1 flex flex-col justify-between relative p-6 sm:p-7 bg-gradient-to-r from-amber-50/30 via-white to-stone-50/60 border-r-0 md:border-r-2 border-dashed border-stone-300">
          
          {/* Top Aguayo Trim */}
          <div className="absolute top-0 left-0 right-0">
            <AguayoTrim height="h-2" variant="vibrant" />
          </div>

          {/* Top Header: Regional Governance & Event Title */}
          <div className="flex items-start justify-between gap-4 pt-1">
            <div className="flex items-center gap-3.5">
              {/* Regional Seal */}
              <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-emerald-900 to-emerald-950 p-2 flex flex-col items-center justify-center text-white shadow-sm border border-amber-400/50">
                <span className="text-[8px] font-black uppercase text-amber-300 tracking-widest leading-none">GOB REG</span>
                <span className="text-[11px] font-black text-white leading-tight">PUNO</span>
                <Building2 size={13} className="text-emerald-300 mt-0.5" />
              </div>

              <div>
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="px-2.5 py-0.5 rounded-md bg-emerald-900 text-amber-300 text-[10px] font-black uppercase tracking-widest">
                    LVII EDICIÓN OFICIAL
                  </span>
                  <span className="text-[11px] font-bold text-slate-700 uppercase tracking-wider">
                    Feria Nacional Ganadera • Campo Ferial Juliaca
                  </span>
                </div>
                
                <h1 className="text-3xl sm:text-4xl font-black font-display tracking-tight text-emerald-950 leading-none mt-1">
                  FEGASUR <span className="text-amber-600">2026</span>
                </h1>
                
                {isHonorInvitation && ticket.recipientName ? (
                  <p className="text-xs font-bold text-amber-800 tracking-wide mt-1 flex items-center gap-1.5">
                    <Award size={14} className="text-amber-600" />
                    <span>AUTORIDAD ACREDITADA: <strong>{ticket.recipientName}</strong> ({ticket.recipientInstitution})</span>
                  </p>
                ) : (
                  <p className="text-[11px] font-bold text-purple-950 tracking-wider uppercase mt-1">
                    Puno Integrando al Perú • Recinto Oficial
                  </p>
                )}
              </div>
            </div>

            {/* Escarapela Ganadera Award Emblem */}
            <div className="hidden sm:block shrink-0">
              <EscarapelaBadge size="lg" showText={true} />
            </div>
          </div>

          {/* Center Category & Sector Band */}
          <div className="my-3 py-2.5 px-4 rounded-2xl bg-white border border-stone-200 shadow-xs flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <span 
                className="px-3.5 py-1.5 rounded-xl text-xs font-black uppercase tracking-wider text-white shadow-xs"
                style={{ backgroundColor: category.colorScheme.primary }}
              >
                {category.name}
              </span>
              <div>
                <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500 block">
                  Sector de Acceso
                </span>
                <span className="text-xs font-bold text-slate-800">
                  {category.sectorName}
                </span>
              </div>
            </div>

            <div className="text-right">
              <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500 block">
                {isHonorInvitation ? 'Tarifa Oficial' : 'Precio de Entrada'}
              </span>
              <span className="text-xl font-black text-emerald-950 font-mono">
                {ticket.price === 0 ? 'S/. 0.00 (HONOR)' : formatCurrency(ticket.price)}
              </span>
            </div>
          </div>

          {/* Schedule Rule Notice Banner */}
          <div className={`p-2 rounded-xl border text-[11px] font-bold flex items-center justify-between gap-2 ${
            ticket.validSchedule === 'DIURNO_HASTA_17' 
              ? 'bg-emerald-50 border-emerald-300 text-emerald-950'
              : ticket.validSchedule === 'NOCHE_CONCIERTO'
              ? 'bg-purple-50 border-purple-300 text-purple-950'
              : 'bg-amber-50 border-amber-300 text-amber-950'
          }`}>
            <span className="flex items-center gap-1.5">
              <Clock size={13} className="text-amber-700" />
              {ticket.validSchedule === 'DIURNO_HASTA_17' && (
                <span>VÁLIDO DESDE APERTURA HASTA 17:00 HRS • NO VÁLIDO PARA CONCIERTOS NOCTURNOS</span>
              )}
              {ticket.validSchedule === 'NOCHE_CONCIERTO' && (
                <span>VÁLIDO EXCLUSIVO EN HORARIO NOCTURNO (17:00 HRS EN ADELANTE) • CONCIERTOS ESTELARES</span>
              )}
              {ticket.validSchedule === 'TODO_HORARIO' && (
                <span>PASE DE PROTOCOLO • LIBRE TRÁNSITO PARA AUTORIDADES & PRENSA ACREDITADA</span>
              )}
            </span>
            <span className="font-mono text-[10px] uppercase px-1.5 py-0.5 rounded bg-white/70 border border-stone-200">
              PUERTA PRINCIPAL
            </span>
          </div>

          {/* Bottom Security Seals */}
          <div className="mt-3 pt-2.5 border-t border-stone-200 flex flex-wrap items-center justify-between gap-2 text-xs">
            <div className="flex items-center gap-2 font-mono text-[11px] text-slate-600">
              <ShieldCheck size={14} className="text-emerald-700" />
              <span>Serie: <strong className="text-slate-900 font-bold">{ticket.serialNumber}</strong></span>
              <span className="text-stone-300">|</span>
              <span>Lote: {ticket.batchId}</span>
            </div>

            <div className="flex items-center gap-1.5 text-[10px] font-bold text-amber-900 bg-amber-50 px-2 py-0.5 rounded-md border border-amber-300">
              <Sparkles size={12} className="text-amber-600" />
              <span>Verificación Electrónica HMAC-SHA256</span>
            </div>
          </div>

          {/* Bottom Aguayo Trim */}
          <div className="absolute bottom-0 left-0 right-0">
            <AguayoTrim height="h-2" variant="vibrant" />
          </div>
        </div>

        {/* ========================================================= */}
        {/* 2. TEARABLE TALONARIO / STUB (28% WIDTH) */}
        {/* ========================================================= */}
        <div 
          onClick={handleTearClick}
          className={`relative w-full md:w-80 p-5 bg-gradient-to-b from-stone-50 via-amber-50/40 to-stone-100 flex flex-col justify-between items-center text-center transition-all duration-300 ${
            interactiveTear ? 'cursor-pointer hover:bg-amber-50/80 group' : ''
          } ${
            isTorn ? 'translate-x-4 rotate-1 opacity-90 shadow-2xl rounded-3xl border border-amber-400' : ''
          }`}
        >
          {/* Perforation Line Scissors Icon */}
          <div className="hidden md:flex absolute -left-3.5 top-1/2 -translate-y-1/2 flex-col items-center justify-center gap-1 z-20 text-slate-400">
            <div className="w-6 h-6 rounded-full bg-white border border-stone-300 shadow-sm flex items-center justify-center text-slate-700 group-hover:scale-110 transition">
              <Scissors size={11} className="rotate-90" />
            </div>
            {interactiveTear && (
              <span className="text-[8px] uppercase tracking-tighter font-extrabold text-slate-600 bg-white/90 px-1 py-0.5 rounded shadow-2xs border border-stone-200">
                {isTorn ? 'Unir' : 'Corte'}
              </span>
            )}
          </div>

          {/* Stub Header Info */}
          <div className="w-full">
            <div className="flex items-center justify-between w-full border-b border-stone-200 pb-2">
              <span className="text-[11px] font-black uppercase tracking-wider text-emerald-950">
                TALÓN DE CONTROL
              </span>
              <span className="text-[10px] font-bold text-amber-900 bg-amber-100 px-2 py-0.5 rounded border border-amber-300">
                PUERTA PRINCIPAL
              </span>
            </div>
            <p className="text-xs font-bold text-slate-800 uppercase mt-1.5 truncate">
              {category.shortName}
            </p>
          </div>

          {/* Stub QR & Barcode in Large Format */}
          <div className="my-2 flex flex-col items-center justify-center w-full space-y-2">
            <QRCodeRenderer 
              value={`FEGASUR2026:${ticket.serialNumber}:${ticket.cryptoHash}`} 
              size={86}
            />
            
            <div className="w-full">
              <BarcodeRenderer 
                value={ticket.serialNumber} 
                height={32} 
                width={1.2}
              />
            </div>
          </div>

          {/* Stub Footer Details */}
          <div className="w-full pt-2 border-t border-stone-200 font-mono text-[10px] text-slate-700 flex flex-col gap-1">
            <div className="flex items-center justify-between">
              <span className="font-bold text-slate-900">{ticket.serialNumber}</span>
              <span className="font-extrabold text-emerald-900">
                {ticket.price === 0 ? 'S/. 0.00' : `S/. ${ticket.price.toFixed(2)}`}
              </span>
            </div>
            <div className="flex items-center justify-between text-[9px] text-slate-500">
              <span>CÓDIGO: <strong className="text-amber-800">{ticket.shortHash}</strong></span>
              <span className="text-emerald-800 font-bold font-sans">
                {ticket.validSchedule === 'DIURNO_HASTA_17' ? 'Hasta 17:00' : ticket.validSchedule === 'NOCHE_CONCIERTO' ? 'Concierto' : 'Pase Oficial'}
              </span>
            </div>
          </div>

        </div>

      </div>
    </div>
  );
};
