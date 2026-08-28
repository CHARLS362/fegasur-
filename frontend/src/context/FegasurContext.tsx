import React, { createContext, useContext, useState, useEffect } from 'react';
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
  RoleConfig,
  TicketCategory
} from '../types';
import { TICKET_CATEGORIES as initialCategories, GATES_CONFIG } from '../data/categories';
import { getInitialTickets, getInitialLedger, getInitialShift } from '../data/initialData';
import { generateBatchSerials, generateCryptoHash } from '../utils/crypto';
import { sound } from '../utils/sound';

export const ROLE_CONFIGS: Record<UserRole, RoleConfig> = {
  ADMIN: {
    id: 'ADMIN',
    name: 'Administrador General',
    tagline: 'Dirección Ferial • Lotes, Precios, Reportes y Analítica',
    badgeLabel: 'ADMINISTRADOR',
    allowedModules: ['DESIGNER', 'LEDGER', 'ACCESS', 'POS'],
    defaultModule: 'LEDGER'
  },
  CASHIER: {
    id: 'CASHIER',
    name: 'Vendedor de Tickets',
    tagline: 'Boletería • Cobro en Efectivo y Activación',
    badgeLabel: 'CAJERO / TAQUILLA',
    allowedModules: ['POS'],
    defaultModule: 'POS'
  },
  GATE_CONTROLLER: {
    id: 'GATE_CONTROLLER',
    name: 'Controlador de Puertas',
    tagline: 'Molinete y Aforo del Campo Ferial',
    badgeLabel: 'CONTROL DE ACCESO',
    allowedModules: ['ACCESS'],
    defaultModule: 'ACCESS'
  }
};

interface FegasurContextType {
  // Role-Based Access Control
  currentUserRole: UserRole;
  setCurrentUserRole: (role: UserRole) => void;
  currentRoleConfig: RoleConfig;

  // Categories & Pricing Management (Admin)
  categories: TicketCategory[];
  updateCategoryPrice: (categoryCode: TicketCategoryCode, newPrice: number) => void;

  // Navigation
  activeModule: SystemModule;
  setActiveModule: (module: SystemModule) => void;

  // Tickets
  tickets: Ticket[];
  generateBatch: (categoryCode: TicketCategoryCode, prefix: string, startNum: number, count: number) => void;
  revokeTicket: (serialNumber: string, reason: string, actor: string) => void;
  
  // POS & Cashier Barcode Activation Workflow (100% Cash Standard)
  activeShift: CashierShift;
  openShift: (cashierName: string, station: string, initialCash: number) => void;
  closeShift: () => void;
  processSale: (
    items: { categoryCode: TicketCategoryCode; quantity: number }[],
    paymentMethod: PaymentMethod,
    amountReceived: number
  ) => { success: boolean; activatedTickets: Ticket[]; change: number };
  
  // Direct Barcode Scan Activation for Pre-Existing Printed Tickets
  activateTicketByBarcodeScan: (
    scannedBarcodeOrSerial: string,
    categoryCode: TicketCategoryCode,
    paymentMethod: PaymentMethod,
    amountPaid: number
  ) => { success: boolean; message: string; activatedTicket?: Ticket };

  // Access Control & Scanner
  gates: Gate[];
  selectedGateId: string;
  setSelectedGateId: (gateId: string) => void;
  lastScanResult: ScanValidationResult | null;
  validateTicketByCodeOrSerial: (input: string) => ScanValidationResult;
  clearLastScan: () => void;

  // Ledger & Audits
  ledger: LedgerEntry[];
  
  // Statistics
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
  // Role State
  const [currentUserRole, setCurrentUserRoleState] = useState<UserRole>(() => {
    const saved = localStorage.getItem('fegasur_role_v3');
    return (saved as UserRole) || 'ADMIN';
  });

  const [activeModule, setActiveModule] = useState<SystemModule>(() => {
    const role = (localStorage.getItem('fegasur_role_v3') as UserRole) || 'ADMIN';
    return ROLE_CONFIGS[role]?.defaultModule || 'LEDGER';
  });

  const setCurrentUserRole = (role: UserRole) => {
    setCurrentUserRoleState(role);
    localStorage.setItem('fegasur_role_v3', role);
    const targetModule = ROLE_CONFIGS[role]?.defaultModule || 'POS';
    setActiveModule(targetModule);
  };

  // Categories & Pricing State
  const [categories, setCategories] = useState<TicketCategory[]>(() => {
    const saved = localStorage.getItem('fegasur_categories_v3');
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
      'SHIFT_OPENED', // general config action
      'Administrador General',
      `Actualización de tarifa para "${categoryCode}": Nuevo precio S/. ${newPrice.toFixed(2)}.`
    );
  };
  
  // Load state or fallback to initial seed
  const [tickets, setTickets] = useState<Ticket[]>(() => {
    const saved = localStorage.getItem('fegasur_tickets_v3');
    return saved ? JSON.parse(saved) : getInitialTickets();
  });

  const [ledger, setLedger] = useState<LedgerEntry[]>(() => {
    const saved = localStorage.getItem('fegasur_ledger_v3');
    return saved ? JSON.parse(saved) : getInitialLedger();
  });

  const [activeShift, setActiveShift] = useState<CashierShift>(() => {
    const saved = localStorage.getItem('fegasur_shift_v3');
    return saved ? JSON.parse(saved) : getInitialShift();
  });

  const [gates, setGates] = useState<Gate[]>(GATES_CONFIG);
  const [selectedGateId, setSelectedGateId] = useState<string>('GATE_01');
  const [lastScanResult, setLastScanResult] = useState<ScanValidationResult | null>(null);

  // Sync to local storage
  useEffect(() => {
    localStorage.setItem('fegasur_categories_v3', JSON.stringify(categories));
  }, [categories]);

  useEffect(() => {
    localStorage.setItem('fegasur_tickets_v3', JSON.stringify(tickets));
  }, [tickets]);

  useEffect(() => {
    localStorage.setItem('fegasur_ledger_v3', JSON.stringify(ledger));
  }, [ledger]);

  useEffect(() => {
    localStorage.setItem('fegasur_shift_v3', JSON.stringify(activeShift));
  }, [activeShift]);

  // Helper to add ledger entry
  const appendLedger = (
    action: LedgerEntry['action'],
    actor: string,
    details: string,
    serialNumber?: string,
    batchId?: string
  ) => {
    const previousHash = ledger.length > 0 ? ledger[ledger.length - 1].currentHash : '00000000000000000000000000000000';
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
    const batchId = `BATCH-${Date.now().toString().slice(-6)}-${categoryCode.slice(0, 3)}`;
    const items = generateBatchSerials(prefix, startNum, count);

    const newTickets: Ticket[] = items.map((item, idx) => ({
      id: `t-${Date.now()}-${idx}`,
      serialNumber: item.serialNumber,
      categoryCode,
      batchId,
      status: 'PRE_EMITIDO',
      price: category?.price || 15.0,
      cryptoHash: item.cryptoHash,
      shortHash: item.shortHash,
      createdAt: new Date().toISOString()
    }));

    setTickets(prev => [...newTickets, ...prev]);

    appendLedger(
      'BATCH_GENERATED',
      'Administrador de Lotes',
      `Emisión en lote de ${count} boletos físicos pre-existentes (${prefix}-${startNum.toString().padStart(5, '0')} al ${(startNum + count - 1).toString().padStart(5, '0')}) en estado PRE_EMITIDO. Categoría: ${category?.name}. Precio unitario: S/. ${category?.price.toFixed(2)}.`,
      undefined,
      batchId
    );
  };

  // 2. Revoke Ticket (Admin / Supervisor)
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
      `Baja de seguridad registrada para serie ${target.serialNumber}. Motivo: ${reason}.`,
      target.serialNumber,
      target.batchId
    );
  };

  // 3. Direct Barcode Scan Activation for Pre-Existing Printed Tickets (Boletería POS - Efectivo)
  const activateTicketByBarcodeScan = (
    scannedBarcodeOrSerial: string,
    categoryCode: TicketCategoryCode,
    paymentMethod: PaymentMethod = 'EFECTIVO',
    amountPaid: number
  ): { success: boolean; message: string; activatedTicket?: Ticket } => {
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
        message: `El código de barras / serie "${scannedBarcodeOrSerial}" no existe en los lotes pre-emitidos.`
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
        message: `El boleto ${targetTicket.serialNumber} ya fue consumido en puerta de ingreso.`
      };
    }

    if (targetTicket.status === 'DADO_DE_BAJA') {
      sound.playError();
      return {
        success: false,
        message: `ALERTA: La serie ${targetTicket.serialNumber} está dada de baja por robo/extravío. No se puede vender ni activar.`
      };
    }

    if (categoryCode && targetTicket.categoryCode !== categoryCode) {
      sound.playError();
      const catExpected = categories.find(c => c.id === categoryCode);
      const catActual = categories.find(c => c.id === targetTicket.categoryCode);
      return {
        success: false,
        message: `Discrepancia de categoría: El boleto físico escaneado es "${catActual?.name}", pero se está cobrando "${catExpected?.name}".`
      };
    }

    // ATOMIC ACTIVATION: PRE_EMITIDO -> ACTIVADO
    const activatedTicket: Ticket = {
      ...targetTicket,
      status: 'ACTIVADO',
      activatedAt: now,
      activatedByCashier: activeShift.cashierName,
      posPaymentMethod: 'EFECTIVO'
    };

    const updated = [...tickets];
    updated[targetIndex] = activatedTicket;
    setTickets(updated);

    setActiveShift(prev => ({
      ...prev,
      totalTicketsSold: prev.totalTicketsSold + 1,
      totalCashSales: prev.totalCashSales + targetTicket.price
    }));

    sound.playCashierSale();

    appendLedger(
      'TICKET_ACTIVATED',
      `Cajero: ${activeShift.cashierName} (${activeShift.posStation})`,
      `Cobro en efectivo y activación por escáner de barras: Serie física ${targetTicket.serialNumber} (${categories.find(c => c.id === targetTicket.categoryCode)?.name}). Cobrado: S/. ${targetTicket.price.toFixed(2)} en Efectivo.`,
      targetTicket.serialNumber,
      targetTicket.batchId
    );

    return {
      success: true,
      message: `¡Boleto ${targetTicket.serialNumber} cobrado en efectivo y activado exitosamente en tiempo real! Habilitado para ingreso a puerta.`,
      activatedTicket
    };
  };

  // 4. Multi-item POS Sale & Instant Activation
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

        if (existingIndex !== -1) {
          const t = updatedTickets[existingIndex];
          const activated: Ticket = {
            ...t,
            status: 'ACTIVADO',
            activatedAt: now,
            activatedByCashier: activeShift.cashierName,
            posPaymentMethod: 'EFECTIVO'
          };
          updatedTickets[existingIndex] = activated;
          activatedList.push(activated);
        } else {
          const countCat = updatedTickets.filter(t => t.categoryCode === item.categoryCode).length + 1;
          const prefix = `FEGA-2026-${item.categoryCode.slice(0, 3)}`;
          const serial = `${prefix}-${countCat.toString().padStart(5, '0')}`;
          const hash = generateCryptoHash(`FEGASUR2026:${serial}:KEY`);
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
            posPaymentMethod: 'EFECTIVO'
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
      totalCashSales: prev.totalCashSales + totalSale
    }));

    sound.playCashierSale();

    appendLedger(
      'TICKET_ACTIVATED',
      `Cajero: ${activeShift.cashierName} (${activeShift.posStation})`,
      `Cobro en efectivo de ${activatedList.length} boletos por un total de S/. ${totalSale.toFixed(2)}. Series activadas: ${activatedList.map(t => t.serialNumber).join(', ')}.`
    );

    const change = Math.max(0, amountReceived - totalSale);
    return { success: true, activatedTickets: activatedList, change };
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
      `Cierre y arqueo de turno en ${activeShift.posStation}. Total Boletos: ${activeShift.totalTicketsSold}, Efectivo total recaudado: S/. ${activeShift.totalCashSales.toFixed(2)}.`
    );
    setActiveShift(prev => ({ ...prev, isActive: false, closedAt: new Date().toISOString() }));
  };

  // 5. Access Validator & Scanner
  const validateTicketByCodeOrSerial = (input: string): ScanValidationResult => {
    const cleanInput = input.trim();
    const now = new Date().toISOString();
    const gate = gates.find(g => g.id === selectedGateId) || gates[0];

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
        message: `El código "${cleanInput}" no existe en la base de datos ferial de FEGASUR 2026.`,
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
        title: 'Boleto Inhabilitado / Dado de Baja',
        message: `ALERTA DE SEGURIDAD: Serie ${found.serialNumber} dada de baja. Motivo: "${found.revokedReason || 'Bloqueo preventivo'}". Acceso estrictamente prohibido.`,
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
        title: 'Boleto No Activado en Taquilla (Sin Pago)',
        message: `El boleto físico ${found.serialNumber} está en estado PRE_EMITIDO (sin vender). No fue cobrado en efectivo en taquilla. Acceso denegado.`,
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
        title: 'Boleto Ya Consumido (Reingreso No Permitido)',
        message: `La serie ${found.serialNumber} ya fue utilizada para ingresar a las ${found.enteredAt ? new Date(found.enteredAt).toLocaleTimeString('es-PE') : 'horas previas'} por ${found.enteredGate || 'otra puerta'}.`,
        timestamp: now,
        gateId: gate.id
      };
      setLastScanResult(res);
      return res;
    }

    const cat = categories.find(c => c.id === found.categoryCode);
    if (cat && !cat.allowedGates.includes(gate.id)) {
      sound.playError();
      const res: ScanValidationResult = {
        isValid: false,
        ticket: found,
        code: 'WRONG_GATE',
        title: 'Puerta No Asignada a Categoría',
        message: `La categoría "${cat.name}" no está autorizada para ingresar por ${gate.name}.`,
        timestamp: now,
        gateId: gate.id
      };
      setLastScanResult(res);
      return res;
    }

    sound.playSuccess();
    
    setTickets(prev => prev.map(t => {
      if (t.id === found.id) {
        return {
          ...t,
          status: 'INGRESADO',
          enteredAt: now,
          enteredGate: gate.name,
          enteredByOperator: 'Controlador de Turno'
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

    appendLedger(
      'TICKET_CONSUMED',
      `Validador: ${gate.name}`,
      `Acceso concedido a serie física activada ${found.serialNumber} (${cat?.name}).`,
      found.serialNumber,
      found.batchId
    );

    const successRes: ScanValidationResult = {
      isValid: true,
      ticket: { ...found, status: 'INGRESADO', enteredAt: now, enteredGate: gate.name },
      code: 'ACCESS_GRANTED',
      title: 'Acceso Oficial Autorizado',
      message: `¡Bienvenido a FEGASUR 2026! Serie ${found.serialNumber} verificada con éxito.`,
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
        currentUserRole,
        setCurrentUserRole,
        currentRoleConfig,
        categories,
        updateCategoryPrice,
        activeModule,
        setActiveModule,
        tickets,
        generateBatch,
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
        ledger,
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
