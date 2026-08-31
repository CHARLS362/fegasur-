export type TicketStatus = 'PRE_EMITIDO' | 'ACTIVADO' | 'INGRESADO' | 'DADO_DE_BAJA';

// Tipos de entrada según reglas de negocio de FEGASUR 2026:
// 1. Feria Diurna: General Adulto y Niños/CONADIS/Adulto Mayor (Válidos hasta las 17:00 hrs)
// 2. Invitación Autoridades: Pase oficial sin costo (S/. 0.00)
// 3. Conciertos Nocturnos: Tarifa especial a partir de las 17:00 hrs
export type TicketCategoryCode = 
  | 'GENERAL_FERIA' 
  | 'PREFERENCIAL_FERIA' 
  | 'AUTORIDAD_INVITACION' 
  | 'CONCIERTO_NOCHE';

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
    glow: string;
  };
  allowedGates: string[];
  sectorName: string;
  description: string;
  validSchedule: 'DIURNO_HASTA_17' | 'NOCHE_CONCIERTO' | 'TODO_HORARIO';
  isInvitation?: boolean;
  validFromTime: string; // e.g. "08:00"
  validToTime: string;   // e.g. "17:00" o "23:59"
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
  
  // Reglas de horario
  validSchedule: 'DIURNO_HASTA_17' | 'NOCHE_CONCIERTO' | 'TODO_HORARIO';
  
  // Invitaciones de autoridades (S/. 0.00)
  isInvitation?: boolean;
  recipientName?: string;
  recipientInstitution?: string;
  recipientDni?: string;
  notes?: string;
  
  // Ciclo de vida y auditoría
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
  code: 
    | 'ACCESS_GRANTED' 
    | 'NOT_ACTIVATED' 
    | 'ALREADY_USED' 
    | 'REVOKED' 
    | 'NOT_FOUND' 
    | 'WRONG_GATE'
    | 'EXPIRED_DAY_TIME'
    | 'NIGHT_ONLY_TICKET';
  title: string;
  message: string;
  timestamp: string;
  gateId: string;
}

export interface LedgerEntry {
  id: string;
  timestamp: string;
  action: 
    | 'BATCH_GENERATED' 
    | 'INVITATION_ISSUED'
    | 'TICKET_ACTIVATED' 
    | 'TICKET_CONSUMED' 
    | 'TICKET_REVOKED' 
    | 'SHIFT_OPENED' 
    | 'SHIFT_CLOSED';
  actor: string;
  serialNumber?: string;
  batchId?: string;
  details: string;
  previousHash: string;
  currentHash: string;
}

export type SystemModule = 'DASHBOARD' | 'DESIGNER' | 'INVITATIONS' | 'POS' | 'ACCESS' | 'LEDGER';

// Roles y Autenticación del Sistema
export type UserRole = 'ADMIN' | 'CASHIER' | 'GATE_CONTROLLER';

export interface AuthUser {
  id: string;
  username: string;
  fullName: string;
  role: UserRole;
  avatar?: string;
  pin?: string;
  stationName?: string;
}

export interface PhysicalBatchRecord {
  id: string;
  batchId: string;
  actNumber: string;
  custodianName: string;
  categoryCode: TicketCategoryCode;
  prefix: string;
  startNumber: number;
  endNumber: number;
  count: number;
  unitPrice: number;
  totalAssetValue: number;
  registeredAt: string;
  registeredBy: string;
  notes?: string;
  ledgerHash?: string;
}

export interface RoleConfig {
  id: UserRole;
  name: string;
  tagline: string;
  badgeLabel: string;
  iconName: string;
  allowedModules: SystemModule[];
  defaultModule: SystemModule;
}

export interface HourlyTrafficData {
  hourLabel: string;
  hourNum: number;
  general: number;
  preferencial: number;
  invitados: number;
  concierto: number;
  total: number;
  isNightShift: boolean;
}

export interface DailyTrafficData {
  dayName: string;
  dateStr: string;
  entries: number;
  generalCount: number;
  preferencialCount: number;
  invitadosCount: number;
  conciertoCount: number;
  isToday?: boolean;
}
