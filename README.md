# 🎟️ FEGASUR 2026 - Sistema de Gestión de Entradas, Control de Acceso y POS

Sistema integral de venta, emisión de entradas seguras, validación de accesos en tiempo real y libro contable diseñado para la **Feria Ganadera del Sur (FEGASUR 2026)**.

---

## 🚀 Características Principales

- **💻 Terminal POS de Boletería:** Venta rápida de entradas generales, preferenciales, cortesías y stickers de seguridad con cálculo automático de totales, vuelto y emisión instantánea.
- **🛡️ Control de Accesos:** Validación de entradas y pulseras/stickers mediante escaneo de códigos QR y códigos de barra con retroalimentación sonora y visual anti-fraude.
- **📊 Dashboard Ejecutivo en Tiempo Real:** Métricas de aforo, ingresos por categoría, transacciones por hora y estado de puntos de acceso.
- **📈 Libro Contable y Arqueo de Caja:** Registro pormenorizado de transacciones, desglose por método de pago (Efectivo, Yape, Plin, Tarjeta), filtros de auditoría y cierre de caja.
- **🎨 Diseñador e Impresión de Tickets:** Plantillas de tickets horizontales y stickers de seguridad con códigos de barra/QR listos para impresoras térmicas e inyección.
- **✉️ Módulo de Invitaciones y Pases Especiales:** Gestión de cortesías, pases de prensa, expositores y delegaciones oficiales con cupos controlados.
- **🔐 Control de Acceso por Roles (RBAC):** Autenticación y permisos diferenciados (Administrador, Cajero, Validador de Acceso, Supervisor).

---

## 🛠️ Stack Tecnológico

- **Frontend:** [React 18](https://react.dev/), [TypeScript](https://www.typescriptlang.org/), [Vite](https://vitejs.dev/)
- **Estilos y UI:** [Tailwind CSS](https://tailwindcss.com/), [Lucide React Icons](https://lucide.dev/)
- **Estado Global & Sonidos:** React Context API, Web Audio API (efectos de validación)
- **Generación de Códigos:** `qrcode.react`, `react-barcode`, `jsbarcode`
- **Impresión:** `react-to-print` para compatibilidad con impresoras térmicas de tickets y etiquetas

---

## 📂 Estructura del Proyecto

```text
fegasur/
├── frontend/                     # Aplicación SPA en React + Vite + TypeScript
│   ├── src/
│   │   ├── components/           # Componentes modulares (POS, Access, Ledger, Auth, etc.)
│   │   ├── context/              # Contexto global de estado (FegasurContext)
│   │   ├── data/                 # Datos iniciales y categorías de entradas
│   │   ├── types/                # Definiciones de TypeScript e interfaces
│   │   └── utils/                # Utilidades de formato, sonido y helpers
│   ├── package.json
│   ├── tailwind.config.js
│   └── vite.config.ts
├── ESPECIFICACION_BACKEND_API_FEGASUR_2026.md   # Especificación técnica de endpoints y BD
├── PRESUPUESTO_INFRAESTRUCTURA_FEGASUR_2026.md   # Estimación de costos e infraestructura
├── PROPUESTA_INTEGRAL_CASOS_DE_USO_FEGASUR_2026.md # Casos de uso y arquitectura técnica
└── README.md
```

---

## ⚡ Instalación y Puesta en Marcha

### Prerrequisitos
- **Node.js** v18 o superior
- **npm** v9 o superior

### Pasos de ejecución

1. Clonar el repositorio:
   ```bash
   git clone https://github.com/CHARLS362/fegasur-.git
   cd fegasur
   ```

2. Ingresar a la carpeta del frontend e instalar dependencias:
   ```bash
   cd frontend
   npm install
   ```

3. Iniciar el servidor de desarrollo:
   ```bash
   npm run dev
   ```

4. Abrir en tu navegador web:
   ```
   http://localhost:5173
   ```

---

## 📑 Documentación Técnica Adicional

Para más detalles sobre la arquitectura backend, infraestructura y diseño del sistema, consulta los siguientes documentos incluidos en el repositorio:
- [Especificación de Backend y API](ESPECIFICACION_BACKEND_API_FEGASUR_2026.md)
- [Presupuesto e Infraestructura Cloud/Local](PRESUPUESTO_INFRAESTRUCTURA_FEGASUR_2026.md)
- [Propuesta Integral y Casos de Uso](PROPUESTA_INTEGRAL_CASOS_DE_USO_FEGASUR_2026.md)

---

## 📄 Licencia

Este proyecto está desarrollado para la **Feria Ganadera del Sur - FEGASUR 2026**. Todos los derechos reservados.
