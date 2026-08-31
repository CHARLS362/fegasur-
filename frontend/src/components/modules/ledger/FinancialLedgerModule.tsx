import React, { useState } from 'react';
import { useFegasur } from '../../../context/FegasurContext';
import { formatCurrency, formatDateTime } from '../../../utils/formatters';
import { exportFegasurMultiSheetExcel } from '../../../utils/excelExporter';
import { 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  Tooltip, 
  ResponsiveContainer, 
  PieChart, 
  Pie, 
  Cell,
  AreaChart,
  Area,
  CartesianGrid
} from 'recharts';
import { 
  Banknote, 
  TrendingUp, 
  Users, 
  BarChart3, 
  FileSpreadsheet, 
  Layers, 
  ArrowUpRight, 
  Activity, 
  Search, 
  Award,
  ShieldCheck
} from 'lucide-react';

export const FinancialLedgerModule: React.FC = () => {
  const { 
    ledger, 
    tickets, 
    categories,
    activeShift,
    gates,
    totalRevenue, 
    currentInside, 
    totalCapacity,
    ticketsByStatus 
  } = useFegasur();

  const [ledgerSearch, setLedgerSearch] = useState('');
  const [isExporting, setIsExporting] = useState(false);

  // Hourly Sales Trend Data
  const hourlyTrendData = [
    { hora: '08:00 AM', recaudado: 350, personas: 15 },
    { hora: '09:00 AM', recaudado: 980, personas: 45 },
    { hora: '10:00 AM', recaudado: 1850, personas: 95 },
    { hora: '11:00 AM', recaudado: 3400, personas: 160 },
    { hora: '12:00 PM', recaudado: 5200, personas: 240 },
    { hora: '01:00 PM', recaudado: 7100, personas: 310 },
    { hora: '02:00 PM', recaudado: totalRevenue, personas: currentInside }
  ];

  // Category Revenue & Sold Count
  const categoryAnalytics = categories.map(cat => {
    const sold = tickets.filter(
      t => t.categoryCode === cat.id && (t.status === 'ACTIVADO' || t.status === 'INGRESADO')
    );
    return {
      name: cat.shortName,
      fullName: cat.name,
      recaudado: sold.length * cat.price,
      vendidos: sold.length,
      color: cat.colorScheme.primary
    };
  });

  // Ticket Status Breakdown
  const statusPieData = [
    { name: 'Vendidos (Por Ingresar)', value: ticketsByStatus.activados, color: '#2563eb' },
    { name: 'Dentro del Recinto', value: ticketsByStatus.ingresados, color: '#059669' },
    { name: 'En Talonarios (Stock)', value: ticketsByStatus.preEmitidos, color: '#d97706' },
    { name: 'Anulados / Bloqueados', value: ticketsByStatus.dadosDeBaja, color: '#dc2626' }
  ];

  // Filtered Ledger Entries
  const filteredLedger = ledger.filter(entry => 
    entry.id.toLowerCase().includes(ledgerSearch.toLowerCase()) ||
    entry.actor.toLowerCase().includes(ledgerSearch.toLowerCase()) ||
    entry.details.toLowerCase().includes(ledgerSearch.toLowerCase()) ||
    (entry.serialNumber && entry.serialNumber.toLowerCase().includes(ledgerSearch.toLowerCase()))
  );

  const formatActionName = (action: string) => {
    switch (action) {
      case 'TICKET_ACTIVATED': return 'Venta en Taquilla';
      case 'TICKET_CONSUMED': return 'Ingreso en Puerta';
      case 'BATCH_GENERATED': return 'Emisión de Lote';
      case 'INVITATION_ISSUED': return 'Pase Autoridad';
      case 'TICKET_REVOKED': return 'Baja de Seguridad';
      case 'SHIFT_OPENED': return 'Apertura de Turno';
      case 'SHIFT_CLOSED': return 'Arqueo de Caja';
      default: return action;
    }
  };

  const handleExportMultiSheetExcel = () => {
    setIsExporting(true);
    setTimeout(() => {
      exportFegasurMultiSheetExcel({
        tickets,
        categories,
        activeShift,
        gates,
        ledger,
        totalRevenue,
        currentInside,
        totalCapacity
      });
      setIsExporting(false);
    }, 400);
  };

  return (
    <div className="space-y-5 animate-fadeIn pb-8 text-slate-800">
      
      {/* Top Banner Institucional */}
      <div className="sis-card p-5 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex items-center gap-3.5">
          <div className="p-3 rounded-lg bg-purple-50 border border-purple-200 text-purple-700">
            <Activity size={22} />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-lg font-bold text-slate-900 tracking-tight">
                Auditoría Contable & Trazabilidad Criptográfica
              </h1>
              <span className="px-2 py-0.5 rounded bg-purple-100 border border-purple-200 text-purple-900 text-[10px] font-bold">
                Libro Mayor SHA-256
              </span>
            </div>
            <p className="text-xs text-slate-500 mt-0.5">
              Supervisión de recaudación en taquillas, ingresos en puerta y exportación de reportes a Excel.
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={handleExportMultiSheetExcel}
            disabled={isExporting}
            className="px-4 py-2 sis-btn-emerald text-xs font-bold flex items-center gap-2 shadow-xs"
            title="Descargar libro de Excel con hojas detalladas"
          >
            <FileSpreadsheet size={15} />
            <span>{isExporting ? 'Generando Excel...' : 'Descargar Reporte Oficial (.xlsx)'}</span>
            <ArrowUpRight size={13} />
          </button>
        </div>
      </div>

      {/* KPI Stats Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
        <div className="sis-card p-4 space-y-1 border-emerald-200 bg-emerald-50/20">
          <div className="flex items-center justify-between text-xs text-slate-500 font-semibold">
            <span>Recaudación Total</span>
            <Banknote size={16} className="text-emerald-700" />
          </div>
          <div className="text-2xl font-bold text-emerald-900 font-mono">{formatCurrency(totalRevenue)}</div>
          <div className="text-[11px] text-slate-500">Cobrado en Soles en ventanillas</div>
        </div>

        <div className="sis-card p-4 space-y-1 border-blue-200 bg-blue-50/20">
          <div className="flex items-center justify-between text-xs text-slate-500 font-semibold">
            <span>Boletos Vendidos</span>
            <TrendingUp size={16} className="text-blue-700" />
          </div>
          <div className="text-2xl font-bold text-slate-900 font-mono">
            {ticketsByStatus.activados + ticketsByStatus.ingresados}
          </div>
          <div className="text-[11px] text-slate-500">
            {ticketsByStatus.activados} listos para ingresar
          </div>
        </div>

        <div className="sis-card p-4 space-y-1 border-amber-200 bg-amber-50/20">
          <div className="flex items-center justify-between text-xs text-slate-500 font-semibold">
            <span>Pases de Honor</span>
            <Award size={16} className="text-amber-700" />
          </div>
          <div className="text-2xl font-bold text-amber-900 font-mono">
            {tickets.filter(t => t.categoryCode === 'AUTORIDAD_INVITACION').length}
          </div>
          <div className="text-[11px] text-slate-500">Costo S/. 0.00 (Autoridades)</div>
        </div>

        <div className="sis-card p-4 space-y-1 border-slate-200">
          <div className="flex items-center justify-between text-xs text-slate-500 font-semibold">
            <span>Stock en Imprenta</span>
            <Layers size={16} className="text-slate-500" />
          </div>
          <div className="text-2xl font-bold text-slate-900 font-mono">{ticketsByStatus.preEmitidos}</div>
          <div className="text-[11px] text-slate-500">Boletos físicos en reserva</div>
        </div>
      </div>

      {/* Analytics Charts Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        
        {/* Chart 1 (7/12): Hourly Revenue */}
        <div className="lg:col-span-7 sis-card p-5 space-y-3">
          <div className="flex items-center justify-between border-b border-slate-100 pb-2">
            <div>
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-900">
                Evolución de Recaudación (Por Hora)
              </h3>
              <p className="text-[11px] text-slate-500">Curva acumulada de ingresos durante la jornada</p>
            </div>
            <span className="text-xs font-bold text-emerald-800 font-mono">
              {formatCurrency(totalRevenue)}
            </span>
          </div>

          <div className="h-56 w-full pt-1">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={hourlyTrendData} margin={{ top: 10, right: 10, left: 0, bottom: 5 }}>
                <defs>
                  <linearGradient id="colorRecaudado" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#059669" stopOpacity={0.4}/>
                    <stop offset="95%" stopColor="#059669" stopOpacity={0.0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                <XAxis dataKey="hora" stroke="#64748b" fontSize={10} />
                <YAxis stroke="#64748b" fontSize={10} tickFormatter={v => `S/. ${v}`} />
                <Tooltip 
                  formatter={(value: number) => [`S/. ${value.toFixed(2)}`, 'Recaudado']}
                  contentStyle={{ backgroundColor: '#ffffff', borderColor: '#cbd5e1', borderRadius: '8px', color: '#0f172a', fontSize: '11px', boxShadow: '0 4px 6px -1px rgba(0,0,0,0.1)' }}
                />
                <Area type="monotone" dataKey="recaudado" stroke="#059669" strokeWidth={2} fillOpacity={1} fill="url(#colorRecaudado)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Chart 2 (5/12): Ticket Status Pie */}
        <div className="lg:col-span-5 sis-card p-5 space-y-3">
          <div className="border-b border-slate-100 pb-2">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-900">
              Distribución de Estados de Boletos
            </h3>
            <p className="text-[11px] text-slate-500">Proporción de inventario ferial</p>
          </div>

          <div className="h-40 w-full flex items-center justify-center">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={statusPieData}
                  cx="50%"
                  cy="50%"
                  innerRadius={40}
                  outerRadius={62}
                  paddingAngle={3}
                  dataKey="value"
                >
                  {statusPieData.map((entry, index) => (
                    <Cell key={`pie-cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip 
                  contentStyle={{ backgroundColor: '#ffffff', borderColor: '#cbd5e1', borderRadius: '8px', color: '#0f172a', fontSize: '11px' }}
                />
              </PieChart>
            </ResponsiveContainer>
          </div>

          <div className="grid grid-cols-2 gap-1.5 text-xs pt-2 border-t border-slate-100 font-medium">
            {statusPieData.map((item, idx) => (
              <div key={idx} className="flex items-center gap-1.5">
                <div className="w-2.5 h-2.5 rounded-full shrink-0" style={{ backgroundColor: item.color }} />
                <span className="text-slate-500 truncate text-[10px]">{item.name}:</span>
                <span className="font-bold text-slate-900 text-xs">{item.value}</span>
              </div>
            ))}
          </div>
        </div>

      </div>

      {/* Tabla del Libro Mayor */}
      <div className="sis-card p-5 space-y-3">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-2 border-b border-slate-100">
          <div>
            <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
              <BarChart3 size={16} className="text-slate-600" />
              <span>Historial Inmutable de Operaciones (Libro Mayor)</span>
            </h3>
            <p className="text-xs text-slate-500">
              Registro secuencial de ventas, emisiones, validaciones en puerta y bajas de seguridad
            </p>
          </div>

          <div className="relative min-w-[220px]">
            <Search size={13} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              placeholder="Buscar por serie, cajero o acción..."
              value={ledgerSearch}
              onChange={e => setLedgerSearch(e.target.value)}
              className="w-full sis-input pl-8 pr-3 py-1.5 text-xs"
            />
          </div>
        </div>

        {/* Tabla Estructurada */}
        <div className="overflow-x-auto rounded-lg border border-slate-200">
          <table className="w-full text-left sis-table">
            <thead>
              <tr>
                <th>Fecha y Hora</th>
                <th>Operación</th>
                <th>Responsable</th>
                <th>Boleto / Serie</th>
                <th>Detalle de la Operación</th>
              </tr>
            </thead>
            <tbody>
              {filteredLedger.slice(0, 12).map((entry) => (
                <tr key={entry.id}>
                  <td className="text-slate-500 font-mono text-[11px] whitespace-nowrap">
                    {formatDateTime(entry.timestamp)}
                  </td>
                  <td>
                    <span className={`px-2 py-0.5 rounded text-[10px] font-bold border ${
                      entry.action === 'TICKET_ACTIVATED' ? 'bg-emerald-50 text-emerald-900 border-emerald-200' :
                      entry.action === 'TICKET_CONSUMED' ? 'bg-blue-50 text-blue-900 border-blue-200' :
                      entry.action === 'INVITATION_ISSUED' ? 'bg-amber-50 text-amber-900 border-amber-200' :
                      entry.action === 'TICKET_REVOKED' ? 'bg-rose-50 text-rose-900 border-rose-200' :
                      'bg-slate-100 text-slate-700 border-slate-200'
                    }`}>
                      {formatActionName(entry.action)}
                    </span>
                  </td>
                  <td className="text-slate-900 font-semibold">{entry.actor}</td>
                  <td className="font-bold text-amber-900 font-mono text-xs">
                    {entry.serialNumber || '—'}
                  </td>
                  <td className="text-slate-600 max-w-sm truncate text-xs">
                    {entry.details}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

    </div>
  );
};
