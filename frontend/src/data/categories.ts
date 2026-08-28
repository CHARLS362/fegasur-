import { TicketCategory, Gate } from '../types';

export const TICKET_CATEGORIES: TicketCategory[] = [
  {
    id: 'VIP_GANADERO',
    name: 'VIP Ganadero & Jueces',
    shortName: 'VIP Ganadero',
    price: 35.00,
    colorScheme: {
      primary: '#d97706', // Gold / Amber
      border: '#f59e0b',
      badgeBg: 'bg-amber-950/80',
      badgeText: 'text-amber-300 border-amber-500/30',
      accent: 'from-amber-600 to-yellow-500'
    },
    allowedGates: ['GATE_01', 'GATE_02', 'GATE_03'],
    sectorName: 'Ring Principal & Tribuna Preferencial',
    description: 'Acceso total al Ring de Juzgamiento, Ruedo Central, Stands Agroindustriales y Zona VIP.'
  },
  {
    id: 'GENERAL_ADULTO',
    name: 'Entrada General Adulto',
    shortName: 'General',
    price: 15.00,
    colorScheme: {
      primary: '#059669', // Emerald Green
      border: '#10b981',
      badgeBg: 'bg-emerald-950/80',
      badgeText: 'text-emerald-300 border-emerald-500/30',
      accent: 'from-emerald-700 to-teal-500'
    },
    allowedGates: ['GATE_01', 'GATE_02'],
    sectorName: 'Campo Ferial Completo & Galería Artesanal',
    description: 'Acceso a exposición ganadera, pabellones comerciales, juzgamientos y patio gastronómico.'
  },
  {
    id: 'NINOS_ADULTO_MAYOR',
    name: 'Niños / Adulto Mayor / Conadis',
    shortName: 'Niños / Adulto Mayor',
    price: 8.00,
    colorScheme: {
      primary: '#0284c7', // Sky Blue
      border: '#38bdf8',
      badgeBg: 'bg-sky-950/80',
      badgeText: 'text-sky-300 border-sky-500/30',
      accent: 'from-sky-700 to-cyan-500'
    },
    allowedGates: ['GATE_01', 'GATE_02'],
    sectorName: 'Zona Familiar, Granja Interactiva & Pabellones',
    description: 'Tarifa preferencial con acreditación para menores de 12 años y personas mayores de 65 años.'
  },
  {
    id: 'VEHICULAR_RUEDO',
    name: 'Pase Vehicular & Transporte Ganadero',
    shortName: 'Vehicular / Ruedo',
    price: 25.00,
    colorScheme: {
      primary: '#c026d3', // Andean Fuchsia / Purple
      border: '#e879f9',
      badgeBg: 'bg-fuchsia-950/80',
      badgeText: 'text-fuchsia-300 border-fuchsia-500/30',
      accent: 'from-purple-800 to-fuchsia-600'
    },
    allowedGates: ['GATE_03'],
    sectorName: 'Estacionamiento Oficial & Patio de Descarga',
    description: 'Acceso de vehículo liviano o camión ganadero a zona de descarga y aparcamiento controlado.'
  },
  {
    id: 'DELEGACION_EXTERIOR',
    name: 'Delegación Internacional & Expositores',
    shortName: 'Delegación Exterior',
    price: 50.00,
    colorScheme: {
      primary: '#dc2626', // Crimson / Red
      border: '#f87171',
      badgeBg: 'bg-rose-950/80',
      badgeText: 'text-rose-300 border-rose-500/30',
      accent: 'from-rose-800 to-red-600'
    },
    allowedGates: ['GATE_01', 'GATE_02', 'GATE_03'],
    sectorName: 'Pabellón Internacional & Centro de Convenciones',
    description: 'Pase multientrada para delegaciones técnicas de Bolivia, Argentina, Brasil y regiones invitadas.'
  }
];

export const GATES_CONFIG: Gate[] = [
  {
    id: 'GATE_01',
    name: 'Puerta 01 — Acceso Principal Juliaca',
    location: 'Av. Circunvalación / Campo Ferial',
    allowedCategories: ['VIP_GANADERO', 'GENERAL_ADULTO', 'NINOS_ADULTO_MAYOR', 'DELEGACION_EXTERIOR'],
    totalEntries: 245,
    status: 'OPERATIVA'
  },
  {
    id: 'GATE_02',
    name: 'Puerta 02 — Anillo Ganadero & Artesanal',
    location: 'Acceso Posterior / Zona de Estabulación',
    allowedCategories: ['VIP_GANADERO', 'GENERAL_ADULTO', 'NINOS_ADULTO_MAYOR', 'DELEGACION_EXTERIOR'],
    totalEntries: 180,
    status: 'OPERATIVA'
  },
  {
    id: 'GATE_03',
    name: 'Puerta 03 — Ruedo & Acceso Vehicular',
    location: 'Portón Norte / Zona de Descarga de Ganado',
    allowedCategories: ['VIP_GANADERO', 'VEHICULAR_RUEDO', 'DELEGACION_EXTERIOR'],
    totalEntries: 64,
    status: 'OPERATIVA'
  }
];
