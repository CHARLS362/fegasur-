export type TicketStatus = 'PRE_EMITIDO' | 'ACTIVADO' | 'INGRESADO' | 'DADO_DE_BAJA';

export type TicketCategoryCode = 'VIP_GANADERO' | 'GENERAL_ADULTO' | 'NINOS_ADULTO_MAYOR' | 'VEHICULAR_RUEDO' | 'DELEGACION_EXTERIOR';

export interface TicketCategory {
  id: TicketCategoryCode;
  name: string;
  shortName: string;
  price: number;
  colorScheme: {
    primary: string;
    border: string;
    badgeBg: string;
    badgeText: string;
    accent: string;
  };
  allowedGates: string[];
  sectorName: string;
  description: string;
}

export interface Ticket {
  id: string;
  serialNumber: string;
  categoryCode: TicketCategoryCode;
  batchId: string;
  status: TicketStatus;
  price: number;
  cryptoHash: string;
  shortHash: string;
  createdAt: string;
  
  // Lifecycle tracking
  activatedAt?: string;
  activatedByCashier?: string;
  posPaymentMethod?: PaymentMethod;
  
  enteredAt?: string;
  enteredGate?: string;
  enteredByOperator?: string;
  
  revokedAt?: string;
  revokedReason?: string;
  revokedBy?: string;
}

export type PaymentMethod = 'EFECTIVO' | 'YAPE_PLIN' | 'TARJETA_POS';

export interface CartItem {
  category: TicketCategory;
  quantity: number;
  assignedSerials?: string[];
}

export interface SaleTransaction {
  id: string;
  timestamp: string;
  cashierName: string;
  shiftId: string;
  tickets: {
    serialNumber: string;
    categoryName: string;
    price: number;
  }[];
  totalAmount: number;
  paymentMethod: PaymentMethod;
  amountReceived: number;
  changeGiven: number;
}

export interface CashierShift {
  id: string;
  cashierName: string;
  posStation: string;
  openedAt: string;
  closedAt?: string;
  initialCash: number;
  totalCashSales: number;
  totalDigitalSales: number;
  totalTicketsSold: number;
  isActive: boolean;
}

export interface Gate {
  id: string;
  name: string;
  location: string;
  allowedCategories: TicketCategoryCode[];
  totalEntries: number;
  lastEntryAt?: string;
  status: 'OPERATIVA' | 'MANTENIMIENTO' | 'CONGESTIONADA';
}

export interface ScanValidationResult {
  isValid: boolean;
  ticket?: Ticket;
  code: 'ACCESS_GRANTED' | 'NOT_ACTIVATED' | 'ALREADY_USED' | 'REVOKED' | 'INVALID_HASH' | 'WRONG_GATE' | 'NOT_FOUND';
  title: string;
  message: string;
  timestamp: string;
  gateId: string;
}

export type LedgerActionType = 
  | 'BATCH_GENERATED'
  | 'TICKET_ACTIVATED'
  | 'TICKET_CONSUMED'
  | 'TICKET_REVOKED'
  | 'SHIFT_OPENED'
  | 'SHIFT_CLOSED';

export interface LedgerEntry {
  id: string;
  timestamp: string;
  action: LedgerActionType;
  actor: string;
  serialNumber?: string;
  batchId?: string;
  details: string;
  previousHash: string;
  currentHash: string;
}

export type SystemModule = 'DESIGNER' | 'POS' | 'ACCESS' | 'LEDGER';
