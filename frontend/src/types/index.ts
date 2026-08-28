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
    categoryCode: TicketCategoryCode;
    price: number;
  }[];
  totalAmount: number;
  paymentMethod: PaymentMethod;
  amountReceived: number;
  changeGiven: number;
  receiptNumber: string;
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
  type?: 'PEATONAL' | 'VEHICULAR' | 'PREFERENCIAL';
  location?: string;
  allowedCategories?: TicketCategoryCode[];
  totalEntries: number;
  status?: 'OPERATIVA' | 'MANTENIMIENTO' | 'CERRADA';
  lastEntryAt?: string;
}

export interface ScanValidationResult {
  isValid: boolean;
  ticket?: Ticket;
  code: 'ACCESS_GRANTED' | 'NOT_ACTIVATED' | 'ALREADY_USED' | 'REVOKED' | 'NOT_FOUND' | 'WRONG_GATE';
  title: string;
  message: string;
  timestamp: string;
  gateId: string;
}

export interface LedgerEntry {
  id: string;
  timestamp: string;
  action: 'BATCH_GENERATED' | 'TICKET_ACTIVATED' | 'TICKET_CONSUMED' | 'TICKET_REVOKED' | 'SHIFT_OPENED' | 'SHIFT_CLOSED';
  actor: string;
  serialNumber?: string;
  batchId?: string;
  details: string;
  previousHash: string;
  currentHash: string;
}

export type SystemModule = 'DESIGNER' | 'POS' | 'ACCESS' | 'LEDGER';

// Roles in the System
export type UserRole = 'ADMIN' | 'CASHIER' | 'GATE_CONTROLLER';

export interface RoleConfig {
  id: UserRole;
  name: string;
  tagline: string;
  badgeLabel: string;
  allowedModules: SystemModule[];
  defaultModule: SystemModule;
}
