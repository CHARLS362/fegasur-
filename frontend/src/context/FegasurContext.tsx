import React, { createContext, useContext, useState, useEffect, useMemo } from 'react';
import { 
  Ticket, 
  TicketCategoryCode, 
  CashierShift, 
  LedgerEntry, 
  PaymentMethod, 
  SystemModule, 
  ScanValidationResult,
  Gate,
  UserRole,
  AuthUser,
  PhysicalBatchRecord,
  RoleConfig,
  TicketCategory,
  HourlyTrafficData,
  DailyTrafficData
} from '../types';
import { 
  TICKET_CATEGORIES as initialCategories, 
  GATES_CONFIG, 
  INITIAL_HOURLY_TRAFFIC, 
  INITIAL_DAILY_TRAFFIC 
} from '../data/categories';
import { getInitialTickets, getInitialLedger, getInitialShift } from '../data/initialData';
import { generateBatchSerials, generateCryptoHash } from '../utils/crypto';
import { sound } from '../utils/sound';

export const ROLE_CONFIGS: Record<UserRole, RoleConfig> = {
  ADMIN: {
    id: 'ADMIN',
    name: 'Administrador General',
    tagline: 'Dirección Ferial • Emisión, Tarifas, Invitaciones & Auditoría',
    badgeLabel: 'ADMINISTRADOR',
    iconName: 'ShieldCheck',
    allowedModules: ['DASHBOARD', 'DESIGNER', 'INVITATIONS', 'ACCESS', 'POS', 'LEDGER'],
    defaultModule: 'DASHBOARD'
  },
  CASHIER: {
    id: 'CASHIER',
    name: 'Taquillero de Ventanilla',
    tagline: 'Boletería POS • Cobro en Efectivo & Activación In Situ',
    badgeLabel: 'TAQUILLA POS',
    iconName: 'CreditCard',
    allowedModules: ['POS'],
    defaultModule: 'POS'
  },
  GATE_CONTROLLER: {
    id: 'GATE_CONTROLLER',
    name: 'Controlador de Puerta',
    tagline: 'Puerta Principal • Aforo, Validación & Picos de Tráfico',
    badgeLabel: 'PUERTA PRINCIPAL',
    iconName: 'ScanLine',
    allowedModules: ['ACCESS'],
    defaultModule: 'ACCESS'
  }
};

export const DEFAULT_AUTH_USERS: Record<UserRole, AuthUser> = {
  ADMIN: {
    id: 'usr-admin-01',
    username: 'admin_fegasur',
    fullName: 'Comisión Central FEGASUR',
    role: 'ADMIN',
    pin: '2026',
    stationName: 'Sede Central / Dirección'
  },
  CASHIER: {
    id: 'usr-cashier-01',
    username: 'cajero_fegasur',
    fullName: 'Carlos Mendoza',
    role: 'CASHIER',
    pin: '1234',
    stationName: 'Taquilla POS-01 (Ventanilla)'
  },
  GATE_CONTROLLER: {
    id: 'usr-gate-01',
    username: 'seguridad_puerta',
    fullName: 'Sgto. Raúl Huanca',
    role: 'GATE_CONTROLLER',
    pin: '9999',
    stationName: 'Puesto de Control 1 (Peatonal)'
  }
};

interface FegasurContextType {
  // Authentication & Security Layer
  isAuthenticated: boolean;
  currentUser: AuthUser | null;
  login: (role: UserRole, pin?: string) => Promise<{ success: boolean; message?: string }>;
  logout: () => void;

  // Role-Based Access Control
  currentUserRole: UserRole;
  setCurrentUserRole: (role: UserRole) => void;
  currentRoleConfig: RoleConfig;

  // Time and Schedule State (Feria Diurna vs Concierto Nocturno)
  simulatedHour: number; // 8 to 23
  setSimulatedHour: (hour: number) => void;
  isNightShiftActive: boolean; // True if hour >= 17
  currentTimeString: string;

  // Categories & Pricing Management (Admin)
  categories: TicketCategory[];
  updateCategoryPrice: (categoryCode: TicketCategoryCode, newPrice: number) => void;

  // Navigation
  activeModule: SystemModule;
  setActiveModule: (module: SystemModule) => void;

  // Tickets Management
  tickets: Ticket[];
  generateBatch: (categoryCode: TicketCategoryCode, prefix: string, startNum: number, count: number) => void;
  issueAuthorityInvitation: (data: {
    name: string;
    institution: string;
    dni: string;
    notes?: string;
  }) => Ticket;
  revokeTicket: (serialNumber: string, reason: string, actor: string) => void;

  // Physical Sticker Batches & Administrative Ranges
  physicalBatches: PhysicalBatchRecord[];
  registerPhysicalRange: (data: {
    actNumber?: string;
    custodianName?: string;
    categoryCode: TicketCategoryCode;
    prefix: string;
    startNumber: number;
    count: number;
    notes?: string;
  }) => PhysicalBatchRecord;
  
  // POS & Cashier Workflow
  activeShift: CashierShift;
  openShift: (cashierName: string, station: string, initialCash: number) => void;
  closeShift: () => void;
  processSale: (
    items: { categoryCode: TicketCategoryCode; quantity: number }[],
    paymentMethod: PaymentMethod,
    amountReceived: number
  ) => { success: boolean; activatedTickets: Ticket[]; change: number };
  
  activateTicketByBarcodeScan: (
    scannedBarcodeOrSerial: string,
    categoryCode: TicketCategoryCode,
    paymentMethod: PaymentMethod,
    amountPaid: number
  ) => { success: boolean; message: string; activatedTicket?: Ticket };

  // Access Control & Single Gate Scanner
  gates: Gate[];
  selectedGateId: string;
  setSelectedGateId: (gateId: string) => void;
  lastScanResult: ScanValidationResult | null;
  validateTicketByCodeOrSerial: (input: string) => ScanValidationResult;
  clearLastScan: () => void;

  // Analytics & Traffic Charts (Single Gate Dashboard)
  hourlyTraffic: HourlyTrafficData[];
  dailyTraffic: DailyTrafficData[];

  // Ledger & Audits
  ledger: LedgerEntry[];
  
  // Computed Metrics
  totalCapacity: number;
  currentInside: number;
  totalRevenue: number;
  ticketsByStatus: {
    preEmitidos: number;
    activados: number;
    ingresados: number;
    dadosDeBaja: number;
  };
}

const FegasurContext = createContext<FegasurContextType | undefined>(undefined);

export const FegasurProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  // Authentication & Security State
  const [currentUser, setCurrentUser] = useState<AuthUser | null>(() => {
    try {
      const savedAuth = localStorage.getItem('fegasur_auth_user_v1');
      if (savedAuth) return JSON.parse(savedAuth);
    } catch {}
    return DEFAULT_AUTH_USERS.ADMIN;
  });

  const [isAuthenticated, setIsAuthenticated] = useState<boolean>(() => {
    try {
      const saved = localStorage.getItem('fegasur_authenticated_v1');
      return saved === null ? true : saved === 'true';
    } catch {
      return true;
    }
  });

  // Role State
  const [currentUserRole, setCurrentUserRoleState] = useState<UserRole>(() => {
    const saved = localStorage.getItem('fegasur_role_v4');
    return (saved as UserRole) || 'ADMIN';
  });

  const [activeModule, setActiveModule] = useState<SystemModule>(() => {
    const role = (localStorage.getItem('fegasur_role_v4') as UserRole) || 'ADMIN';
    return ROLE_CONFIGS[role]?.defaultModule || 'DASHBOARD';
  });

  const setCurrentUserRole = (role: UserRole) => {
    setCurrentUserRoleState(role);
    localStorage.setItem('fegasur_role_v4', role);
    const targetUser = DEFAULT_AUTH_USERS[role];
    if (targetUser) {
      setCurrentUser(targetUser);
      localStorage.setItem('fegasur_auth_user_v1', JSON.stringify(targetUser));
    }
    const targetModule = ROLE_CONFIGS[role]?.defaultModule || 'POS';
    setActiveModule(targetModule);
  };

  const login = async (role: UserRole, pin?: string): Promise<{ success: boolean; message?: string }> => {
    const targetUser = DEFAULT_AUTH_USERS[role];
    if (!targetUser) {
      return { success: false, message: 'Perfil de usuario no reconocido.' };
    }

    if (pin && targetUser.pin && pin !== targetUser.pin) {
      sound.playError();
      return { success: false, message: 'PIN de seguridad incorrecto.' };
    }

    sound.playSuccess();
    setCurrentUser(targetUser);
    setCurrentUserRoleState(role);
    setIsAuthenticated(true);
    localStorage.setItem('fegasur_authenticated_v1', 'true');
    localStorage.setItem('fegasur_auth_user_v1', JSON.stringify(targetUser));
    localStorage.setItem('fegasur_role_v4', role);

    const targetModule = ROLE_CONFIGS[role]?.defaultModule || 'DASHBOARD';
    setActiveModule(targetModule);

    return { success: true };
  };

  const logout = () => {
    setIsAuthenticated(false);
    localStorage.setItem('fegasur_authenticated_v1', 'false');
    sound.playClick();
  };

  // Schedule Simulation State (Default: 14:30 hrs - Diurno)
  const [simulatedHour, setSimulatedHour] = useState<number>(14);
  const isNightShiftActive = simulatedHour >= 17;

  const currentTimeString = useMemo(() => {
    const min = simulatedHour === 14 ? '30' : '00';
    return `${simulatedHour.toString().padStart(2, '0')}:${min} hrs`;
  }, [simulatedHour]);

  // Categories & Pricing State
  const [categories, setCategories] = useState<TicketCategory[]>(() => {
    const saved = localStorage.getItem('fegasur_categories_v4');
    return saved ? JSON.parse(saved) : initialCategories;
  });

  const updateCategoryPrice = (categoryCode: TicketCategoryCode, newPrice: number) => {
    setCategories(prev => prev.map(cat => {
      if (cat.id === categoryCode) {
        return { ...cat, price: newPrice };
      }
      return cat;
    }));

    appendLedger(
      'SHIFT_OPENED',
      'Administrador General',
      `Actualización de tarifa para "${categoryCode}": Nuevo precio oficial S/. ${newPrice.toFixed(2)}.`
    );
  };
  
  // Tickets & Ledger State
  const [tickets, setTickets] = useState<Ticket[]>(() => {
    const saved = localStorage.getItem('fegasur_tickets_v4');
    return saved ? JSON.parse(saved) : getInitialTickets();
  });

  const [ledger, setLedger] = useState<LedgerEntry[]>(() => {
    const saved = localStorage.getItem('fegasur_ledger_v4');
    return saved ? JSON.parse(saved) : getInitialLedger();
  });

  const [activeShift, setActiveShift] = useState<CashierShift>(() => {
    const saved = localStorage.getItem('fegasur_shift_v4');
    return saved ? JSON.parse(saved) : getInitialShift();
  });

  const [gates, setGates] = useState<Gate[]>(GATES_CONFIG);
  const [selectedGateId, setSelectedGateId] = useState<string>('GATE_01');
  const [lastScanResult, setLastScanResult] = useState<ScanValidationResult | null>(null);

  // Hourly and Daily Analytics
  const [hourlyTraffic, setHourlyTraffic] = useState<HourlyTrafficData[]>(INITIAL_HOURLY_TRAFFIC);
  const [dailyTraffic, setDailyTraffic] = useState<DailyTrafficData[]>(INITIAL_DAILY_TRAFFIC);

  // Sync to local storage
  useEffect(() => {
    localStorage.setItem('fegasur_categories_v4', JSON.stringify(categories));
  }, [categories]);

  useEffect(() => {
    localStorage.setItem('fegasur_tickets_v4', JSON.stringify(tickets));
  }, [tickets]);

  useEffect(() => {
    localStorage.setItem('fegasur_ledger_v4', JSON.stringify(ledger));
  }, [ledger]);

  useEffect(() => {
    localStorage.setItem('fegasur_shift_v4', JSON.stringify(activeShift));
  }, [activeShift]);

  // Helper to add ledger entry with cryptographic SHA-256 simulation
  const appendLedger = (
    action: LedgerEntry['action'],
    actor: string,
    details: string,
    serialNumber?: string,
    batchId?: string
  ) => {
    const previousHash = ledger.length > 0 ? ledger[0].currentHash : '00000000000000000000000000000000';
    const timestamp = new Date().toISOString();
    const hashPayload = `${previousHash}:${action}:${actor}:${timestamp}:${serialNumber || ''}:${details}`;
    const currentHash = generateCryptoHash(hashPayload);

    const newEntry: LedgerEntry = {
      id: `LEDGER-${(ledger.length + 1).toString().padStart(4, '0')}`,
      timestamp,
      action,
      actor,
      serialNumber,
      batchId,
      details,
      previousHash,
      currentHash
    };

    setLedger(prev => [newEntry, ...prev]);
  };

  // 1. Batch Generator (Admin)
  const generateBatch = (categoryCode: TicketCategoryCode, prefix: string, startNum: number, count: number) => {
    const category = categories.find(c => c.id === categoryCode);
    const batchId = `BATCH-${Date.now().toString().slice(-6)}-${categoryCode.slice(0, 4)}`;
    const items = generateBatchSerials(prefix, startNum, count);

    const validSchedule = categoryCode === 'CONCIERTO_NOCHE' ? 'NOCHE_CONCIERTO' : 'DIURNO_HASTA_17';

    const newTickets: Ticket[] = items.map((item, idx) => ({
      id: `t-${Date.now()}-${idx}`,
      serialNumber: item.serialNumber,
      categoryCode,
      batchId,
      status: 'PRE_EMITIDO',
      price: category?.price || 15.0,
      cryptoHash: item.cryptoHash,
      shortHash: item.shortHash,
      createdAt: new Date().toISOString(),
      validSchedule,
      isInvitation: false
    }));

    setTickets(prev => [...newTickets, ...prev]);

    appendLedger(
      'BATCH_GENERATED',
      'Administrador General',
      `Emisión en lote de ${count} boletos físicos (${prefix}-${startNum.toString().padStart(5, '0')} al ${(startNum + count - 1).toString().padStart(5, '0')}). Categoría: ${category?.name}. Horario: ${validSchedule === 'DIURNO_HASTA_17' ? 'Feria Diurna hasta 17:00' : 'Concierto Noche'}.`,
      undefined,
      batchId
    );
  };

  // State for Physical Batches & Administrative Ranges
  const [physicalBatches, setPhysicalBatches] = useState<PhysicalBatchRecord[]>(() => {
    try {
      const saved = localStorage.getItem('fegasur_physical_batches_v1');
      if (saved) return JSON.parse(saved);
    } catch {}
    return [
      {
        id: 'p-batch-001',
        batchId: 'LOTE-IMP-2026-001',
        actNumber: 'ACTA-ADM-2026-001',
        custodianName: 'Comisión Central FEGASUR',
        categoryCode: 'GENERAL_FERIA',
        prefix: 'FEGA-2026-GEN',
        startNumber: 1,
        endNumber: 500,
        count: 500,
        unitPrice: 10,
        totalAssetValue: 5000,
        registeredAt: new Date().toISOString(),
        registeredBy: 'Comisión Central FEGASUR',
        notes: 'Lote inicial registrado para pruebas operativas y validación.'
      }
    ];
  });

  useEffect(() => {
    localStorage.setItem('fegasur_physical_batches_v1', JSON.stringify(physicalBatches));
  }, [physicalBatches]);

  const registerPhysicalRange = (data: {
    actNumber?: string;
    custodianName?: string;
    categoryCode: TicketCategoryCode;
    prefix: string;
    startNumber: number;
    count: number;
    notes?: string;
  }): PhysicalBatchRecord => {
    const category = categories.find(c => c.id === data.categoryCode);
    const unitPrice = category?.price || 10;
    const endNumber = data.startNumber + data.count - 1;
    const batchId = `LOTE-FISICO-${Date.now().toString().slice(-6)}-${data.categoryCode.slice(0, 4)}`;
    const actNumber = data.actNumber || `ACTA-ADM-2026-${(physicalBatches.length + 1).toString().padStart(3, '0')}`;
    const custodian = data.custodianName || currentUser?.fullName || 'Administración Central';
    const totalValue = unitPrice * data.count;

    const items = generateBatchSerials(data.prefix, data.startNumber, data.count);
    const validSchedule = data.categoryCode === 'CONCIERTO_NOCHE' ? 'NOCHE_CONCIERTO' : 'DIURNO_HASTA_17';

    const newTickets: Ticket[] = items.map((item, idx) => ({
      id: `t-phy-${Date.now()}-${idx}`,
      serialNumber: item.serialNumber,
      categoryCode: data.categoryCode,
      batchId,
      status: 'PRE_EMITIDO',
      price: unitPrice,
      cryptoHash: item.cryptoHash,
      shortHash: item.shortHash,
      createdAt: new Date().toISOString(),
      validSchedule,
      isInvitation: false
    }));

    setTickets(prev => [...newTickets, ...prev]);

    const newBatchRecord: PhysicalBatchRecord = {
      id: `phy-batch-${Date.now()}`,
      batchId,
      actNumber,
      custodianName: custodian,
      categoryCode: data.categoryCode,
      prefix: data.prefix,
      startNumber: data.startNumber,
      endNumber,
      count: data.count,
      unitPrice,
      totalAssetValue: totalValue,
      registeredAt: new Date().toISOString(),
      registeredBy: currentUser?.fullName || 'Administrador General',
      notes: data.notes || 'Asignación de rango correlativo y serialización con stickers.'
    };

    setPhysicalBatches(prev => [newBatchRecord, ...prev]);

    appendLedger(
      'BATCH_GENERATED',
      newBatchRecord.registeredBy,
      `Registro Administrativo de Rango Físico: ${data.count} boletos (${data.prefix}-${data.startNumber.toString().padStart(5, '0')} al ${endNumber.toString().padStart(5, '0')}). Acta: ${actNumber}. Custodio: ${custodian}. Valor Patrimonial: S/. ${totalValue.toFixed(2)}.`,
      undefined,
      batchId
    );

    return newBatchRecord;
  };

  // 2. Issue Authority Invitation (Admin - Cost S/. 0.00)
  const issueAuthorityInvitation = (data: {
    name: string;
    institution: string;
    dni: string;
    notes?: string;
  }): Ticket => {
    const count = tickets.filter(t => t.categoryCode === 'AUTORIDAD_INVITACION').length + 1;
    const serialNumber = `FEGA26-INV-${count.toString().padStart(4, '0')}`;
    const batchId = 'BATCH-2026-AUTORIDADES-PROTOCOL';
    const now = new Date().toISOString();
    const hash = generateCryptoHash(`FEGASUR:INV:${serialNumber}:${data.dni}:${data.name}`);

    const newInvitation: Ticket = {
      id: `t-inv-${Date.now()}`,
      serialNumber,
      categoryCode: 'AUTORIDAD_INVITACION',
      batchId,
      status: 'ACTIVADO', // Pre-authorized by protocol
      price: 0.00,
      cryptoHash: hash,
      shortHash: hash.substring(0, 6),
      createdAt: now,
      validSchedule: 'TODO_HORARIO',
      isInvitation: true,
      recipientName: data.name,
      recipientInstitution: data.institution,
      recipientDni: data.dni,
      notes: data.notes || 'Pase Protocolar de Honor - Costo S/. 0.00',
      activatedAt: now,
      activatedByCashier: 'Dirección Protocolar FEGASUR'
    };

    setTickets(prev => [newInvitation, ...prev]);

    appendLedger(
      'INVITATION_ISSUED',
      'Comité de Protocolo & Presidencia',
      `Emisión de Pase de Invitación Oficial de Honor S/. 0.00 para: ${data.name} (${data.institution}) — Serie: ${serialNumber}.`,
      serialNumber,
      batchId
    );

    sound.playSuccess();
    return newInvitation;
  };

  // 3. Revoke Ticket
  const revokeTicket = (serialNumber: string, reason: string, actor: string) => {
    const target = tickets.find(t => t.serialNumber.toLowerCase() === serialNumber.toLowerCase().trim());
    if (!target) return;

    const revokedAt = new Date().toISOString();
    setTickets(prev => prev.map(t => {
      if (t.serialNumber.toLowerCase() === serialNumber.toLowerCase().trim()) {
        return {
          ...t,
          status: 'DADO_DE_BAJA',
          revokedAt,
          revokedReason: reason,
          revokedBy: actor
        };
      }
      return t;
    }));

    appendLedger(
      'TICKET_REVOKED',
      actor,
      `Baja de seguridad para serie ${target.serialNumber}. Motivo: ${reason}.`,
      target.serialNumber,
      target.batchId
    );
  };

  // 4. POS Sale Process
  const processSale = (
    items: { categoryCode: TicketCategoryCode; quantity: number }[],
    paymentMethod: PaymentMethod = 'EFECTIVO',
    amountReceived: number
  ) => {
    let totalSale = 0;
    const activatedList: Ticket[] = [];
    const now = new Date().toISOString();
    const updatedTickets = [...tickets];

    items.forEach(item => {
      const cat = categories.find(c => c.id === item.categoryCode);
      const price = cat?.price || 15;
      totalSale += price * item.quantity;

      for (let i = 0; i < item.quantity; i++) {
        const existingIndex = updatedTickets.findIndex(
          t => t.categoryCode === item.categoryCode && t.status === 'PRE_EMITIDO'
        );

        const validSchedule = item.categoryCode === 'CONCIERTO_NOCHE' ? 'NOCHE_CONCIERTO' : 'DIURNO_HASTA_17';

        if (existingIndex !== -1) {
          const t = updatedTickets[existingIndex];
          const activated: Ticket = {
            ...t,
            status: 'ACTIVADO',
            activatedAt: now,
            activatedByCashier: activeShift.cashierName,
            posPaymentMethod: paymentMethod
          };
          updatedTickets[existingIndex] = activated;
          activatedList.push(activated);
        } else {
          const countCat = updatedTickets.filter(t => t.categoryCode === item.categoryCode).length + 1;
          const prefix = `FEGA26-${item.categoryCode.slice(0, 4)}`;
          const serial = `${prefix}-${countCat.toString().padStart(5, '0')}`;
          const hash = generateCryptoHash(`FEGASUR2026:${serial}:SALE`);
          const newTicket: Ticket = {
            id: `t-sale-${Date.now()}-${i}`,
            serialNumber: serial,
            categoryCode: item.categoryCode,
            batchId: 'BATCH-POS-DIRECT',
            status: 'ACTIVADO',
            price,
            cryptoHash: hash,
            shortHash: hash.substring(0, 6),
            createdAt: now,
            activatedAt: now,
            activatedByCashier: activeShift.cashierName,
            posPaymentMethod: paymentMethod,
            validSchedule
          };
          updatedTickets.unshift(newTicket);
          activatedList.push(newTicket);
        }
      }
    });

    setTickets(updatedTickets);

    setActiveShift(prev => ({
      ...prev,
      totalTicketsSold: prev.totalTicketsSold + activatedList.length,
      totalCashSales: paymentMethod === 'EFECTIVO' ? prev.totalCashSales + totalSale : prev.totalCashSales,
      totalDigitalSales: paymentMethod !== 'EFECTIVO' ? prev.totalDigitalSales + totalSale : prev.totalDigitalSales
    }));

    sound.playCashierSale();

    appendLedger(
      'TICKET_ACTIVATED',
      `Cajero: ${activeShift.cashierName} (${activeShift.posStation})`,
      `Cobro (${paymentMethod}) de ${activatedList.length} boletos por S/. ${totalSale.toFixed(2)}. Series: ${activatedList.map(t => t.serialNumber).join(', ')}.`
    );

    const change = Math.max(0, amountReceived - totalSale);
    return { success: true, activatedTickets: activatedList, change };
  };

  const activateTicketByBarcodeScan = (
    scannedBarcodeOrSerial: string,
    categoryCode: TicketCategoryCode,
    paymentMethod: PaymentMethod = 'EFECTIVO',
    amountPaid: number
  ) => {
    const cleanInput = scannedBarcodeOrSerial.trim().toLowerCase();
    const now = new Date().toISOString();

    const targetIndex = tickets.findIndex(t => 
      t.serialNumber.toLowerCase() === cleanInput ||
      t.shortHash.toLowerCase() === cleanInput ||
      t.cryptoHash.toLowerCase() === cleanInput ||
      cleanInput.includes(t.serialNumber.toLowerCase())
    );

    if (targetIndex === -1) {
      sound.playError();
      return {
        success: false,
        message: `El código de barras / serie "${scannedBarcodeOrSerial}" no existe en el sistema.`
      };
    }

    const targetTicket = tickets[targetIndex];

    if (targetTicket.status === 'ACTIVADO') {
      sound.playError();
      return {
        success: false,
        message: `El boleto ${targetTicket.serialNumber} ya fue activado previamente a las ${new Date(targetTicket.activatedAt || '').toLocaleTimeString('es-PE')}.`
      };
    }

    if (targetTicket.status === 'INGRESADO') {
      sound.playError();
      return {
        success: false,
        message: `El boleto ${targetTicket.serialNumber} ya fue utilizado para ingresar.`
      };
    }

    if (targetTicket.status === 'DADO_DE_BAJA') {
      sound.playError();
      return {
        success: false,
        message: `ALERTA: La serie ${targetTicket.serialNumber} está dada de baja. No se puede vender.`
      };
    }

    const activatedTicket: Ticket = {
      ...targetTicket,
      status: 'ACTIVADO',
      activatedAt: now,
      activatedByCashier: activeShift.cashierName,
      posPaymentMethod: paymentMethod
    };

    const updated = [...tickets];
    updated[targetIndex] = activatedTicket;
    setTickets(updated);

    setActiveShift(prev => ({
      ...prev,
      totalTicketsSold: prev.totalTicketsSold + 1,
      totalCashSales: paymentMethod === 'EFECTIVO' ? prev.totalCashSales + targetTicket.price : prev.totalCashSales,
      totalDigitalSales: paymentMethod !== 'EFECTIVO' ? prev.totalDigitalSales + targetTicket.price : prev.totalDigitalSales
    }));

    sound.playCashierSale();

    appendLedger(
      'TICKET_ACTIVATED',
      `Cajero: ${activeShift.cashierName}`,
      `Activación de serie física ${targetTicket.serialNumber} (${categories.find(c => c.id === targetTicket.categoryCode)?.name}). Cobro: S/. ${targetTicket.price.toFixed(2)}.`,
      targetTicket.serialNumber,
      targetTicket.batchId
    );

    return {
      success: true,
      message: `¡Boleto ${targetTicket.serialNumber} cobrado y activado! Habilitado para ingreso a puerta.`,
      activatedTicket
    };
  };

  // Shift Management
  const openShift = (cashierName: string, station: string, initialCash: number) => {
    const newShift: CashierShift = {
      id: `SHIFT-${Date.now()}`,
      cashierName,
      posStation: station,
      openedAt: new Date().toISOString(),
      initialCash,
      totalCashSales: 0,
      totalDigitalSales: 0,
      totalTicketsSold: 0,
      isActive: true
    };
    setActiveShift(newShift);
    appendLedger(
      'SHIFT_OPENED',
      `Cajero: ${cashierName}`,
      `Apertura de turno en ${station} con fondo inicial en efectivo de S/. ${initialCash.toFixed(2)}.`
    );
  };

  const closeShift = () => {
    appendLedger(
      'SHIFT_CLOSED',
      `Cajero: ${activeShift.cashierName}`,
      `Cierre de turno en ${activeShift.posStation}. Boletos vendidos: ${activeShift.totalTicketsSold}, Total Recaudado: S/. ${(activeShift.totalCashSales + activeShift.totalDigitalSales).toFixed(2)}.`
    );
    setActiveShift(prev => ({ ...prev, isActive: false, closedAt: new Date().toISOString() }));
  };

  // 5. Access Validator & Scanner with Strict Daytime Cut-off (17:00 hrs)
  const validateTicketByCodeOrSerial = (input: string): ScanValidationResult => {
    const cleanInput = input.trim();
    const now = new Date().toISOString();
    const gate = gates[0] || GATES_CONFIG[0];

    const found = tickets.find(t => 
      t.serialNumber.toLowerCase() === cleanInput.toLowerCase() ||
      t.cryptoHash.toLowerCase() === cleanInput.toLowerCase() ||
      t.shortHash.toLowerCase() === cleanInput.toLowerCase() ||
      cleanInput.toLowerCase().includes(t.serialNumber.toLowerCase()) ||
      cleanInput.toLowerCase().includes(t.shortHash.toLowerCase())
    );

    if (!found) {
      sound.playError();
      const res: ScanValidationResult = {
        isValid: false,
        code: 'NOT_FOUND',
        title: 'Boleto No Registrado',
        message: `El código "${cleanInput}" no existe en el sistema oficial de FEGASUR 2026.`,
        timestamp: now,
        gateId: gate.id
      };
      setLastScanResult(res);
      return res;
    }

    if (found.status === 'DADO_DE_BAJA') {
      sound.playError();
      const res: ScanValidationResult = {
        isValid: false,
        ticket: found,
        code: 'REVOKED',
        title: 'Boleto Dado de Baja / Inhabilitado',
        message: `ALERTA DE SEGURIDAD: Serie ${found.serialNumber} dada de baja. Motivo: "${found.revokedReason || 'Bloqueo preventivo'}". Acceso denegado.`,
        timestamp: now,
        gateId: gate.id
      };
      setLastScanResult(res);
      return res;
    }

    if (found.status === 'PRE_EMITIDO') {
      sound.playError();
      const res: ScanValidationResult = {
        isValid: false,
        ticket: found,
        code: 'NOT_ACTIVATED',
        title: 'Boleto No Activado (Sin Pago en Taquilla)',
        message: `El boleto físico ${found.serialNumber} no ha sido pagado ni activado en ventanilla de taquilla.`,
        timestamp: now,
        gateId: gate.id
      };
      setLastScanResult(res);
      return res;
    }

    if (found.status === 'INGRESADO') {
      sound.playError();
      const res: ScanValidationResult = {
        isValid: false,
        ticket: found,
        code: 'ALREADY_USED',
        title: 'Boleto Ya Utilizado',
        message: `La serie ${found.serialNumber} ya fue escaneada a las ${found.enteredAt ? new Date(found.enteredAt).toLocaleTimeString('es-PE') : 'horas previas'}. No se permite reingreso.`,
        timestamp: now,
        gateId: gate.id
      };
      setLastScanResult(res);
      return res;
    }

    // =========================================================================
    // REGLA DE NEGOCIO ESTRICTA DE HORARIOS (17:00 HRS)
    // =========================================================================
    // Si la hora actual >= 17:00 (Noche de Conciertos) y la entrada es Diurna (General o Niños)
    if (simulatedHour >= 17 && (found.categoryCode === 'GENERAL_FERIA' || found.categoryCode === 'PREFERENCIAL_FERIA')) {
      sound.playError();
      const res: ScanValidationResult = {
        isValid: false,
        ticket: found,
        code: 'EXPIRED_DAY_TIME',
        title: 'Entrada Diurna Expirada (Corte 17:00 hrs)',
        message: `Horario diurno finalizado. Este boleto "${found.categoryCode === 'GENERAL_FERIA' ? 'General Feria' : 'Niños/Preferencial'}" solo era válido hasta las 17:00 hrs. Para la noche de conciertos se requiere entrada de Concierto Estelar.`,
        timestamp: now,
        gateId: gate.id
      };
      setLastScanResult(res);
      return res;
    }

    // Si la hora actual < 17:00 (Feria Diurna) y se intenta usar una entrada exclusiva de Concierto Nocturno
    if (simulatedHour < 17 && found.categoryCode === 'CONCIERTO_NOCHE') {
      sound.playError();
      const res: ScanValidationResult = {
        isValid: false,
        ticket: found,
        code: 'NIGHT_ONLY_TICKET',
        title: 'Entrada Válida Solo en Horario Nocturno',
        message: `Este boleto es para el Concierto Nocturno y es válido únicamente a partir de las 17:00 hrs. Aún no inicia el horario del evento nocturno.`,
        timestamp: now,
        gateId: gate.id
      };
      setLastScanResult(res);
      return res;
    }

    // Acceso Válido
    sound.playSuccess();
    
    setTickets(prev => prev.map(t => {
      if (t.id === found.id) {
        return {
          ...t,
          status: 'INGRESADO',
          enteredAt: now,
          enteredGate: gate.name,
          enteredByOperator: 'Controlador de Puerta'
        };
      }
      return t;
    }));

    setGates(prev => prev.map(g => {
      if (g.id === gate.id) {
        return { ...g, totalEntries: g.totalEntries + 1, lastEntryAt: now };
      }
      return g;
    }));

    // Actualizar tráfico por hora
    setHourlyTraffic(prev => prev.map(h => {
      if (h.hourNum === simulatedHour) {
        const isGen = found.categoryCode === 'GENERAL_FERIA' ? 1 : 0;
        const isPref = found.categoryCode === 'PREFERENCIAL_FERIA' ? 1 : 0;
        const isInv = found.categoryCode === 'AUTORIDAD_INVITACION' ? 1 : 0;
        const isConc = found.categoryCode === 'CONCIERTO_NOCHE' ? 1 : 0;
        return {
          ...h,
          general: h.general + isGen,
          preferencial: h.preferencial + isPref,
          invitados: h.invitados + isInv,
          concierto: h.concierto + isConc,
          total: h.total + 1
        };
      }
      return h;
    }));

    const cat = categories.find(c => c.id === found.categoryCode);
    const authNote = found.isInvitation ? ` — AUTORIDAD: ${found.recipientName} (${found.recipientInstitution})` : '';

    appendLedger(
      'TICKET_CONSUMED',
      'Puerta Principal FEGASUR',
      `Acceso permitido a serie ${found.serialNumber} (${cat?.name}${authNote}).`,
      found.serialNumber,
      found.batchId
    );

    const successRes: ScanValidationResult = {
      isValid: true,
      ticket: { ...found, status: 'INGRESADO', enteredAt: now, enteredGate: gate.name },
      code: 'ACCESS_GRANTED',
      title: found.isInvitation ? '¡Bienvenido(a) Autoridad de Honor!' : 'Acceso Autorizado',
      message: found.isInvitation
        ? `Pase de Honor validado para: ${found.recipientName} (${found.recipientInstitution}).`
        : `¡Bienvenido(a) a FEGASUR 2026! Serie ${found.serialNumber} verificada correctamente.`,
      timestamp: now,
      gateId: gate.id
    };

    setLastScanResult(successRes);
    return successRes;
  };

  const clearLastScan = () => setLastScanResult(null);

  // Computed Metrics
  const ticketsByStatus = {
    preEmitidos: tickets.filter(t => t.status === 'PRE_EMITIDO').length,
    activados: tickets.filter(t => t.status === 'ACTIVADO').length,
    ingresados: tickets.filter(t => t.status === 'INGRESADO').length,
    dadosDeBaja: tickets.filter(t => t.status === 'DADO_DE_BAJA').length
  };

  const totalCapacity = 8500;
  const currentInside = ticketsByStatus.ingresados;
  const totalRevenue = tickets
    .filter(t => t.status === 'ACTIVADO' || t.status === 'INGRESADO')
    .reduce((sum, t) => sum + t.price, 0);

  const currentRoleConfig = ROLE_CONFIGS[currentUserRole] || ROLE_CONFIGS.ADMIN;

  return (
    <FegasurContext.Provider
      value={{
        isAuthenticated,
        currentUser,
        login,
        logout,
        currentUserRole,
        setCurrentUserRole,
        currentRoleConfig,
        simulatedHour,
        setSimulatedHour,
        isNightShiftActive,
        currentTimeString,
        categories,
        updateCategoryPrice,
        activeModule,
        setActiveModule,
        tickets,
        generateBatch,
        issueAuthorityInvitation,
        revokeTicket,
        activeShift,
        openShift,
        closeShift,
        processSale,
        activateTicketByBarcodeScan,
        gates,
        selectedGateId,
        setSelectedGateId,
        lastScanResult,
        validateTicketByCodeOrSerial,
        clearLastScan,
        hourlyTraffic,
        dailyTraffic,
        ledger,
        physicalBatches,
        registerPhysicalRange,
        totalCapacity,
        currentInside,
        totalRevenue,
        ticketsByStatus
      }}
    >
      {children}
    </FegasurContext.Provider>
  );
};

export function useFegasur() {
  const context = useContext(FegasurContext);
  if (!context) {
    throw new Error('useFegasur must be used within a FegasurProvider');
  }
  return context;
}
