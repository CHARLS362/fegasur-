import * as XLSX from 'xlsx';
import { Ticket, CashierShift, Gate, LedgerEntry, TicketCategory } from '../types';

interface ExportDataParams {
  tickets: Ticket[];
  categories: TicketCategory[];
  activeShift: CashierShift;
  gates: Gate[];
  ledger: LedgerEntry[];
  totalRevenue: number;
  currentInside: number;
  totalCapacity: number;
}

export const exportFegasurMultiSheetExcel = ({
  tickets,
  categories,
  activeShift,
  gates,
  ledger,
  totalRevenue,
  currentInside,
  totalCapacity
}: ExportDataParams) => {
  const wb = XLSX.utils.book_new();
  const nowStr = new Date().toLocaleString('es-PE');

  // ==========================================
  // HOJA 1: RESUMEN EJECUTIVO
  // ==========================================
  const summaryData = [
    ['SISTEMA DE GESTIÓN Y TICKETERÍA OFICIAL — FEGASUR 2026'],
    ['LVII FERIA NACIONAL GANADERA, ARTESANAL Y AGROINDUSTRIAL DEL SUR DEL PERÚ'],
    ['CAMPO FERIAL DE JULIACA — PUNO'],
    ['Fecha de Generación del Reporte:', nowStr],
    [],
    ['INDICADOR CLAVE (KPI)', 'VALOR', 'UNIDAD / MONEDA'],
    ['Total Recaudado en Efectivo', totalRevenue, 'PEN (Soles)'],
    ['Total Entradas Vendidas (Activadas)', tickets.filter(t => t.status === 'ACTIVADO' || t.status === 'INGRESADO').length, 'Boletos'],
    ['Asistentes Dentro del Recinto (Aforo Actual)', currentInside, 'Personas'],
    ['Capacidad Máxima Autorizada', totalCapacity, 'Personas'],
    ['Porcentaje de Ocupación', `${((currentInside / totalCapacity) * 100).toFixed(1)}%`, 'Aforo'],
    ['Boletos Físicos en Imprenta / Stock (Sin Vender)', tickets.filter(t => t.status === 'PRE_EMITIDO').length, 'Boletos'],
    ['Boletos Anulados / Bloqueados por Pérdida', tickets.filter(t => t.status === 'DADO_DE_BAJA').length, 'Boletos'],
    [],
    ['Cajero en Turno Actual:', activeShift.cashierName],
    ['Ventanilla / Estación:', activeShift.posStation],
    ['Fondo Inicial de Caja:', activeShift.initialCash, 'PEN (Soles)'],
    ['Total Cobrado en Efectivo por Cajero:', activeShift.totalCashSales, 'PEN (Soles)']
  ];

  const wsSummary = XLSX.utils.aoa_to_sheet(summaryData);
  XLSX.utils.book_append_sheet(wb, wsSummary, 'Resumen Ejecutivo');

  // ==========================================
  // HOJA 2: VENTAS POR CATEGORÍA DE ENTRADA
  // ==========================================
  const categoriesData = [
    ['CÓDIGO', 'CATEGORÍA / PLAN', 'SECTOR DE ACCESO', 'PRECIO UNITARIO (PEN)', 'STOCK EN IMPRENTA', 'VENDIDOS', 'INGRESADOS', 'TOTAL RECAUDADO (PEN)']
  ];

  categories.forEach(cat => {
    const catTickets = tickets.filter(t => t.categoryCode === cat.id);
    const preEmitidos = catTickets.filter(t => t.status === 'PRE_EMITIDO').length;
    const activados = catTickets.filter(t => t.status === 'ACTIVADO').length;
    const ingresados = catTickets.filter(t => t.status === 'INGRESADO').length;
    const totalSold = activados + ingresados;
    const recaudado = totalSold * cat.price;

    categoriesData.push([
      cat.id,
      cat.name,
      cat.sectorName,
      cat.price.toString(),
      preEmitidos.toString(),
      totalSold.toString(),
      ingresados.toString(),
      recaudado.toString()
    ]);
  });

  const wsCategories = XLSX.utils.aoa_to_sheet(categoriesData);
  XLSX.utils.book_append_sheet(wb, wsCategories, 'Ventas por Categoría');

  // ==========================================
  // HOJA 3: INVENTARIO DETALLADO DE BOLETOS
  // ==========================================
  const ticketsHeader = [
    'Nº SERIE BOLETO',
    'CATEGORÍA',
    'TALONARIO / LOTE',
    'ESTADO',
    'PRECIO (PEN)',
    'CÓDIGO SEGURIDAD (HASH)',
    'FECHA CREACIÓN',
    'HORA ACTIVACIÓN',
    'CAJERO RESPONSABLE',
    'MEDIO DE PAGO',
    'HORA INGRESO',
    'PUERTA DE INGRESO'
  ];

  const ticketsRows = tickets.map(t => {
    let estadoDesc = 'Sin Vender (En Talonario)';
    if (t.status === 'ACTIVADO') estadoDesc = 'Vendido • Listo para Entrar';
    if (t.status === 'INGRESADO') estadoDesc = 'Dentro del Recinto';
    if (t.status === 'DADO_DE_BAJA') estadoDesc = 'Anulado / Bloqueado';

    return [
      t.serialNumber,
      t.categoryCode,
      t.batchId,
      estadoDesc,
      t.price,
      t.shortHash,
      t.createdAt ? new Date(t.createdAt).toLocaleString('es-PE') : '—',
      t.activatedAt ? new Date(t.activatedAt).toLocaleString('es-PE') : '—',
      t.activatedByCashier || '—',
      t.posPaymentMethod || 'EFECTIVO',
      t.enteredAt ? new Date(t.enteredAt).toLocaleString('es-PE') : '—',
      t.enteredGate || '—'
    ];
  });

  const wsTickets = XLSX.utils.aoa_to_sheet([ticketsHeader, ...ticketsRows]);
  XLSX.utils.book_append_sheet(wb, wsTickets, 'Inventario de Boletos');

  // ==========================================
  // HOJA 4: ACCESOS Y AFORO POR PUERTA
  // ==========================================
  const gatesHeader = [
    'ID PUERTA',
    'NOMBRE DE LA PUERTA',
    'UBICACIÓN',
    'TIPO DE ACCESO',
    'TOTAL INGRESOS REGISTRADOS',
    'ESTADO OPERATIVO'
  ];

  const gatesRows = gates.map(g => [
    g.id,
    g.name,
    g.location || 'Acceso Campo Ferial',
    g.type || 'PEATONAL',
    g.totalEntries,
    g.status || 'OPERATIVA'
  ]);

  const wsGates = XLSX.utils.aoa_to_sheet([gatesHeader, ...gatesRows]);
  XLSX.utils.book_append_sheet(wb, wsGates, 'Accesos y Puertas');

  // ==========================================
  // HOJA 5: HISTORIAL DE TRANSACCIONES (AUDITORÍA)
  // ==========================================
  const ledgerHeader = [
    'ID MOVIMIENTO',
    'FECHA Y HORA',
    'TIPO DE OPERACIÓN',
    'RESPONSABLE',
    'Nº BOLETO ASOCIADO',
    'LOTE',
    'DETALLE DE LA TRANSACCIÓN',
    'FIRMA DIGITAL (HASH)'
  ];

  const ledgerRows = ledger.map(l => [
    l.id,
    new Date(l.timestamp).toLocaleString('es-PE'),
    l.action,
    l.actor,
    l.serialNumber || '—',
    l.batchId || '—',
    l.details,
    l.currentHash
  ]);

  const wsLedger = XLSX.utils.aoa_to_sheet([ledgerHeader, ...ledgerRows]);
  XLSX.utils.book_append_sheet(wb, wsLedger, 'Auditoría de Movimientos');

  // Guardar archivo Excel multi-hoja
  const fileName = `FEGASUR_2026_REPORTE_OFICIAL_${new Date().toISOString().slice(0, 10)}.xlsx`;
  XLSX.writeFile(wb, fileName);
};
