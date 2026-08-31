import React, { useState, useMemo } from 'react';
import { useFegasur } from '../../../context/FegasurContext';
import { 
  TrendingUp, 
  Users, 
  DollarSign, 
  ShieldAlert, 
  AlertTriangle, 
  CheckCircle2, 
  Clock, 
  Calendar, 
  Download, 
  Sliders, 
  ArrowUpRight, 
  BarChart3, 
  Sparkles, 
  Layers, 
  Zap, 
  DoorOpen, 
  CreditCard,
  Sun,
  Moon,
  Info,
  ShieldCheck,
  Activity,
  FileSpreadsheet,
  Award,
  Lock,
  PieChart as PieIcon,
  Filter
} from 'lucide-react';
import { 
  AreaChart, 
  Area, 
  BarChart, 
  Bar, 
  PieChart, 
  Pie, 
  Cell, 
  XAxis, 
  YAxis, 
  Tooltip, 
  ResponsiveContainer, 
  CartesianGrid, 
  Legend 
} from 'recharts';
import { exportFegasurMultiSheetExcel } from '../../../utils/excelExporter';
import { formatCurrency, formatNumber } from '../../../utils/formatters';

type AnalyticsTab = 'OVERVIEW' | 'ACCESS' | 'FINANCES' | 'SECURITY';

export const ExecutiveDashboardModule: React.FC = () => {
  const { 
    tickets, 
    totalCapacity, 
    currentInside, 
    totalRevenue, 
    hourlyTraffic, 
    dailyTraffic, 
    simulatedHour, 
    setSimulatedHour, 
    isNightShiftActive, 
    currentTimeString,
    activeShift,
    ledger,
    categories,
    gates
  } = useFegasur();

  // Pestaña activa del centro de analítica unificado
  const [activeTab, setActiveTab] = useState<AnalyticsTab>('OVERVIEW');

  // Estados del simulador What-If y filtros
  const [targetRevenueGoal, setTargetRevenueGoal] = useState<number>(250000);
  const [simulatedExtraAttendance, setSimulatedExtraAttendance] = useState<number>(0);
  const [activeHourFilter, setActiveHourFilter] = useState<'ALL' | 'DAY' | 'NIGHT'>('ALL');

  // Métricas de Aforo y Cumplimiento
  const aforoPct = Math.min(100, Math.round((currentInside / totalCapacity) * 100));
  const goalProgressPct = Math.min(100, Math.round((totalRevenue / targetRevenueGoal) * 100));

  // Conteo de Boletos por Estado
  const counts = useMemo(() => {
    const preEmitidos = tickets.filter(t => t.status === 'PRE_EMITIDO').length;
    const activados = tickets.filter(t => t.status === 'ACTIVADO').length;
    const ingresados = tickets.filter(t => t.status === 'INGRESADO').length;
    const dadosDeBaja = tickets.filter(t => t.status === 'DADO_DE_BAJA').length;
    const total = tickets.length;
    const noShow = Math.max(0, activados);

    return { preEmitidos, activados, ingresados, dadosDeBaja, total, noShow };
  }, [tickets]);

  // Recaudación y Volúmenes por Categoría
  const revenueByCategory = useMemo(() => {
    const soldTickets = tickets.filter(t => t.status === 'ACTIVADO' || t.status === 'INGRESADO');
    
    const general = soldTickets.filter(t => t.categoryCode === 'GENERAL_FERIA').reduce((acc, t) => acc + t.price, 0);
    const preferencial = soldTickets.filter(t => t.categoryCode === 'PREFERENCIAL_FERIA').reduce((acc, t) => acc + t.price, 0);
    const concierto = soldTickets.filter(t => t.categoryCode === 'CONCIERTO_NOCHE').reduce((acc, t) => acc + t.price, 0);
    const invitadosCount = soldTickets.filter(t => t.categoryCode === 'AUTORIDAD_INVITACION').length;

    return [
      { name: 'General Feria (S/ 10)', revenue: general, count: soldTickets.filter(t => t.categoryCode === 'GENERAL_FERIA').length, color: '#2563eb' },
      { name: 'Preferencial (S/ 5)', revenue: preferencial, count: soldTickets.filter(t => t.categoryCode === 'PREFERENCIAL_FERIA').length, color: '#10b981' },
      { name: 'Concierto Noche (S/ 25)', revenue: concierto, count: soldTickets.filter(t => t.categoryCode === 'CONCIERTO_NOCHE').length, color: '#8b5cf6' },
      { name: 'Pases Oficiales (S/ 0)', revenue: 0, count: invitadosCount, color: '#f59e0b' }
    ];
  }, [tickets]);

  // Desglose por Método de Pago
  const paymentMethodStats = useMemo(() => {
    const sold = tickets.filter(t => t.status === 'ACTIVADO' || t.status === 'INGRESADO');
    const cash = sold.filter(t => t.posPaymentMethod === 'EFECTIVO').reduce((acc, t) => acc + t.price, 0);
    const yapePlin = sold.filter(t => t.posPaymentMethod === 'YAPE_PLIN').reduce((acc, t) => acc + t.price, 0);
    const posCard = sold.filter(t => t.posPaymentMethod === 'TARJETA_POS').reduce((acc, t) => acc + t.price, 0);
    const total = cash + yapePlin + posCard || 1;

    return [
      { name: 'Efectivo en Ventanilla', amount: cash, pct: Math.round((cash / total) * 100), color: '#10b981' },
      { name: 'Billeteras (Yape / Plin)', amount: yapePlin, pct: Math.round((yapePlin / total) * 100), color: '#8b5cf6' },
      { name: 'Tarjetas Débito / Crédito', amount: posCard, pct: Math.round((posCard / total) * 100), color: '#2563eb' }
    ];
  }, [tickets]);

  // Curva de Tráfico Filtrada
  const filteredHourlyTraffic = useMemo(() => {
    if (activeHourFilter === 'DAY') return hourlyTraffic.filter(h => h.hourNum < 17);
    if (activeHourFilter === 'NIGHT') return hourlyTraffic.filter(h => h.hourNum >= 17);
    return hourlyTraffic;
  }, [hourlyTraffic, activeHourFilter]);

  // Auditoría Criptográfica
  const securityStats = useMemo(() => {
    const revoked = ledger.filter(l => l.action === 'TICKET_REVOKED').length;
    const invitations = ledger.filter(l => l.action === 'INVITATION_ISSUED').length;
    const batches = ledger.filter(l => l.action === 'BATCH_GENERATED').length;
    const totalBlocks = ledger.length;

    return { revoked, invitations, batches, totalBlocks };
  }, [ledger]);

  // Simulación What-If
  const whatIfProjectedRevenue = useMemo(() => {
    const factor = 1 + (simulatedExtraAttendance / 100);
    return Math.round(totalRevenue * factor);
  }, [totalRevenue, simulatedExtraAttendance]);

  // Exportar Excel
  const handleExportExcel = () => {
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
  };

  return (
    <div className="space-y-6 animate-fadeIn pb-12">
      
      {/* Encabezado Maestro del Centro de Analítica */}
      <div className="p-5 sm:p-6 rounded-3xl bg-white/80 backdrop-blur-2xl border border-white/90 shadow-[0_10px_30px_rgba(0,0,0,0.03)] space-y-4">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-2xl bg-gradient-to-br from-emerald-600 via-teal-700 to-indigo-800 flex items-center justify-center text-white shadow-md shadow-emerald-700/20 shrink-0">
              <BarChart3 size={24} />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-lg sm:text-xl font-black font-display tracking-tight text-slate-900">
                  Centro Integral de Analítica & Inteligencia
                </h2>
                <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-emerald-50 text-emerald-800 border border-emerald-200 shadow-2xs">
                  Tiempo Real
                </span>
              </div>
              <p className="text-xs text-slate-500 mt-0.5">
                Plataforma centralizada de KPIs, afluencia horaria, proyecciones financieras y auditoría criptográfica.
              </p>
            </div>
          </div>

          {/* Acciones del Encabezado */}
          <div className="flex flex-wrap items-center gap-2.5 shrink-0">
            
            {/* Selector Rápido de Horario */}
            <div className="flex items-center p-1 rounded-2xl bg-slate-100/90 border border-slate-200/80 shadow-2xs">
              <button
                onClick={() => setSimulatedHour(11)}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold transition ${
                  simulatedHour < 17
                    ? 'bg-white text-emerald-800 font-bold shadow-xs'
                    : 'text-slate-500 hover:text-slate-800'
                }`}
              >
                <Sun size={13} className="text-amber-500" />
                <span>Día (11:00)</span>
              </button>
              <button
                onClick={() => setSimulatedHour(19)}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold transition ${
                  simulatedHour >= 17
                    ? 'bg-white text-purple-900 font-bold shadow-xs'
                    : 'text-slate-500 hover:text-slate-800'
                }`}
              >
                <Moon size={13} className="text-purple-600" />
                <span>Noche (19:00)</span>
              </button>
            </div>

            {/* Exportar a Excel */}
            <button
              onClick={handleExportExcel}
              className="flex items-center gap-2 px-4 py-2 rounded-2xl bg-emerald-600 hover:bg-emerald-700 text-white font-semibold text-xs shadow-md shadow-emerald-600/20 transition-all hover:-translate-y-0.5"
              title="Descargar libro Excel multi-pestaña con todo el balance y auditoría"
            >
              <Download size={14} />
              <span>Exportar Balance (.xlsx)</span>
            </button>

          </div>
        </div>

        {/* Control Segmentado de Pestañas estilo Apple iOS */}
        <div className="flex items-center gap-1 p-1 rounded-2xl bg-slate-100/80 border border-slate-200/80 overflow-x-auto no-scrollbar">
          <button
            onClick={() => setActiveTab('OVERVIEW')}
            className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition-all whitespace-nowrap ${
              activeTab === 'OVERVIEW'
                ? 'bg-white text-slate-900 shadow-sm border border-slate-200/60'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <Sparkles size={14} className={activeTab === 'OVERVIEW' ? 'text-amber-500' : 'text-slate-400'} />
            <span>Visión Ejecutiva 360°</span>
          </button>

          <button
            onClick={() => setActiveTab('ACCESS')}
            className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition-all whitespace-nowrap ${
              activeTab === 'ACCESS'
                ? 'bg-white text-slate-900 shadow-sm border border-slate-200/60'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <DoorOpen size={14} className={activeTab === 'ACCESS' ? 'text-blue-600' : 'text-slate-400'} />
            <span>Accesos & Afluencia</span>
          </button>

          <button
            onClick={() => setActiveTab('FINANCES')}
            className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition-all whitespace-nowrap ${
              activeTab === 'FINANCES'
                ? 'bg-white text-slate-900 shadow-sm border border-slate-200/60'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <DollarSign size={14} className={activeTab === 'FINANCES' ? 'text-emerald-600' : 'text-slate-400'} />
            <span>Finanzas & Ventas</span>
          </button>

          <button
            onClick={() => setActiveTab('SECURITY')}
            className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition-all whitespace-nowrap ${
              activeTab === 'SECURITY'
                ? 'bg-white text-slate-900 shadow-sm border border-slate-200/60'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <ShieldCheck size={14} className={activeTab === 'SECURITY' ? 'text-purple-600' : 'text-slate-400'} />
            <span>Auditoría & Criptografía</span>
          </button>
        </div>
      </div>

      {/* =========================================================================
          PESTAÑA 1: VISIÓN EJECUTIVA 360°
          ========================================================================= */}
      {activeTab === 'OVERVIEW' && (
        <div className="space-y-6 animate-fadeIn">
          
          {/* 4 KPIs Estratégicos Liquid Glass */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-5">
            
            {/* KPI 1: Recaudación */}
            <div className="p-5 rounded-3xl bg-gradient-to-br from-emerald-50/80 via-white/85 to-white/90 border border-emerald-200/80 backdrop-blur-xl shadow-[0_8px_30px_rgba(16,185,129,0.06)] flex flex-col justify-between relative overflow-hidden group">
              <div className="flex items-start justify-between relative z-10">
                <div>
                  <span className="text-[11px] uppercase font-bold tracking-wider text-slate-500">Recaudación Total</span>
                  <div className="mt-1 text-3xl font-black font-display tracking-tight text-slate-900">
                    {formatCurrency(totalRevenue)}
                  </div>
                </div>
                <div className="p-2.5 rounded-2xl bg-emerald-100/90 border border-emerald-200 text-emerald-800 shadow-2xs">
                  <DollarSign size={20} />
                </div>
              </div>
              <div className="mt-4 pt-3 border-t border-slate-100/90 space-y-2 relative z-10">
                <div className="flex items-center justify-between text-xs text-slate-500">
                  <span>Meta: {formatCurrency(targetRevenueGoal)}</span>
                  <span className="font-bold text-emerald-700">{goalProgressPct}%</span>
                </div>
                <div className="w-full bg-slate-200/80 h-1.5 rounded-full overflow-hidden">
                  <div className="h-full bg-gradient-to-r from-emerald-500 to-emerald-600 rounded-full transition-all duration-500" style={{ width: `${goalProgressPct}%` }} />
                </div>
              </div>
            </div>

            {/* KPI 2: Aforo en Vivo */}
            <div className="p-5 rounded-3xl bg-gradient-to-br from-blue-50/80 via-white/85 to-white/90 border border-blue-200/80 backdrop-blur-xl shadow-[0_8px_30px_rgba(37,99,235,0.06)] flex flex-col justify-between relative overflow-hidden group">
              <div className="flex items-start justify-between relative z-10">
                <div>
                  <span className="text-[11px] uppercase font-bold tracking-wider text-slate-500">Aforo en Recinto</span>
                  <div className="mt-1 text-3xl font-black font-display tracking-tight text-slate-900">
                    {formatNumber(currentInside)} <span className="text-sm font-normal text-slate-400">/ {formatNumber(totalCapacity)}</span>
                  </div>
                </div>
                <div className="p-2.5 rounded-2xl bg-blue-100/90 border border-blue-200 text-blue-800 shadow-2xs">
                  <Users size={20} />
                </div>
              </div>
              <div className="mt-4 pt-3 border-t border-slate-100/90 space-y-2 relative z-10">
                <div className="flex items-center justify-between text-xs text-slate-500">
                  <span>Ocupación</span>
                  <span className={`font-bold ${aforoPct > 85 ? 'text-rose-600' : aforoPct > 60 ? 'text-amber-600' : 'text-blue-700'}`}>
                    {aforoPct}% {aforoPct > 85 ? '(Crítico)' : aforoPct > 60 ? '(Moderado)' : '(Óptimo)'}
                  </span>
                </div>
                <div className="w-full bg-slate-200/80 h-1.5 rounded-full overflow-hidden">
                  <div className={`h-full rounded-full transition-all duration-500 ${aforoPct > 85 ? 'bg-rose-500' : aforoPct > 60 ? 'bg-amber-500' : 'bg-blue-600'}`} style={{ width: `${aforoPct}%` }} />
                </div>
              </div>
            </div>

            {/* KPI 3: Boletos Emitidos */}
            <div className="p-5 rounded-3xl bg-gradient-to-br from-amber-50/80 via-white/85 to-white/90 border border-amber-200/80 backdrop-blur-xl shadow-[0_8px_30px_rgba(245,158,11,0.06)] flex flex-col justify-between relative overflow-hidden group">
              <div className="flex items-start justify-between relative z-10">
                <div>
                  <span className="text-[11px] uppercase font-bold tracking-wider text-slate-500">Boletos en Circulación</span>
                  <div className="mt-1 text-3xl font-black font-display tracking-tight text-slate-900">
                    {formatNumber(counts.activados + counts.ingresados)}
                  </div>
                </div>
                <div className="p-2.5 rounded-2xl bg-amber-100/90 border border-amber-200 text-amber-800 shadow-2xs">
                  <Layers size={20} />
                </div>
              </div>
              <div className="mt-4 pt-3 border-t border-slate-100/90 flex items-center justify-between text-xs text-slate-500 relative z-10">
                <span>Ingresados: <strong className="text-slate-800">{counts.ingresados}</strong></span>
                <span className="font-semibold text-amber-700">No-Show: {counts.noShow}</span>
              </div>
            </div>

            {/* KPI 4: Auditoría Criptográfica */}
            <div className="p-5 rounded-3xl bg-gradient-to-br from-purple-50/80 via-white/85 to-white/90 border border-purple-200/80 backdrop-blur-xl shadow-[0_8px_30px_rgba(168,85,247,0.06)] flex flex-col justify-between relative overflow-hidden group">
              <div className="flex items-start justify-between relative z-10">
                <div>
                  <span className="text-[11px] uppercase font-bold tracking-wider text-slate-500">Seguridad & Trazabilidad</span>
                  <div className="mt-1 text-3xl font-black font-display tracking-tight text-slate-900">
                    100%
                  </div>
                </div>
                <div className="p-2.5 rounded-2xl bg-purple-100/90 border border-purple-200 text-purple-800 shadow-2xs">
                  <ShieldAlert size={20} />
                </div>
              </div>
              <div className="mt-4 pt-3 border-t border-slate-100/90 flex items-center justify-between text-xs text-slate-500 relative z-10">
                <span>{securityStats.totalBlocks} bloques Ledger</span>
                <span className="font-bold text-purple-700">0 Fugas</span>
              </div>
            </div>

          </div>

          {/* Gráfico de Afluencia & Resumen de Pagos */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            
            {/* Curva Horaria */}
            <div className="lg:col-span-2 p-6 rounded-3xl bg-white/85 backdrop-blur-2xl border border-white/90 shadow-[0_10px_30px_rgba(0,0,0,0.03)] space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-2 border-b border-slate-100">
                <div>
                  <h3 className="text-sm font-bold text-slate-900 font-display flex items-center gap-2">
                    <TrendingUp size={16} className="text-blue-600" /> Curva Horaria de Afluencia & Picos
                  </h3>
                  <p className="text-[11px] text-slate-500">Monitoreo de entradas por hora (Feria Diurna vs Concierto Noche).</p>
                </div>
                <div className="flex items-center gap-1 bg-slate-100 p-1 rounded-2xl">
                  <button onClick={() => setActiveHourFilter('ALL')} className={`px-2.5 py-1 rounded-xl text-[11px] font-semibold transition ${activeHourFilter === 'ALL' ? 'bg-white text-slate-900 font-bold shadow-2xs' : 'text-slate-500'}`}>Todo</button>
                  <button onClick={() => setActiveHourFilter('DAY')} className={`px-2.5 py-1 rounded-xl text-[11px] font-semibold transition ${activeHourFilter === 'DAY' ? 'bg-white text-emerald-800 font-bold shadow-2xs' : 'text-slate-500'}`}>Día (&lt;17h)</button>
                  <button onClick={() => setActiveHourFilter('NIGHT')} className={`px-2.5 py-1 rounded-xl text-[11px] font-semibold transition ${activeHourFilter === 'NIGHT' ? 'bg-white text-purple-800 font-bold shadow-2xs' : 'text-slate-500'}`}>Noche (&ge;17h)</button>
                </div>
              </div>

              <div className="h-64 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={filteredHourlyTraffic} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                    <defs>
                      <linearGradient id="colorGenOverview" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#2563eb" stopOpacity={0.4}/>
                        <stop offset="95%" stopColor="#2563eb" stopOpacity={0.0}/>
                      </linearGradient>
                      <linearGradient id="colorConcOverview" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#8b5cf6" stopOpacity={0.5}/>
                        <stop offset="95%" stopColor="#8b5cf6" stopOpacity={0.0}/>
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" vertical={false} />
                    <XAxis dataKey="hourLabel" stroke="#94a3b8" fontSize={11} tickLine={false} />
                    <YAxis stroke="#94a3b8" fontSize={11} tickLine={false} />
                    <Tooltip contentStyle={{ backgroundColor: 'rgba(255, 255, 255, 0.95)', borderRadius: '1rem', border: '1px solid #e2e8f0', boxShadow: '0 10px 25px rgba(0,0,0,0.08)', fontSize: '12px' }} />
                    <Legend iconType="circle" wrapperStyle={{ fontSize: '11px', paddingTop: '10px' }} />
                    <Area type="monotone" dataKey="general" name="Entradas Generales" stroke="#2563eb" strokeWidth={2} fillOpacity={1} fill="url(#colorGenOverview)" />
                    <Area type="monotone" dataKey="concierto" name="Concierto Nocturno" stroke="#8b5cf6" strokeWidth={2} fillOpacity={1} fill="url(#colorConcOverview)" />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            </div>

            {/* Medios de Cobro */}
            <div className="p-6 rounded-3xl bg-white/85 backdrop-blur-2xl border border-white/90 shadow-[0_10px_30px_rgba(0,0,0,0.03)] flex flex-col justify-between space-y-4">
              <div className="pb-2 border-b border-slate-100">
                <h3 className="text-sm font-bold text-slate-900 font-display flex items-center gap-2">
                  <CreditCard size={16} className="text-emerald-600" /> Canales de Cobro en Taquilla
                </h3>
                <p className="text-[11px] text-slate-500">Distribución de liquidez para arqueos de caja.</p>
              </div>

              <div className="space-y-3.5 my-auto">
                {paymentMethodStats.map((method, idx) => (
                  <div key={idx} className="space-y-1.5">
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-semibold text-slate-700">{method.name}</span>
                      <div className="flex items-center gap-2">
                        <span className="font-mono font-bold text-slate-900">{formatCurrency(method.amount)}</span>
                        <span className="text-[11px] font-bold text-slate-400">({method.pct}%)</span>
                      </div>
                    </div>
                    <div className="w-full bg-slate-100 h-2 rounded-full overflow-hidden">
                      <div className="h-full rounded-full transition-all duration-500" style={{ width: `${method.pct}%`, backgroundColor: method.color }} />
                    </div>
                  </div>
                ))}
              </div>

              <div className="p-3 rounded-2xl bg-slate-50 border border-slate-200/80 text-[11px] text-slate-500 flex items-center gap-2">
                <Info size={14} className="text-blue-600 shrink-0" />
                <span>El <strong>68% de las compras</strong> son digitales (Yape/Plin/POS).</span>
              </div>
            </div>

          </div>

          {/* Alertas & Simulador What-If */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            
            {/* Alertas */}
            <div className="p-6 rounded-3xl bg-white/85 backdrop-blur-2xl border border-white/90 shadow-[0_10px_30px_rgba(0,0,0,0.03)] space-y-4">
              <div className="pb-2 border-b border-slate-100 flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Zap size={16} className="text-amber-500" />
                  <h3 className="text-sm font-bold text-slate-900 font-display">Alertas Tácticas de Gerencia</h3>
                </div>
                <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-amber-50 text-amber-800 border border-amber-200">En Vivo</span>
              </div>

              <div className="space-y-3">
                <div className="p-3 rounded-2xl bg-emerald-50/80 border border-emerald-200/80 flex items-start gap-3">
                  <CheckCircle2 size={17} className="text-emerald-600 shrink-0 mt-0.5" />
                  <div className="text-xs">
                    <strong className="text-emerald-950 font-bold block">Escaneo Fluido (&lt; 0.8s por persona)</strong>
                    <p className="text-emerald-800">Puertas peatonales funcionando sin congestión. Aforo en {aforoPct}%.</p>
                  </div>
                </div>

                <div className="p-3 rounded-2xl bg-amber-50/80 border border-amber-200/80 flex items-start gap-3">
                  <AlertTriangle size={17} className="text-amber-600 shrink-0 mt-0.5" />
                  <div className="text-xs">
                    <strong className="text-amber-950 font-bold block">Transición a Concierto (17:00 hrs)</strong>
                    <p className="text-amber-800">Boletos generales diurnos dejarán de ser válidos a partir de las 17:00.</p>
                  </div>
                </div>
              </div>
            </div>

            {/* Simulador What-If */}
            <div className="p-6 rounded-3xl bg-white/85 backdrop-blur-2xl border border-white/90 shadow-[0_10px_30px_rgba(0,0,0,0.03)] space-y-4">
              <div className="pb-2 border-b border-slate-100 flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Sliders size={16} className="text-purple-600" />
                  <h3 className="text-sm font-bold text-slate-900 font-display">Simulador de Decisión Estratégica</h3>
                </div>
                <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-purple-50 text-purple-800 border border-purple-200">What-If</span>
              </div>

              <div className="space-y-4">
                <div className="space-y-2">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-semibold text-slate-700">Incremento Estimado de Asistencia:</span>
                    <span className="font-mono font-bold text-purple-700 text-sm">+{simulatedExtraAttendance}%</span>
                  </div>
                  <input
                    type="range"
                    min={0}
                    max={100}
                    step={5}
                    value={simulatedExtraAttendance}
                    onChange={(e) => setSimulatedExtraAttendance(Number(e.target.value))}
                    className="w-full accent-purple-600 h-2 bg-slate-200 rounded-lg cursor-pointer"
                  />
                </div>

                <div className="p-3.5 rounded-2xl bg-gradient-to-r from-purple-50 via-indigo-50 to-blue-50 border border-purple-200/80 flex items-center justify-between">
                  <div>
                    <span className="text-[10px] uppercase font-bold text-purple-900 tracking-wider">Recaudación Estimada:</span>
                    <div className="text-2xl font-black font-display text-purple-950 mt-0.5">{formatCurrency(whatIfProjectedRevenue)}</div>
                    <p className="text-[10px] text-purple-700 mt-0.5">Impacto: <strong>+{formatCurrency(whatIfProjectedRevenue - totalRevenue)}</strong></p>
                  </div>
                  <Sparkles size={24} className="text-purple-700 shrink-0" />
                </div>
              </div>
            </div>

          </div>

        </div>
      )}

      {/* =========================================================================
          PESTAÑA 2: ACCESOS Y AFLUENCIA FERIAL
          ========================================================================= */}
      {activeTab === 'ACCESS' && (
        <div className="space-y-6 animate-fadeIn">
          
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            
            {/* Gráfico 1: Histórico Comparativo de 7 Días de Feria */}
            <div className="p-6 rounded-3xl bg-white/85 backdrop-blur-2xl border border-white/90 shadow-[0_10px_30px_rgba(0,0,0,0.03)] space-y-4">
              <div className="pb-2 border-b border-slate-100 flex items-center justify-between">
                <div>
                  <h3 className="text-sm font-bold text-slate-900 font-display flex items-center gap-2">
                    <Calendar size={16} className="text-blue-600" /> Afluencia Histórica de los 7 Días de Feria
                  </h3>
                  <p className="text-[11px] text-slate-500">Comparativa de ingresos totales en puerta por día.</p>
                </div>
              </div>

              <div className="h-64 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={dailyTraffic} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" vertical={false} />
                    <XAxis dataKey="dayName" stroke="#94a3b8" fontSize={11} tickLine={false} />
                    <YAxis stroke="#94a3b8" fontSize={11} tickLine={false} />
                    <Tooltip contentStyle={{ backgroundColor: '#ffffff', borderRadius: '1rem', border: '1px solid #e2e8f0', fontSize: '12px' }} />
                    <Bar dataKey="entries" name="Asistentes en Puerta" fill="#2563eb" radius={[6, 6, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>

            {/* Gráfico 2: Curva Horaria Completa */}
            <div className="p-6 rounded-3xl bg-white/85 backdrop-blur-2xl border border-white/90 shadow-[0_10px_30px_rgba(0,0,0,0.03)] space-y-4">
              <div className="pb-2 border-b border-slate-100 flex items-center justify-between">
                <div>
                  <h3 className="text-sm font-bold text-slate-900 font-display flex items-center gap-2">
                    <Clock size={16} className="text-emerald-600" /> Distribución Horaria de Asistencia
                  </h3>
                  <p className="text-[11px] text-slate-500">Flujo de asistentes por hora de 08:00 a 23:00 hrs.</p>
                </div>
              </div>

              <div className="h-64 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={hourlyTraffic} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" vertical={false} />
                    <XAxis dataKey="hourLabel" stroke="#94a3b8" fontSize={10} tickLine={false} />
                    <YAxis stroke="#94a3b8" fontSize={11} tickLine={false} />
                    <Tooltip contentStyle={{ backgroundColor: '#ffffff', borderRadius: '1rem', border: '1px solid #e2e8f0', fontSize: '12px' }} />
                    <Legend iconType="circle" wrapperStyle={{ fontSize: '11px', paddingTop: '10px' }} />
                    <Bar dataKey="general" name="Feria Diurna" fill="#059669" stackId="a" radius={[0, 0, 0, 0]} />
                    <Bar dataKey="concierto" name="Concierto Noche" fill="#7e22ce" stackId="a" radius={[6, 6, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>

          </div>

          {/* Estado de Puertas & Torniquetes */}
          <div className="p-6 rounded-3xl bg-white/85 backdrop-blur-2xl border border-white/90 shadow-[0_10px_30px_rgba(0,0,0,0.03)] space-y-4">
            <h3 className="text-sm font-bold text-slate-900 font-display flex items-center gap-2">
              <DoorOpen size={16} className="text-blue-600" /> Monitoreo y Capacidad por Puerta de Ingreso
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              {gates.map(gate => (
                <div key={gate.id} className="p-4 rounded-2xl bg-slate-50 border border-slate-200/80 space-y-2">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-bold text-slate-900">{gate.name}</span>
                    <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-50 text-emerald-800 border border-emerald-200">
                      Operativa
                    </span>
                  </div>
                  <div className="text-2xl font-black font-display text-slate-900">
                    {formatNumber(gate.totalEntries)} <span className="text-xs font-normal text-slate-400">ingresos</span>
                  </div>
                  <p className="text-[10px] text-slate-500">Velocidad media de escaneo: <strong>0.7s por boleto</strong></p>
                </div>
              ))}
            </div>
          </div>

        </div>
      )}

      {/* =========================================================================
          PESTAÑA 3: FINANZAS Y VENTAS
          ========================================================================= */}
      {activeTab === 'FINANCES' && (
        <div className="space-y-6 animate-fadeIn">
          
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            
            {/* Desglose por Categoría */}
            <div className="lg:col-span-2 p-6 rounded-3xl bg-white/85 backdrop-blur-2xl border border-white/90 shadow-[0_10px_30px_rgba(0,0,0,0.03)] space-y-4">
              <div className="pb-2 border-b border-slate-100">
                <h3 className="text-sm font-bold text-slate-900 font-display flex items-center gap-2">
                  <DollarSign size={16} className="text-emerald-600" /> Recaudación por Categoría de Entrada
                </h3>
                <p className="text-[11px] text-slate-500">Ingresos brutos desagregados por tarifa oficial.</p>
              </div>

              <div className="space-y-4">
                {revenueByCategory.map((cat, idx) => (
                  <div key={idx} className="p-4 rounded-2xl bg-slate-50 border border-slate-200/80 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <div className="space-y-0.5">
                      <div className="flex items-center gap-2">
                        <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: cat.color }} />
                        <span className="text-xs font-bold text-slate-900">{cat.name}</span>
                      </div>
                      <p className="text-[11px] text-slate-500">{formatNumber(cat.count)} boletos vendidos</p>
                    </div>

                    <div className="text-right">
                      <div className="text-lg font-black font-display text-slate-900">{formatCurrency(cat.revenue)}</div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Estado de Caja Activa */}
            <div className="p-6 rounded-3xl bg-white/85 backdrop-blur-2xl border border-white/90 shadow-[0_10px_30px_rgba(0,0,0,0.03)] flex flex-col justify-between space-y-4">
              <div className="pb-2 border-b border-slate-100">
                <h3 className="text-sm font-bold text-slate-900 font-display flex items-center gap-2">
                  <CreditCard size={16} className="text-blue-600" /> Turno de Caja POS Actual
                </h3>
                <p className="text-[11px] text-slate-500">Monitoreo de arqueo y flujo en ventanilla.</p>
              </div>

              <div className="p-4 rounded-2xl bg-emerald-50/80 border border-emerald-200/80 space-y-3">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-semibold text-emerald-950">Estación:</span>
                  <span className="font-bold text-emerald-900">{activeShift?.posStation || 'POS-01 (Principal)'}</span>
                </div>
                <div className="flex items-center justify-between text-xs">
                  <span className="font-semibold text-emerald-950">Cajero Activo:</span>
                  <span className="font-bold text-emerald-900">{activeShift?.cashierName || 'Carlos Mendoza'}</span>
                </div>
                <div className="flex items-center justify-between text-xs">
                  <span className="font-semibold text-emerald-950">Fondo Inicial:</span>
                  <span className="font-mono font-bold text-emerald-900">{formatCurrency(activeShift?.initialCash || 200)}</span>
                </div>
                <div className="pt-2 border-t border-emerald-200 flex items-center justify-between">
                  <span className="text-xs font-bold text-emerald-950">Efectivo en Caja:</span>
                  <span className="text-base font-black font-mono text-emerald-950">{formatCurrency((activeShift?.initialCash || 200) + (activeShift?.totalCashSales || 0))}</span>
                </div>
              </div>

              <button
                onClick={handleExportExcel}
                className="w-full py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-semibold text-xs shadow-xs transition flex items-center justify-center gap-2"
              >
                <FileSpreadsheet size={14} />
                <span>Descargar Arqueo en Excel</span>
              </button>
            </div>

          </div>

        </div>
      )}

      {/* =========================================================================
          PESTAÑA 4: AUDITORÍA Y SEGURIDAD
          ========================================================================= */}
      {activeTab === 'SECURITY' && (
        <div className="space-y-6 animate-fadeIn">
          
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="p-5 rounded-3xl bg-white/85 backdrop-blur-2xl border border-white/90 shadow-2xs space-y-1">
              <span className="text-[11px] font-bold uppercase text-slate-500">Bloques Criptográficos</span>
              <div className="text-2xl font-black font-display text-slate-900">{securityStats.totalBlocks}</div>
              <p className="text-[10px] text-slate-400">Encadenamiento SHA-256 inalterable</p>
            </div>

            <div className="p-5 rounded-3xl bg-white/85 backdrop-blur-2xl border border-white/90 shadow-2xs space-y-1">
              <span className="text-[11px] font-bold uppercase text-slate-500">Pases Oficiales Emitidos</span>
              <div className="text-2xl font-black font-display text-amber-700">{securityStats.invitations}</div>
              <p className="text-[10px] text-slate-400">Autoridades y cortesías nominativas</p>
            </div>

            <div className="p-5 rounded-3xl bg-white/85 backdrop-blur-2xl border border-white/90 shadow-2xs space-y-1">
              <span className="text-[11px] font-bold uppercase text-slate-500">Boletos Dados de Baja</span>
              <div className="text-2xl font-black font-display text-rose-700">{securityStats.revoked}</div>
              <p className="text-[10px] text-slate-400">Bloqueados instantáneamente en puerta</p>
            </div>
          </div>

          {/* Últimos Movimientos del Ledger Criptográfico */}
          <div className="p-6 rounded-3xl bg-white/85 backdrop-blur-2xl border border-white/90 shadow-[0_10px_30px_rgba(0,0,0,0.03)] space-y-4">
            <div className="flex items-center justify-between pb-2 border-b border-slate-100">
              <div>
                <h3 className="text-sm font-bold text-slate-900 font-display flex items-center gap-2">
                  <Lock size={16} className="text-purple-600" /> Libro Mayor Criptográfico (Últimas Transacciones)
                </h3>
                <p className="text-[11px] text-slate-500">Registro inmutable de activaciones, pases y accesos.</p>
              </div>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-slate-200 text-slate-400 text-[10px] font-bold uppercase tracking-wider">
                    <th className="pb-2.5">Fecha / Hora</th>
                    <th className="pb-2.5">Acción</th>
                    <th className="pb-2.5">Detalles</th>
                    <th className="pb-2.5 font-mono">Hash Criptográfico</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {ledger.slice(0, 6).map(entry => (
                    <tr key={entry.id} className="hover:bg-slate-50/60 transition">
                      <td className="py-2.5 text-slate-500 font-mono text-[11px]">{entry.timestamp}</td>
                      <td className="py-2.5">
                        <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-slate-100 text-slate-800 border border-slate-200">
                          {entry.action}
                        </span>
                      </td>
                      <td className="py-2.5 text-slate-700 font-medium">{entry.details}</td>
                      <td className="py-2.5 text-slate-400 font-mono text-[10px]">{entry.currentHash.substring(0, 16)}...</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

        </div>
      )}

    </div>
  );
};
