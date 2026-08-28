import React from 'react';
import { TicketStatus } from '../../types';
import { CheckCircle2, Clock, Ban } from 'lucide-react';

interface StatusBadgeProps {
  status: TicketStatus;
  size?: 'sm' | 'md' | 'lg';
}

export const StatusBadge: React.FC<StatusBadgeProps> = ({ status, size = 'md' }) => {
  const configs: Record<TicketStatus, { label: string; bg: string; text: string; border: string; icon: React.ReactNode; tooltip: string }> = {
    PRE_EMITIDO: {
      label: 'Sin Vender (En Talonario)',
      bg: 'bg-stone-100',
      text: 'text-stone-700 font-semibold',
      border: 'border-stone-300',
      icon: <Clock size={size === 'sm' ? 12 : 14} className="text-stone-500" />,
      tooltip: 'Boleto impreso sin activar. No permite el ingreso hasta que sea cobrado en boletería.'
    },
    ACTIVADO: {
      label: 'Vendida • Lista para Entrar',
      bg: 'bg-emerald-50',
      text: 'text-emerald-900 font-bold',
      border: 'border-emerald-300',
      icon: <CheckCircle2 size={size === 'sm' ? 12 : 14} className="text-emerald-700" />,
      tooltip: 'Pago confirmado. La entrada está lista para que el asistente ingrese por la puerta.'
    },
    INGRESADO: {
      label: 'Dentro de la Feria',
      bg: 'bg-blue-50',
      text: 'text-blue-900 font-semibold',
      border: 'border-blue-300',
      icon: <CheckCircle2 size={size === 'sm' ? 12 : 14} className="text-blue-700" />,
      tooltip: 'El asistente ya usó esta entrada para ingresar al recinto ferial.'
    },
    DADO_DE_BAJA: {
      label: 'Anulada / Bloqueada',
      bg: 'bg-rose-50',
      text: 'text-rose-900 font-bold',
      border: 'border-rose-300',
      icon: <Ban size={size === 'sm' ? 12 : 14} className="text-rose-700" />,
      tooltip: 'Entrada bloqueada por reporte de pérdida o robo. Acceso denegado.'
    }
  };

  const c = configs[status] || configs.PRE_EMITIDO;
  const padding = size === 'sm' ? 'px-2 py-0.5 text-[11px]' : size === 'lg' ? 'px-3.5 py-1.5 text-sm' : 'px-2.5 py-1 text-xs';

  return (
    <span 
      title={c.tooltip}
      className={`inline-flex items-center gap-1.5 rounded-lg border ${c.bg} ${c.text} ${c.border} ${padding} select-none transition shadow-2xs`}
    >
      {c.icon}
      <span>{c.label}</span>
    </span>
  );
};
