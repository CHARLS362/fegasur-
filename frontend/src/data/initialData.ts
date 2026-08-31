import { Ticket, LedgerEntry, CashierShift } from '../types';
import { generateBatchSerials, generateCryptoHash } from '../utils/crypto';

export function getInitialTickets(): Ticket[] {
  const tickets: Ticket[] = [];

  // Lote 1: Invitaciones de Honor para Autoridades (Costo S/. 0.00)
  const invitationsData = [
    { name: 'Ing. Óscar Cáceres Rodríguez', inst: 'Alcaldía Provincial de San Román - Juliaca', dni: '02419823' },
    { name: 'Dr. Richard Hancco Soncco', inst: 'Gobernación Regional de Puno', dni: '01298455' },
    { name: 'Dra. Carmen Rosa Huanca', inst: 'Dirección Regional Agraria Puno (DRA)', dni: '40192834' },
    { name: 'Cmdte. PNP Víctor Rengifo', inst: 'Policía Nacional del Perú - División Juliaca', dni: '29384756' },
    { name: 'Lic. Fernando Quispe Cutipa', inst: 'Federación de Ganaderos del Sur (FEGASUR)', dni: '01394857' },
    { name: 'Lic. Mónica Charca Mamani', inst: 'Prensa Oficial Radio Onda Azul / Fegasur TV', dni: '71928374' }
  ];

  invitationsData.forEach((inv, idx) => {
    const serial = `FEGA26-INV-${(idx + 1).toString().padStart(4, '0')}`;
    const hash = generateCryptoHash(`FEGASUR:INV:${serial}:${inv.dni}`);
    tickets.push({
      id: `t-inv-${idx + 1}`,
      serialNumber: serial,
      categoryCode: 'AUTORIDAD_INVITACION',
      batchId: 'BATCH-2026-AUTORIDADES-01',
      status: idx < 2 ? 'INGRESADO' : 'ACTIVADO',
      price: 0.00,
      cryptoHash: hash,
      shortHash: hash.substring(0, 6),
      createdAt: '2026-08-28T07:30:00.000Z',
      validSchedule: 'TODO_HORARIO',
      isInvitation: true,
      recipientName: inv.name,
      recipientInstitution: inv.inst,
      recipientDni: inv.dni,
      notes: 'Pase Protocolar de Honor. Libre acceso sin costo.',
      activatedAt: '2026-08-28T08:00:00.000Z',
      activatedByCashier: 'Dirección General de Protocolo',
      enteredAt: idx < 2 ? '2026-08-28T09:15:00.000Z' : undefined,
      enteredGate: idx < 2 ? 'Puerta Principal de Ingreso — Acceso Unificado FEGASUR' : undefined
    });
  });

  // Lote 2: Entrada General Feria Diurna (Series FEGA-2026-GEN-00501 a 00530)
  const genBatch = generateBatchSerials('FEGA-2026-GEN', 501, 30);
  genBatch.forEach((item, idx) => {
    let status: Ticket['status'] = 'PRE_EMITIDO';
    let activatedAt: string | undefined = undefined;
    let enteredAt: string | undefined = undefined;

    if (idx < 10) {
      status = 'INGRESADO';
      activatedAt = new Date(Date.now() - 7200000).toISOString();
      enteredAt = new Date(Date.now() - 3600000).toISOString();
    } else if (idx < 22) {
      status = 'ACTIVADO';
      activatedAt = new Date(Date.now() - 900000).toISOString();
    }

    tickets.push({
      id: `t-gen-${idx + 1}`,
      serialNumber: item.serialNumber,
      categoryCode: 'GENERAL_FERIA',
      batchId: 'BATCH-2026-GEN-01',
      status,
      price: 15.00,
      cryptoHash: item.cryptoHash,
      shortHash: item.shortHash,
      createdAt: '2026-08-28T07:00:00.000Z',
      validSchedule: 'DIURNO_HASTA_17',
      isInvitation: false,
      activatedAt,
      activatedByCashier: 'Caja 01 - Taquilla Principal',
      enteredAt,
      enteredGate: 'Puerta Principal de Ingreso — Acceso Unificado FEGASUR'
    });
  });

  // Lote 3: Entrada Preferencial Niños / CONADIS / Adulto Mayor
  const famBatch = generateBatchSerials('FEGA-2026-PREF', 201, 15);
  famBatch.forEach((item, idx) => {
    tickets.push({
      id: `t-pref-${idx + 1}`,
      serialNumber: item.serialNumber,
      categoryCode: 'PREFERENCIAL_FERIA',
      batchId: 'BATCH-2026-PREF-01',
      status: idx < 6 ? 'ACTIVADO' : 'PRE_EMITIDO',
      price: 8.00,
      cryptoHash: item.cryptoHash,
      shortHash: item.shortHash,
      createdAt: '2026-08-28T07:00:00.000Z',
      validSchedule: 'DIURNO_HASTA_17',
      isInvitation: false
    });
  });

  // Lote 4: Concierto Estelar Noche
  const concBatch = generateBatchSerials('FEGA-2026-CONC', 101, 15);
  concBatch.forEach((item, idx) => {
    tickets.push({
      id: `t-conc-${idx + 1}`,
      serialNumber: item.serialNumber,
      categoryCode: 'CONCIERTO_NOCHE',
      batchId: 'BATCH-2026-CONC-01',
      status: idx < 5 ? 'ACTIVADO' : 'PRE_EMITIDO',
      price: 30.00,
      cryptoHash: item.cryptoHash,
      shortHash: item.shortHash,
      createdAt: '2026-08-28T07:00:00.000Z',
      validSchedule: 'NOCHE_CONCIERTO',
      isInvitation: false
    });
  });

  return tickets;
}

export function getInitialLedger(): LedgerEntry[] {
  return [
    {
      id: 'LEDGER-0001',
      timestamp: '2026-08-28T07:00:00.000Z',
      action: 'BATCH_GENERATED',
      actor: 'Admin General (Sistemas FEGASUR)',
      batchId: 'BATCH-2026-GEN-01',
      details: 'Generación criptográfica de 30 boletos General Feria Diurna (Series FEGA-2026-GEN-00501 al 00530). Válidos hasta 17:00 hrs.',
      previousHash: '00000000000000000000000000000000',
      currentHash: '3A7F9D1E8C5B2A4F6E0D8B7C9A1E3F5A'
    },
    {
      id: 'LEDGER-0002',
      timestamp: '2026-08-28T07:30:00.000Z',
      action: 'INVITATION_ISSUED',
      actor: 'Comité Organizador & Protocolo',
      batchId: 'BATCH-2026-AUTORIDADES-01',
      details: 'Emisión de Pases Oficiales de Invitación a Autoridades Regionales y Municipales (Costo S/. 0.00). Series FEGA26-INV-0001 a 0006.',
      previousHash: '3A7F9D1E8C5B2A4F6E0D8B7C9A1E3F5A',
      currentHash: '8E4C2B1A9F7D5E3C0B8A6F4D2E0B8A6F'
    },
    {
      id: 'LEDGER-0003',
      timestamp: '2026-08-28T08:00:00.000Z',
      action: 'SHIFT_OPENED',
      actor: 'Cajero: Mario Quispe (Taquilla Principal)',
      details: 'Apertura de turno en Taquilla Principal con fondo inicial de S/. 200.00 en efectivo.',
      previousHash: '8E4C2B1A9F7D5E3C0B8A6F4D2E0B8A6F',
      currentHash: 'D1E3F5A7B9C0D2E4F6A8B0C2D4E6F8A0'
    },
    {
      id: 'LEDGER-0004',
      timestamp: '2026-08-28T08:14:22.000Z',
      action: 'TICKET_ACTIVATED',
      actor: 'Cajero: Mario Quispe (Taquilla Principal)',
      serialNumber: 'FEGA-2026-GEN-00501',
      details: 'Cobro y activación de boleto General Feria Diurna (S/. 15.00) en Efectivo.',
      previousHash: 'D1E3F5A7B9C0D2E4F6A8B0C2D4E6F8A0',
      currentHash: 'F5A7B9C1D3E5F7A9B1C3D5E7F9A1B3C5'
    },
    {
      id: 'LEDGER-0005',
      timestamp: '2026-08-28T09:15:00.000Z',
      action: 'TICKET_CONSUMED',
      actor: 'Control Puerta Principal',
      serialNumber: 'FEGA26-INV-0001',
      details: 'Ingreso confirmado para Autoridad: Ing. Óscar Cáceres Rodríguez (Alcaldía Provincial de San Román). Pase de Honor S/. 0.00.',
      previousHash: 'F5A7B9C1D3E5F7A9B1C3D5E7F9A1B3C5',
      currentHash: 'B2C4D6E8F0A2B4C6D8E0F2A4B6C8D0E2'
    }
  ];
}

export function getInitialShift(): CashierShift {
  return {
    id: 'SHIFT-2026-0828-01',
    cashierName: 'Mario Quispe',
    posStation: 'Taquilla Principal — Puerta de Acceso FEGASUR',
    openedAt: '2026-08-28T08:00:00.000Z',
    initialCash: 200.00,
    totalCashSales: 540.00,
    totalDigitalSales: 210.00,
    totalTicketsSold: 42,
    isActive: true
  };
}
