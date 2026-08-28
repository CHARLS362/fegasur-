import React, { useState } from 'react';
import { useFegasur } from '../../../context/FegasurContext';
import { formatCurrency, formatDateTime } from '../../../utils/formatters';
import { exportFegasurMultiSheetExcel } from '../../../utils/excelExporter';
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
  Cell,
  AreaChart,
  Area
} from 'recharts';
import { 
  Banknote, 
  TrendingUp, 
  Users, 
  BarChart3, 
  Download, 
  Search, 
  FileSpreadsheet, 
  Layers,
  Sparkles,
  ArrowUpRight,
  Activity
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

  // Hourly Sales Trend Data for Area Chart
  const hourlyTrendData = [
    { hora: '08:00 AM', recaudado: 350, personas: 15 },
    { hora: '09:00 AM', recaudado: 980, personas: 45 },
    { hora: '10:00 AM', recaudado: 1850, personas: 95 },
    { hora: '11:00 AM', recaudado: 3400, personas: 160 },
    { hora: '12:00 PM', recaudado: 5200, personas: 240 },
    { hora: '01:00 PM', recaudado: 7100, personas: 310 },
    { hora: '02:00 PM', recaudado: totalRevenue, personas: currentInside }
  ];

  // Category Revenue & Sold Count for Bar Chart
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

  // Ticket Status Breakdown for Pie Chart
  const statusPieData = [
    { name: 'Vendidos (Por Ingresar)', value: ticketsByStatus.activados, color: '#059669' },
    { name: 'Dentro del Recinto', value: ticketsByStatus.ingresados, color: '#0284c7' },
    { name: 'En Talonarios (Stock)', value: ticketsByStatus.preEmitidos, color: '#94a3b8' },
    { name: 'Anulados / Bloqueados', value: ticketsByStatus.dadosDeBaja, color: '#e11d48' }
  ];

  // Gate Traffic Breakdown
  const gateTrafficData = gates.map(g => ({
    name: g.id === 'GATE_01' ? 'Pta 01 (Principal)' : g.id === 'GATE_02' ? 'Pta 02 (Ganadera)' : 'Pta 03 (Vehicular)',
    ingresos: g.totalEntries
  }));

  // Filtered Ledger Entries
  const filteredLedger = ledger.filter(entry => 
    entry.id.toLowerCase().includes(ledgerSearch.toLowerCase()) ||
    entry.actor.toLowerCase().includes(ledgerSearch.toLowerCase()) ||
    entry.details.toLowerCase().includes(ledgerSearch.toLowerCase()) ||
    (entry.serialNumber && entry.serialNumber.toLowerCase().includes(ledgerSearch.toLowerCase()))
  );

  const formatActionName = (action: string) => {
    switch (action) {
      case 'TICKET_ACTIVATED': return 'Venta en Efectivo';
      case 'TICKET_CONSUMED': return 'Ingreso en Puerta';
      case 'BATCH_GENERATED': return 'Emisión de Talonario';
      case 'TICKET_REVOKED': return 'Anulación de Entrada';
      case 'SHIFT_OPENED': return 'Apertura de Turno';
      case 'SHIFT_CLOSED': return 'Cierre de Caja';
      default: return action;
    }
  };

  // Trigger Multi-Sheet Excel Download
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
    <div className="space-y-5 animate-fadeIn text-slate-900">
      
      {/* Top Banner & Multi-Sheet Excel Export Action */}
      <div className="px-5 py-3.5 rounded-2xl bg-white border border-stone-200 shadow-2xs flex flex-col md:flex-row md:items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="p-2 rounded-xl bg-emerald-50 text-emerald-800 border border-emerald-200">
            <Activity size={18} />
          </div>
          <div>
            <h1 className="text-base sm:text-lg font-black font-display text-slate-900 tracking-tight leading-none">
              Dashboard de Analítica Ferial Avanzada en Tiempo Real
            </h1>
            <p className="text-xs text-slate-500 mt-0.5">
              Supervisión de recaudación en efectivo, ritmo de ventas por hora, aforo por sectores y descargas ejecutivas.
            </p>
          </div>
        </div>

        {/* Big Multi-Page Excel Export Button */}
        <div className="flex items-center gap-2">
          <button
            onClick={handleExportMultiSheetExcel}
            disabled={isExporting}
            className="px-4 py-2 rounded-xl bg-gradient-to-r from-emerald-800 to-emerald-700 hover:from-emerald-700 hover:to-emerald-600 text-white text-xs font-bold flex items-center gap-2 shadow-xs transition transform hover:-translate-y-0.5"
            title="Descargar libro de Excel con 5 hojas detalladas"
          >
            <FileSpreadsheet size={16} className="text-amber-300" />
            <span>{isExporting ? 'Generando Excel...' : 'Descargar Excel Multipágina (.xlsx)'}</span>
            <ArrowUpRight size={14} className="text-emerald-200" />
          </button>
        </div>
      </div>

      {/* KPI Stats Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
        <StatCard
          title="Recaudación Total en Efectivo"
          value={formatCurrency(totalRevenue)}
          subtitle="Cobrado en Soles en ventanillas"
          icon={<Banknote size={20} className="text-emerald-700" />}
          variant="emerald"
        />
        <StatCard
          title="Total Boletos Vendidos"
          value={`${ticketsByStatus.activados + ticketsByStatus.ingresados} boletos`}
          subtitle={`${ticketsByStatus.activados} pendientes de ingreso`}
          icon={<TrendingUp size={20} className="text-amber-700" />}
          variant="gold"
        />
        <StatCard
          title="Asistentes en el Recinto"
          value={`${currentInside} personas`}
          subtitle={`${Math.round((currentInside / totalCapacity) * 100)}% de capacidad máxima`}
          icon={<Users size={20} className="text-blue-700" />}
          variant="purple"
        />
        <StatCard
          title="Stock en Imprenta (Talonarios)"
          value={`${ticketsByStatus.preEmitidos} disponibles`}
          subtitle="Sin valor activo hasta cobro"
          icon={<Layers size={20} className="text-slate-500" />}
          variant="default"
        />
      </div>

      {/* ========================================================================= */}
      {/* ANALYTICS CHARTS GRID (4 ADVANCED PANELS) */}
      {/* ========================================================================= */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        
        {/* Chart 1 (7/12): Hourly Revenue & Influx Curve */}
        <div className="lg:col-span-7 p-4 rounded-2xl bg-white border border-stone-200 shadow-2xs space-y-3">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-900">
                Evolución de Recaudación en Efectivo (Por Hora)
              </h3>
              <p className="text-[10px] text-slate-500">Curva de ingresos en Soles (PEN) durante la jornada</p>
            </div>
            <span className="text-xs font-bold text-emerald-900 bg-emerald-50 px-2.5 py-0.5 rounded border border-emerald-200">
              TOTAL: {formatCurrency(totalRevenue)}
            </span>
          </div>

          <div className="h-56 w-full pt-2">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={hourlyTrendData} margin={{ top: 10, right: 10, left: 10, bottom: 5 }}>
                <defs>
                  <linearGradient id="colorRecaudado" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#059669" stopOpacity={0.4}/>
                    <stop offset="95%" stopColor="#059669" stopOpacity={0.0}/>
                  </linearGradient>
                </defs>
                <XAxis dataKey="hora" stroke="#64748b" fontSize={10} tickLine={false} />
                <YAxis stroke="#64748b" fontSize={10} tickLine={false} tickFormatter={v => `S/. ${v}`} />
                <Tooltip 
                  formatter={(value: number) => [`S/. ${value.toFixed(2)}`, 'Recaudado']}
                  contentStyle={{ backgroundColor: '#ffffff', borderColor: '#e2e8f0', borderRadius: '12px', color: '#0f172a', fontSize: '11px', boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)' }}
                />
                <Area type="monotone" dataKey="recaudado" stroke="#047857" strokeWidth={2.5} fillOpacity={1} fill="url(#colorRecaudado)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Chart 2 (5/12): Ticket Status Distribution Donut */}
        <div className="lg:col-span-5 p-4 rounded-2xl bg-white border border-stone-200 shadow-2xs space-y-3">
          <div>
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-900">
              Distribución de Estados de Boletos
            </h3>
            <p className="text-[10px] text-slate-500">Proporción de inventario ferial</p>
          </div>

          <div className="h-44 w-full flex items-center justify-center">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={statusPieData}
                  cx="50%"
                  cy="50%"
                  innerRadius={45}
                  outerRadius={68}
                  paddingAngle={4}
                  dataKey="value"
                >
                  {statusPieData.map((entry, index) => (
                    <Cell key={`pie-cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip 
                  contentStyle={{ backgroundColor: '#ffffff', borderColor: '#e2e8f0', borderRadius: '12px', color: '#0f172a', fontSize: '11px' }}
                />
              </PieChart>
            </ResponsiveContainer>
          </div>

          <div className="grid grid-cols-2 gap-1.5 text-[11px] pt-1.5 border-t border-stone-100 font-medium">
            {statusPieData.map((item, idx) => (
              <div key={idx} className="flex items-center gap-1.5">
                <div className="w-2.5 h-2.5 rounded-full shrink-0" style={{ backgroundColor: item.color }} />
                <span className="text-slate-600 truncate text-[10px]">{item.name}:</span>
                <span className="font-bold text-slate-900 text-[11px]">{item.value}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Chart 3 (6/12): Revenue by Ticket Category */}
        <div className="lg:col-span-6 p-4 rounded-2xl bg-white border border-stone-200 shadow-2xs space-y-3">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-900">
                Recaudación por Categoría Ferial
              </h3>
              <p className="text-[10px] text-slate-500">Ingresos generados por cada tipo de entrada</p>
            </div>
          </div>

          <div className="h-52 w-full pt-1">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={categoryAnalytics} margin={{ top: 5, right: 10, left: 10, bottom: 15 }}>
                <XAxis dataKey="name" stroke="#64748b" fontSize={10} tickLine={false} />
                <YAxis stroke="#64748b" fontSize={10} tickLine={false} tickFormatter={v => `S/. ${v}`} />
                <Tooltip 
                  formatter={(value: number) => [`S/. ${value.toFixed(2)}`, 'Recaudado']}
                  contentStyle={{ backgroundColor: '#ffffff', borderColor: '#e2e8f0', borderRadius: '12px', color: '#0f172a', fontSize: '11px' }}
                />
                <Bar dataKey="recaudado" radius={[6, 6, 0, 0]}>
                  {categoryAnalytics.map((entry, index) => (
                    <Cell key={`bar-${index}`} fill={entry.color} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Chart 4 (6/12): Gate Entry Traffic */}
        <div className="lg:col-span-6 p-4 rounded-2xl bg-white border border-stone-200 shadow-2xs space-y-3">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-900">
                Flujo de Asistentes por Puertas de Ingreso
              </h3>
              <p className="text-[10px] text-slate-500">Validaciones en molinetes de acceso</p>
            </div>
            <span className="text-[11px] font-bold text-slate-700 bg-stone-100 px-2 py-0.5 rounded">
              {currentInside} entradas validadas
            </span>
          </div>

          <div className="h-52 w-full pt-1">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={gateTrafficData} layout="vertical" margin={{ top: 5, right: 20, left: 30, bottom: 5 }}>
                <XAxis type="number" stroke="#64748b" fontSize={10} tickLine={false} />
                <YAxis dataKey="name" type="category" stroke="#64748b" fontSize={10} tickLine={false} width={100} />
                <Tooltip 
                  formatter={(value: number) => [`${value} asistentes`, 'Ingresos']}
                  contentStyle={{ backgroundColor: '#ffffff', borderColor: '#e2e8f0', borderRadius: '12px', color: '#0f172a', fontSize: '11px' }}
                />
                <Bar dataKey="ingresos" fill="#0284c7" radius={[0, 6, 6, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

      </div>

      {/* ========================================================================= */}
      {/* TRANSACTIONS AUDIT LEDGER */}
      {/* ========================================================================= */}
      <div className="p-4 rounded-2xl bg-white border border-stone-200 shadow-2xs space-y-3">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h3 className="text-sm font-bold font-display text-slate-900">
              Historial de Transacciones y Movimientos de Caja
            </h3>
            <p className="text-[11px] text-slate-500">
              Registro inmutable de cada cobro en efectivo, apertura y cuadre de ventanilla
            </p>
          </div>

          <div className="flex items-center gap-2">
            <div className="relative">
              <Search size={13} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                placeholder="Buscar por serie, cajero o acción..."
                value={ledgerSearch}
                onChange={e => setLedgerSearch(e.target.value)}
                className="pl-8 pr-3 py-1 rounded-xl bg-stone-50 border border-stone-300 text-xs text-slate-900 placeholder-slate-400 focus:outline-none focus:border-emerald-600 w-60"
              />
            </div>
          </div>
        </div>

        {/* Ledger Table */}
        <div className="overflow-x-auto rounded-xl border border-stone-200">
          <table className="w-full text-left text-xs text-slate-800">
            <thead className="bg-stone-100 text-[10px] font-bold uppercase text-slate-600 border-b border-stone-200">
              <tr>
                <th className="p-2.5">Fecha y Hora</th>
                <th className="p-2.5">Operación</th>
                <th className="p-2.5">Responsable</th>
                <th className="p-2.5">Boleto</th>
                <th className="p-2.5">Detalle de la Operación</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-stone-100">
              {filteredLedger.slice(0, 12).map((entry) => (
                <tr key={entry.id} className="hover:bg-stone-50 transition">
                  <td className="p-2.5 text-slate-600 font-medium whitespace-nowrap text-[11px]">{formatDateTime(entry.timestamp)}</td>
                  <td className="p-2.5">
                    <span className={`px-2 py-0.5 rounded-md text-[10px] font-bold ${
                      entry.action === 'TICKET_ACTIVATED' ? 'bg-emerald-50 text-emerald-950 border border-emerald-300' :
                      entry.action === 'TICKET_CONSUMED' ? 'bg-blue-50 text-blue-950 border border-blue-300' :
                      entry.action === 'TICKET_REVOKED' ? 'bg-rose-50 text-rose-950 border border-rose-300' :
                      entry.action === 'BATCH_GENERATED' ? 'bg-amber-50 text-amber-950 border border-amber-300' :
                      'bg-stone-100 text-slate-700'
                    }`}>
                      {formatActionName(entry.action)}
                    </span>
                  </td>
                  <td className="p-2.5 text-slate-800 font-semibold">{entry.actor}</td>
                  <td className="p-2.5 font-bold text-amber-900 font-mono text-[11px]">{entry.serialNumber || '—'}</td>
                  <td className="p-2.5 text-slate-700 max-w-sm truncate font-medium text-[11px]">{entry.details}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

    </div>
  );
};
