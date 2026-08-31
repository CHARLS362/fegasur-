import { TicketCategory, Gate, HourlyTrafficData, DailyTrafficData } from '../types';

export const TICKET_CATEGORIES: TicketCategory[] = [
  {
    id: 'GENERAL_FERIA',
    name: 'Entrada General Feria (Diurna)',
    shortName: 'General Feria',
    price: 15.00,
    colorScheme: {
      primary: '#059669', // Emerald
      border: '#34d399',
      badgeBg: 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30',
      badgeText: 'text-emerald-300',
      accent: 'from-emerald-600 to-teal-500',
      glow: 'rgba(16, 185, 129, 0.4)'
    },
    allowedGates: ['GATE_01'],
    sectorName: 'Campo Ferial, Ring de Juzgamiento & Pabellones',
    description: 'Acceso a la feria de exposición ganadera y comercial. Válido desde apertura hasta las 17:00 hrs.',
    validSchedule: 'DIURNO_HASTA_17',
    validFromTime: '08:00',
    validToTime: '17:00',
    isInvitation: false
  },
  {
    id: 'PREFERENCIAL_FERIA',
    name: 'Niños / CONADIS / Adulto Mayor',
    shortName: 'Niños & Preferencial',
    price: 8.00,
    colorScheme: {
      primary: '#0284c7', // Sky Blue
      border: '#38bdf8',
      badgeBg: 'bg-sky-500/20 text-sky-300 border border-sky-500/30',
      badgeText: 'text-sky-300',
      accent: 'from-sky-600 to-cyan-500',
      glow: 'rgba(56, 189, 248, 0.4)'
    },
    allowedGates: ['GATE_01'],
    sectorName: 'Zona Familiar, Granja & Stands Comerciales',
    description: 'Tarifa preferencial con acreditación para niños y personas con discapacidad/adulto mayor. Válido hasta las 17:00 hrs.',
    validSchedule: 'DIURNO_HASTA_17',
    validFromTime: '08:00',
    validToTime: '17:00',
    isInvitation: false
  },
  {
    id: 'AUTORIDAD_INVITACION',
    name: 'Pase de Invitación — Autoridades (Honor)',
    shortName: 'Invitación Autoridad',
    price: 0.00,
    colorScheme: {
      primary: '#d97706', // Gold / Amber
      border: '#fbbf24',
      badgeBg: 'bg-amber-500/25 text-amber-200 border border-amber-400/50 shadow-[0_0_12px_rgba(245,158,11,0.3)]',
      badgeText: 'text-amber-300',
      accent: 'from-amber-500 to-yellow-400',
      glow: 'rgba(245, 158, 11, 0.6)'
    },
    allowedGates: ['GATE_01'],
    sectorName: 'Tribuna Oficial, Ring Principal & Protocolo',
    description: 'Pase oficial de cortesía para autoridades municipales, ministeriales, dirigentes y prensa acreditada. Costo S/. 0.00.',
    validSchedule: 'TODO_HORARIO',
    validFromTime: '08:00',
    validToTime: '23:59',
    isInvitation: true
  },
  {
    id: 'CONCIERTO_NOCHE',
    name: 'Concierto Estelar (Evento Nocturno)',
    shortName: 'Concierto Noche',
    price: 30.00,
    colorScheme: {
      primary: '#af52de', // iOS Purple / Magenta
      border: '#c084fc',
      badgeBg: 'bg-purple-500/20 text-purple-300 border border-purple-500/30',
      badgeText: 'text-purple-300',
      accent: 'from-purple-600 to-pink-500',
      glow: 'rgba(175, 82, 222, 0.5)'
    },
    allowedGates: ['GATE_01'],
    sectorName: 'Explanada Principal de Conciertos & Escenario',
    description: 'Boleto exclusivo para presentaciones musicales nocturnas. Válido a partir de las 17:00 hrs en adelante. Las entradas de feria diurna no son válidas.',
    validSchedule: 'NOCHE_CONCIERTO',
    validFromTime: '17:00',
    validToTime: '23:59',
    isInvitation: false
  }
];

export const GATES_CONFIG: Gate[] = [
  {
    id: 'GATE_01',
    name: 'Puerta Principal de Ingreso — Acceso Unificado FEGASUR',
    location: 'Av. Circunvalación / Explanada Central Juliaca',
    allowedCategories: ['GENERAL_FERIA', 'PREFERENCIAL_FERIA', 'AUTORIDAD_INVITACION', 'CONCIERTO_NOCHE'],
    totalEntries: 642,
    status: 'OPERATIVA'
  }
];

// Datos históricos para gráfica de picos por hora
export const INITIAL_HOURLY_TRAFFIC: HourlyTrafficData[] = [
  { hourLabel: '08:00', hourNum: 8, general: 15, preferencial: 8, invitados: 12, concierto: 0, total: 35, isNightShift: false },
  { hourLabel: '09:00', hourNum: 9, general: 42, preferencial: 18, invitados: 20, concierto: 0, total: 80, isNightShift: false },
  { hourLabel: '10:00', hourNum: 10, general: 78, preferencial: 35, invitados: 28, concierto: 0, total: 141, isNightShift: false },
  { hourLabel: '11:00', hourNum: 11, general: 120, preferencial: 54, invitados: 18, concierto: 0, total: 192, isNightShift: false },
  { hourLabel: '12:00', hourNum: 12, general: 145, preferencial: 68, invitados: 14, concierto: 0, total: 227, isNightShift: false }, // Pico diurno mediodía
  { hourLabel: '13:00', hourNum: 13, general: 110, preferencial: 45, invitados: 8, concierto: 0, total: 163, isNightShift: false },
  { hourLabel: '14:00', hourNum: 14, general: 130, preferencial: 60, invitados: 15, concierto: 0, total: 205, isNightShift: false },
  { hourLabel: '15:00', hourNum: 15, general: 165, preferencial: 72, invitados: 22, concierto: 0, total: 259, isNightShift: false }, // Pico diurno tarde
  { hourLabel: '16:00', hourNum: 16, general: 140, preferencial: 48, invitados: 10, concierto: 0, total: 198, isNightShift: false }, // Cierre de feria diurna
  { hourLabel: '17:00', hourNum: 17, general: 0, preferencial: 0, invitados: 5, concierto: 95, total: 100, isNightShift: true },  // Corte y apertura concierto
  { hourLabel: '18:00', hourNum: 18, general: 0, preferencial: 0, invitados: 8, concierto: 210, total: 218, isNightShift: true },
  { hourLabel: '19:00', hourNum: 19, general: 0, preferencial: 0, invitados: 12, concierto: 340, total: 352, isNightShift: true }, // Pico concierto noche
  { hourLabel: '20:00', hourNum: 20, general: 0, preferencial: 0, invitados: 6, concierto: 380, total: 386, isNightShift: true },
  { hourLabel: '21:00', hourNum: 21, general: 0, preferencial: 0, invitados: 2, concierto: 190, total: 192, isNightShift: true },
  { hourLabel: '22:00', hourNum: 22, general: 0, preferencial: 0, invitados: 0, concierto: 65, total: 65, isNightShift: true }
];

// Datos históricos para gráfica de afluencia por días de feria
export const INITIAL_DAILY_TRAFFIC: DailyTrafficData[] = [
  { dayName: 'Lun 24', dateStr: '24 Ago', entries: 1240, generalCount: 680, preferencialCount: 320, invitadosCount: 120, conciertoCount: 120, isToday: false },
  { dayName: 'Mar 25', dateStr: '25 Ago', entries: 1480, generalCount: 810, preferencialCount: 390, invitadosCount: 90, conciertoCount: 190, isToday: false },
  { dayName: 'Mié 26', dateStr: '26 Ago', entries: 1920, generalCount: 990, preferencialCount: 460, invitadosCount: 140, conciertoCount: 330, isToday: false },
  { dayName: 'Jue 27', dateStr: '27 Ago', entries: 2350, generalCount: 1180, preferencialCount: 520, invitadosCount: 110, conciertoCount: 540, isToday: false },
  { dayName: 'Vie 28 (Hoy)', dateStr: '28 Ago', entries: 2814, generalCount: 1350, preferencialCount: 620, invitadosCount: 164, conciertoCount: 680, isToday: true },
  { dayName: 'Sáb 29', dateStr: '29 Ago', entries: 4200, generalCount: 1900, preferencialCount: 850, invitadosCount: 200, conciertoCount: 1250, isToday: false },
  { dayName: 'Dom 30', dateStr: '30 Ago', entries: 4950, generalCount: 2200, preferencialCount: 950, invitadosCount: 180, conciertoCount: 1620, isToday: false }
];
