import React, { useState } from 'react';
import { useFegasur } from '../../../context/FegasurContext';
import { TICKET_CATEGORIES } from '../../../data/categories';
import { formatCurrency, formatDateTime } from '../../../utils/formatters';
import { StatCard } from '../../common/StatCard';
import { 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  Tooltip, 
  ResponsiveContainer, 
  PieChart, 
  Pie, 
  Cell 
} from 'recharts';
import { 
  DollarSign, 
  TrendingUp, 
  Users, 
  BarChart3, 
  Download, 
  Search, 
  FileSpreadsheet, 
  Layers
} from 'lucide-react';

export const FinancialLedgerModule: React.FC = () => {
  const { ledger, tickets, totalRevenue, currentInside, ticketsByStatus } = useFegasur();
  const [ledgerSearch, setLedgerSearch] = useState('');

  // Compute Revenue by Category for Bar Chart
  const categoryRevenueData = TICKET_CATEGORIES.map(cat => {
    const soldTickets = tickets.filter(
      t => t.categoryCode === cat.id && (t.status === 'ACTIVADO' || t.status === 'INGRESADO')
    );
    return {
      name: cat.shortName,
      recaudado: soldTickets.length * cat.price,
      cantidad: soldTickets.length,
      color: cat.colorScheme.primary
    };
  });

  // Ticket Status Distribution for Pie Chart
  const statusPieData = [
    { name: 'Vendidas (Por Ingresar)', value: ticketsByStatus.activados, color: '#059669' },
    { name: 'En el Recinto', value: ticketsByStatus.ingresados, color: '#0284c7' },
    { name: 'En Talonario (Sin Vender)', value: ticketsByStatus.preEmitidos, color: '#94a3b8' },
    { name: 'Anuladas / Bloqueadas', value: ticketsByStatus.dadosDeBaja, color: '#e11d48' }
  ];

  // Filtered Ledger Entries
  const filteredLedger = ledger.filter(entry => 
    entry.id.toLowerCase().includes(ledgerSearch.toLowerCase()) ||
    entry.actor.toLowerCase().includes(ledgerSearch.toLowerCase()) ||
    entry.details.toLowerCase().includes(ledgerSearch.toLowerCase()) ||
    (entry.serialNumber && entry.serialNumber.toLowerCase().includes(ledgerSearch.toLowerCase()))
  );

  // Friendly action names mapping
  const formatActionName = (action: string) => {
    switch (action) {
      case 'TICKET_ACTIVATED': return 'Venta y Activación';
      case 'TICKET_CONSUMED': return 'Ingreso en Puerta';
      case 'BATCH_GENERATED': return 'Creación de Talonario';
      case 'TICKET_REVOKED': return 'Anulación de Entrada';
      case 'SHIFT_OPENED': return 'Apertura de Caja';
      case 'SHIFT_CLOSED': return 'Cierre de Caja';
      default: return action;
    }
  };

  // Export JSON handler
  const handleExportJSON = () => {
    const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(ledger, null, 2));
    const downloadAnchor = document.createElement('a');
    downloadAnchor.setAttribute("href", dataStr);
    downloadAnchor.setAttribute("download", `FEGASUR_2026_REPORTE_FINANCIERO_${new Date().toISOString().slice(0, 10)}.json`);
    document.body.appendChild(downloadAnchor);
    downloadAnchor.click();
    downloadAnchor.remove();
  };

  // Export CSV handler
  const handleExportCSV = () => {
    const headers = "ID_Movimiento,Fecha_Hora,Operacion,Responsable,Numero_Boleto,Detalle\n";
    const rows = ledger.map(e => 
      `"${e.id}","${e.timestamp}","${formatActionName(e.action)}","${e.actor}","${e.serialNumber || ''}","${e.details.replace(/"/g, '""')}"`
    ).join("\n");
    const blob = new Blob([headers + rows], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.setAttribute("href", url);
    link.setAttribute("download", `FEGASUR_2026_REPORTE_VENTAS_${new Date().toISOString().slice(0, 10)}.csv`);
    document.body.appendChild(link);
    link.click();
    link.remove();
  };

  return (
    <div className="space-y-8 animate-fadeIn text-slate-900">
      
      {/* Module Title Banner */}
      <div className="p-6 rounded-3xl bg-white border border-stone-200 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-amber-700">
            <BarChart3 size={16} />
            <span>Finanzas y Control de Recaudación</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-black font-display text-slate-900 tracking-tight mt-1">
            Reporte de Ventas y Movimientos
          </h1>
          <p className="text-sm text-slate-600 mt-1 max-w-2xl">
            Monitorea en tiempo real cuánto dinero se ha recaudado, qué entradas se venden más y el historial de todas las transacciones realizadas.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={handleExportCSV}
            className="px-4 py-2.5 rounded-2xl bg-stone-100 hover:bg-stone-200 border border-stone-300 text-xs text-slate-800 font-bold flex items-center gap-2 transition"
          >
            <FileSpreadsheet size={15} />
            <span>Descargar en Excel (CSV)</span>
          </button>
          <button
            onClick={handleExportJSON}
            className="px-4 py-2.5 rounded-2xl bg-emerald-700 hover:bg-emerald-600 text-white text-xs font-bold flex items-center gap-2 shadow-xs transition"
          >
            <Download size={15} />
            <span>Descargar Reporte Completo</span>
          </button>
        </div>
      </div>

      {/* KPI Stats Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          title="Dinero Total Recaudado"
          value={formatCurrency(totalRevenue)}
          subtitle="Cobrado en ventanillas"
          icon={<DollarSign size={20} className="text-emerald-700" />}
          variant="emerald"
        />
        <StatCard
          title="Entradas Vendidas"
          value={`${ticketsByStatus.activados + ticketsByStatus.ingresados} boletos`}
          subtitle={`${ticketsByStatus.activados} personas por entrar`}
          icon={<TrendingUp size={20} className="text-amber-700" />}
          variant="gold"
        />
        <StatCard
          title="Personas en el Recinto"
          value={`${currentInside} asistentes`}
          subtitle="Aforo en este momento"
          icon={<Users size={20} className="text-blue-700" />}
          variant="purple"
        />
        <StatCard
          title="Boletos en Talonarios"
          value={`${ticketsByStatus.preEmitidos} disponibles`}
          subtitle="Listos para seguir vendiendo"
          icon={<Layers size={20} className="text-slate-500" />}
          variant="default"
        />
      </div>

      {/* Analytics Charts Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* Chart 1: Revenue by Category (7/12) */}
        <div className="lg:col-span-7 p-6 rounded-3xl bg-white border border-stone-200 shadow-sm space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-sm font-bold uppercase tracking-wider text-slate-900">
                Dinero Recaudado por Tipo de Entrada
              </h3>
              <p className="text-xs text-slate-500">Ingresos acumulados en Soles peruanos (PEN)</p>
            </div>
            <span className="text-xs font-bold text-emerald-900 bg-emerald-50 px-3 py-1 rounded-full border border-emerald-200">
              TOTAL: {formatCurrency(totalRevenue)}
            </span>
          </div>

          <div className="h-64 w-full pt-4">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={categoryRevenueData} margin={{ top: 10, right: 10, left: 10, bottom: 20 }}>
                <XAxis dataKey="name" stroke="#64748b" fontSize={11} tickLine={false} />
                <YAxis stroke="#64748b" fontSize={11} tickLine={false} tickFormatter={v => `S/. ${v}`} />
                <Tooltip 
                  formatter={(value: number) => [`S/. ${value.toFixed(2)}`, 'Recaudado']}
                  contentStyle={{ backgroundColor: '#ffffff', borderColor: '#e2e8f0', borderRadius: '12px', color: '#0f172a', fontSize: '12px', boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)' }}
                />
                <Bar dataKey="recaudado" radius={[8, 8, 0, 0]}>
                  {categoryRevenueData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Chart 2: Tickets Status Breakdown (5/12) */}
        <div className="lg:col-span-5 p-6 rounded-3xl bg-white border border-stone-200 shadow-sm space-y-4">
          <div>
            <h3 className="text-sm font-bold uppercase tracking-wider text-slate-900">
              Estado de Todas las Entradas
            </h3>
            <p className="text-xs text-slate-500">Distribución de boletos del evento</p>
          </div>

          <div className="h-48 w-full flex items-center justify-center">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={statusPieData}
                  cx="50%"
                  cy="50%"
                  innerRadius={45}
                  outerRadius={70}
                  paddingAngle={4}
                  dataKey="value"
                >
                  {statusPieData.map((entry, index) => (
                    <Cell key={`pie-cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip 
                  contentStyle={{ backgroundColor: '#ffffff', borderColor: '#e2e8f0', borderRadius: '12px', color: '#0f172a', fontSize: '12px', boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)' }}
                />
              </PieChart>
            </ResponsiveContainer>
          </div>

          {/* Pie legend */}
          <div className="grid grid-cols-2 gap-2 text-xs pt-2 border-t border-stone-100 font-medium">
            {statusPieData.map((item, idx) => (
              <div key={idx} className="flex items-center gap-2">
                <div className="w-3 h-3 rounded-full shrink-0" style={{ backgroundColor: item.color }} />
                <span className="text-slate-600 truncate text-[11px]">{item.name}:</span>
                <span className="font-bold text-slate-900">{item.value}</span>
              </div>
            ))}
          </div>
        </div>

      </div>

      {/* Records Table */}
      <div className="p-6 rounded-3xl bg-white border border-stone-200 shadow-sm space-y-4">
        
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h3 className="text-base font-bold font-display text-slate-900">
              Historial de Todas las Operaciones
            </h3>
            <p className="text-xs text-slate-500 mt-0.5">
              Registro ordenado de cada venta, ingreso en puerta, anulación y apertura de caja
            </p>
          </div>

          <div className="relative">
            <Search size={14} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              placeholder="Buscar por serie, cajero o acción..."
              value={ledgerSearch}
              onChange={e => setLedgerSearch(e.target.value)}
              className="pl-9 pr-3 py-2 rounded-xl bg-stone-50 border border-stone-300 text-xs text-slate-900 placeholder-slate-400 focus:outline-none focus:border-emerald-600 w-64 font-medium"
            />
          </div>
        </div>

        {/* Ledger Records Table */}
        <div className="overflow-x-auto rounded-2xl border border-stone-200">
          <table className="w-full text-left text-xs text-slate-800">
            <thead className="bg-stone-100 text-[11px] font-bold text-slate-700 border-b border-stone-200">
              <tr>
                <th className="p-3.5">Fecha y Hora</th>
                <th className="p-3.5">Operación</th>
                <th className="p-3.5">Responsable</th>
                <th className="p-3.5">Boleto</th>
                <th className="p-3.5">Detalle de la Operación</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-stone-100">
              {filteredLedger.map((entry) => (
                <tr key={entry.id} className="hover:bg-stone-50 transition">
                  <td className="p-3.5 text-slate-600 font-medium whitespace-nowrap">{formatDateTime(entry.timestamp)}</td>
                  <td className="p-3.5">
                    <span className={`px-2.5 py-1 rounded-md text-[11px] font-bold ${
                      entry.action === 'TICKET_ACTIVATED' ? 'bg-emerald-50 text-emerald-950 border border-emerald-300' :
                      entry.action === 'TICKET_CONSUMED' ? 'bg-blue-50 text-blue-950 border border-blue-300' :
                      entry.action === 'TICKET_REVOKED' ? 'bg-rose-50 text-rose-950 border border-rose-300' :
                      entry.action === 'BATCH_GENERATED' ? 'bg-amber-50 text-amber-950 border border-amber-300' :
                      'bg-stone-100 text-slate-700'
                    }`}>
                      {formatActionName(entry.action)}
                    </span>
                  </td>
                  <td className="p-3.5 text-slate-800 font-semibold">{entry.actor}</td>
                  <td className="p-3.5 font-bold text-amber-900 font-mono">{entry.serialNumber || '—'}</td>
                  <td className="p-3.5 text-slate-700 max-w-sm truncate font-medium">{entry.details}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

      </div>

    </div>
  );
};
