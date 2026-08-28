import { Ticket, LedgerEntry, CashierShift } from '../types';
import { generateBatchSerials } from '../utils/crypto';

export function getInitialTickets(): Ticket[] {
  const tickets: Ticket[] = [];

  // Batch 1: VIP Ganadero (Series FEGA-2026-VIP-00101 to 00130)
  const vipBatch = generateBatchSerials('FEGA-2026-VIP', 101, 20);
  vipBatch.forEach((item, idx) => {
    let status: Ticket['status'] = 'PRE_EMITIDO';
    let activatedAt: string | undefined = undefined;
    let activatedBy: string | undefined = undefined;
    let enteredAt: string | undefined = undefined;
    let enteredGate: string | undefined = undefined;
    let revokedAt: string | undefined = undefined;
    let revokedReason: string | undefined = undefined;

    if (idx < 5) {
      status = 'INGRESADO';
      activatedAt = new Date(Date.now() - 3600000 * 3).toISOString();
      activatedBy = 'Caja 01 - Mario Quispe';
      enteredAt = new Date(Date.now() - 3600000 * 2).toISOString();
      enteredGate = 'GATE_01';
    } else if (idx < 12) {
      status = 'ACTIVADO';
      activatedAt = new Date(Date.now() - 1800000).toISOString();
      activatedBy = 'Caja 01 - Mario Quispe';
    } else if (idx === 19) {
      status = 'DADO_DE_BAJA';
      revokedAt = new Date(Date.now() - 7200000).toISOString();
      revokedReason = 'Extravío reportado en talonario físico';
    }

    tickets.push({
      id: `t-vip-${idx + 1}`,
      serialNumber: item.serialNumber,
      categoryCode: 'VIP_GANADERO',
      batchId: 'BATCH-2026-01-VIP',
      status,
      price: 35.0,
      cryptoHash: item.cryptoHash,
      shortHash: item.shortHash,
      createdAt: '2026-08-28T07:00:00.000Z',
      activatedAt,
      activatedByCashier: activatedBy,
      enteredAt,
      enteredGate,
      revokedAt,
      revokedReason
    });
  });

  // Batch 2: General Adulto (Series FEGA-2026-GEN-00501 to 00530)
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
      categoryCode: 'GENERAL_ADULTO',
      batchId: 'BATCH-2026-02-GEN',
      status,
      price: 15.0,
      cryptoHash: item.cryptoHash,
      shortHash: item.shortHash,
      createdAt: '2026-08-28T07:00:00.000Z',
      activatedAt,
      activatedByCashier: 'Caja 02 - Elena Mamani',
      enteredAt,
      enteredGate: 'GATE_02'
    });
  });

  // Batch 3: Niños / Adulto Mayor
  const ninoBatch = generateBatchSerials('FEGA-2026-FAM', 201, 15);
  ninoBatch.forEach((item, idx) => {
    tickets.push({
      id: `t-fam-${idx + 1}`,
      serialNumber: item.serialNumber,
      categoryCode: 'NINOS_ADULTO_MAYOR',
      batchId: 'BATCH-2026-03-FAM',
      status: idx < 6 ? 'ACTIVADO' : 'PRE_EMITIDO',
      price: 8.0,
      cryptoHash: item.cryptoHash,
      shortHash: item.shortHash,
      createdAt: '2026-08-28T07:00:00.000Z'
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
      batchId: 'BATCH-2026-01-VIP',
      details: 'Generación criptográfica de 20 boletos VIP Ganadero (Series FEGA-2026-VIP-00101 al 00120) en estado PRE_EMITIDO.',
      previousHash: '00000000000000000000000000000000',
      currentHash: '3A7F9D1E8C5B2A4F6E0D8B7C9A1E3F5A'
    },
    {
      id: 'LEDGER-0002',
      timestamp: '2026-08-28T07:15:00.000Z',
      action: 'BATCH_GENERATED',
      actor: 'Admin General (Sistemas FEGASUR)',
      batchId: 'BATCH-2026-02-GEN',
      details: 'Generación criptográfica de 30 boletos General Adulto (Series FEGA-2026-GEN-00501 al 00530) en estado PRE_EMITIDO.',
      previousHash: '3A7F9D1E8C5B2A4F6E0D8B7C9A1E3F5A',
      currentHash: '8E4C2B1A9F7D5E3C0B8A6F4D2E0B8A6F'
    },
    {
      id: 'LEDGER-0003',
      timestamp: '2026-08-28T08:00:00.000Z',
      action: 'SHIFT_OPENED',
      actor: 'Cajero: Mario Quispe (Taquilla 01)',
      details: 'Apertura de turno en Taquilla 01 con fondo inicial de S/. 200.00 en efectivo.',
      previousHash: '8E4C2B1A9F7D5E3C0B8A6F4D2E0B8A6F',
      currentHash: 'D1E3F5A7B9C0D2E4F6A8B0C2D4E6F8A0'
    },
    {
      id: 'LEDGER-0004',
      timestamp: '2026-08-28T08:14:22.000Z',
      action: 'TICKET_ACTIVATED',
      actor: 'Cajero: Mario Quispe (Taquilla 01)',
      serialNumber: 'FEGA-2026-VIP-00101',
      details: 'Cobro y activación de boleto VIP Ganadero (S/. 35.00) vía Yape/Plin.',
      previousHash: 'D1E3F5A7B9C0D2E4F6A8B0C2D4E6F8A0',
      currentHash: 'F5A7B9C1D3E5F7A9B1C3D5E7F9A1B3C5'
    },
    {
      id: 'LEDGER-0005',
      timestamp: '2026-08-28T08:35:10.000Z',
      action: 'TICKET_CONSUMED',
      actor: 'Control Puerta 01 (Operador: Carlos Turpo)',
      serialNumber: 'FEGA-2026-VIP-00101',
      details: 'Ingreso confirmado por escaneo QR en Puerta 01. Transición de estado: ACTIVADO -> INGRESADO.',
      previousHash: 'F5A7B9C1D3E5F7A9B1C3D5E7F9A1B3C5',
      currentHash: 'B2C4D6E8F0A2B4C6D8E0F2A4B6C8D0E2'
    },
    {
      id: 'LEDGER-0006',
      timestamp: '2026-08-28T08:50:00.000Z',
      action: 'TICKET_REVOKED',
      actor: 'Supervisor General: Lic. Roberto Condori',
      serialNumber: 'FEGA-2026-VIP-00120',
      details: 'Baja preventiva por reporte de extravío físico de talonario. Estado: DADO_DE_BAJA.',
      previousHash: 'B2C4D6E8F0A2B4C6D8E0F2A4B6C8D0E2',
      currentHash: '9A1B3C5D7E9F1A3B5C7D9E1F3A5B7C9D'
    }
  ];
}

export function getInitialShift(): CashierShift {
  return {
    id: 'SHIFT-2026-0828-01',
    cashierName: 'Mario Quispe',
    posStation: 'Taquilla 01 — Puerta Principal Juliaca',
    openedAt: '2026-08-28T08:00:00.000Z',
    initialCash: 200.00,
    totalCashSales: 485.00,
    totalDigitalSales: 630.00,
    totalTicketsSold: 38,
    isActive: true
  };
}
