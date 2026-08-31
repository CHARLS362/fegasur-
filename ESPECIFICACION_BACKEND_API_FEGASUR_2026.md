# 🏛️ ESPECIFICACIÓN TÉCNICA DE ARQUITECTURA DE DATOS & API RESTful EMPRESARIAL
## **SISTEMA INTEGRAL DE BOLETAJE, CONTROL DE ACCESOS Y FINANZAS — FEGASUR 2026**
**Versión:** 2.0.0 (Enterprise Production Spec)  
**Entorno:** Backend RESTful + WebSocket Streaming + PostgreSQL + Redis  
**Estándar de Seguridad:** JWT Bearer + RBAC + Criptografía HMAC-SHA256  

---

## 1. 🏗️ ARQUITECTURA GENERAL DEL BACKEND

```
┌─────────────────────────────────────────────────────────────────────────────┐
│                          CLIENTES FRONTEND                                  │
│  [ Dashboard Web ]   [ Terminal POS Taquilla ]   [ Validador Puerta PDA/Web ]
└───────────────────────┬──────────────────────────────────┬──────────────────┘
                        │ HTTPS (REST API)                 │ WSS (WebSockets)
                        ▼                                  ▼
┌─────────────────────────────────────────────────────────────────────────────┐
│                      API GATEWAY / LOAD BALANCER                            │
│           • Rate Limiting (1,000 req/min en POS, 2,500 req/min en Puertas)   │
│           • JWT Authentication & Role-Based Access Control (RBAC)            │
└──────────────────────────────────────┬──────────────────────────────────────┘
                                       │
                        ┌──────────────┴──────────────┐
                        ▼                             ▼
┌────────────────────────────────────────┐ ┌──────────────────────────────────┐
│         CORE RESTful SERVICES          │ │      REAL-TIME STREAMING (WSS)   │
│ • Auth & User Roles Service            │ │ • Live Capacity / Aforo Engine   │
│ • Ticket Generation & Batch Engine     │ │ • Gate Scan Broadcast Engine     │
│ • POS Cashier & Shift Service          │ │ • Financial Ledger Streamer      │
│ • Access Validation Engine (< 50ms)    │ └────────────────┬─────────────────┘
│ • Immutable Financial Ledger Service   │                  │
└───────────────────┬────────────────────┘                  │
                    │                                       │
                    ▼                                       ▼
┌────────────────────────────────────────┐ ┌──────────────────────────────────┐
│      PERSISTENCIA RELACIONAL           │ │      IN-MEMORY CACHE & STREAMS   │
│      PostgreSQL 16 (ACID)              │ │      Redis 7 Cluster             │
│ • Esquema relacional estricto          │ │ • Aforo en tiempo real (INCR/DECR│
│ • Foreign Keys & Constraints           │ │ • Blacklist de tokens escaneados │
│ • Índices en serialNumber y hash       │ │ • Idempotencia en cobros POS     │
└────────────────────────────────────────┘ └──────────────────────────────────┘
```

## 2. 📋 CONVENCIONES DE NOMENCLATURA & ESTÁNDARES RESTful

### 2.1 Reglas de Nomenclatura del Sistema
* **URL Base:** `https://api.fegasur2026.pe/api/v1`
* **Recursos en Plural:** `/tickets`, `/invitations`, `/cashier-shifts`, `/gates`, `/ledger`.
* **Convención de Casos:**
  * **Rutas / URIs:** `kebab-case` en minúsculas (ej. `/api/v1/pos/activate-preprinted`).
  * **Cuerpo de Solicitud y Respuesta (JSON):** `camelCase` estricto (ej. `serialNumber`, `cryptoHash`, `validSchedule`, `paymentMethod`).
  * **Nombres de Tablas y Columnas SQL:** `snake_case` (ej. `serial_number`, `valid_schedule`, `payment_method`).
  * **Valores de Enumeraciones (ENUMs):** `UPPER_SNAKE_CASE` (ej. `PRE_EMITIDO`, `ACTIVADO`, `INGRESADO`, `DADO_DE_BAJA`, `EFECTIVO`, `YAPE_PLIN`).
* **Formatos de Datos Estándar:**
  * **Fechas y Horas:** Formato estricto **ISO 8601 UTC** (`YYYY-MM-DDTHH:mm:ss.sssZ`).
  * **Montos y Monedas:** Decimales en Soles Peruanos con 2 decimales (`NUMERIC(10, 2)` o `number` tipo float `25.00`).
  * **Identificadores:** UUID v4 estándar (`xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx`).

### 2.2 Formato Estándar de Envelope de Respuesta JSON

#### Respuesta Exitosa (`200 OK`, `201 Created`):
```json
{
  "success": true,
  "data": { ... },
  "message": "Operación ejecutada con éxito.",
  "timestamp": "2026-08-31T14:30:00.000Z"
}
```

#### Respuesta de Error (`4xx`, `5xx`):
```json
{
  "success": false,
  "error": {
    "code": "ALREADY_USED",
    "title": "Entrada Ya Utilizada",
    "message": "Este boleto ya fue consumido el 31/08/2026 a las 11:20:14 hrs.",
    "details": {
      "serialNumber": "FEGA-2026-GEN-00501",
      "enteredGate": "GATE-01-PRINCIPAL"
    }
  },
  "timestamp": "2026-08-31T14:30:00.000Z"
}
```

---

## 3. 🗺️ TABLA MAESTRA: CATÁLOGO DE RUTAS Y ENDPOINTS (API MATRIX)

| Método | Ruta / Endpoint | Módulo / Dominio | Rol Mínimo (RBAC) | Descripción Operativa | HTTP Éxito |
| :--- | :--- | :--- | :--- | :--- | :---: |
| **`POST`** | `/api/v1/auth/login` | Autenticación | `PÚBLICO` | Inicio de sesión, validación de credenciales y emisión de tokens JWT. | `200 OK` |
| **`POST`** | `/api/v1/auth/refresh` | Autenticación | `PÚBLICO` | Renovación de token de acceso mediante Refresh Token. | `200 OK` |
| **`GET`** | `/api/v1/auth/me` | Autenticación | `AUTENTICADO` | Obtiene el perfil, permisos y rol del usuario autenticado. | `200 OK` |
| **`POST`** | `/api/v1/auth/logout` | Autenticación | `AUTENTICADO` | Revoca el token actual e invalida la sesión activa. | `200 OK` |
| **`GET`** | `/api/v1/categories` | Tarifas | `AUTENTICADO` | Lista de categorías de entradas, precios oficiales y reglas de horario. | `200 OK` |
| **`PUT`** | `/api/v1/categories/:code/price` | Tarifas | `ADMIN` | Actualiza la tarifa oficial de una categoría de entrada. | `200 OK` |
| **`POST`** | `/api/v1/tickets/batches` | Lotes & Emisión | `ADMIN` | Generación correlativa de lote masivo con tokens HMAC-SHA256 (`PRE_EMITIDO`). | `201 Created` |
| **`GET`** | `/api/v1/tickets/batches` | Lotes & Emisión | `ADMIN` | Consulta y listado de lotes emitidos con estadísticas de activación. | `200 OK` |
| **`GET`** | `/api/v1/tickets` | Boletos | `ADMIN` / `CASHIER` | Consulta paginada y filtrado de boletos por estado, lote o serie. | `200 OK` |
| **`GET`** | `/api/v1/tickets/:serialNumber` | Boletos | `AUTENTICADO` | Detalle unitario, ciclo de vida y trazabilidad de un boleto por serie. | `200 OK` |
| **`PATCH`** | `/api/v1/tickets/:serialNumber/revoke` | Boletos | `ADMIN` | Anulación inmediata y bloqueo en puertas por extravío o reporte. | `200 OK` |
| **`POST`** | `/api/v1/invitations` | Cortesías | `ADMIN` | Emisión nominativa oficial de pases de honor para autoridades (S/ 0.00). | `201 Created` |
| **`GET`** | `/api/v1/invitations` | Cortesías | `ADMIN` | Listado y registro de invitaciones oficiales emitidas por institución/DNI. | `200 OK` |
| **`POST`** | `/api/v1/pos/shifts/open` | Taquilla POS | `CASHIER` | Apertura de turno de ventanilla con registro de fondo inicial de caja. | `201 Created` |
| **`POST`** | `/api/v1/pos/shifts/close` | Taquilla POS | `CASHIER` | Cierre de turno, cálculo de ventas en efectivo vs digital y arqueo ciego. | `200 OK` |
| **`GET`** | `/api/v1/pos/shifts/active` | Taquilla POS | `CASHIER` | Estado del turno activo del cajero, balance acumulado y total de boletos. | `200 OK` |
| **`POST`** | `/api/v1/pos/checkout` | Taquilla POS | `CASHIER` | Venta en ventanilla, cobro multicanal y activación correlativa instantánea. | `200 OK` |
| **`POST`** | `/api/v1/pos/activate-preprinted` | Taquilla POS | `CASHIER` | Activación individual de boleto preimpreso mediante lectura de código de barras. | `200 OK` |
| **`POST`** | `/api/v1/access/validate-scan` | Control Accesos | `GATE_CONTROLLER` | Validación de escaneo óptico en tiempo real (< 50ms) con reglas de horario. | `200 OK` / `4xx` |
| **`GET`** | `/api/v1/access/gates` | Control Accesos | `AUTENTICADO` | Monitoreo del estado, operatividad y afluencia por puerta de ingreso. | `200 OK` |
| **`GET`** | `/api/v1/access/current-capacity`| Control Accesos | `AUTENTICADO` | Conteo de personas dentro del recinto ferial y porcentaje de ocupación. | `200 OK` |
| **`GET`** | `/api/v1/analytics/overview` | Analítica | `ADMIN` | KPIs globales en tiempo real (Recaudación, Aforo, Conversión, Fraude). | `200 OK` |
| **`GET`** | `/api/v1/analytics/hourly-traffic`| Analítica | `ADMIN` | Serie temporal de afluencia por hora (Feria Diurna vs Concierto Noche). | `200 OK` |
| **`GET`** | `/api/v1/analytics/daily-traffic` | Analítica | `ADMIN` | Comparativa histórica de afluencia registrada en los 7 días de feria. | `200 OK` |
| **`GET`** | `/api/v1/analytics/payment-methods`| Analítica | `ADMIN` | Desglose porcentual y montos por canal de cobro (Efectivo, Yape, Tarjeta). | `200 OK` |
| **`GET`** | `/api/v1/ledger` | Libro Mayor | `ADMIN` | Historial inmutable de transacciones con encadenamiento de hashes SHA-256. | `200 OK` |
| **`GET`** | `/api/v1/ledger/verify-integrity`| Libro Mayor | `ADMIN` | Auditoría matemática que certifica que la cadena de bloques no fue alterada. | `200 OK` |
| **`GET`** | `/api/v1/ledger/export-excel` | Libro Mayor | `ADMIN` | Descarga de balance gerencial y auditoría en libro Excel (.xlsx). | `200 OK` |
| **`WSS`** | `/ws/live` | Streaming WSS | `AUTENTICADO` | Transmisión en tiempo real de eventos (`CAPACITY_UPDATED`, `SECURITY_ALERT`).| `101 Switching` |

---

## 4. 🗄️ MODELO DE DATOS Y ESQUEMA RELACIONAL (POSTGRESQL DDL)

### 4.1 Tabla: `users`
```sql
CREATE TYPE user_role_enum AS ENUM ('ADMIN', 'CASHIER', 'GATE_CONTROLLER');

CREATE TABLE users (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    username VARCHAR(50) UNIQUE NOT NULL,
    email VARCHAR(100) UNIQUE NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    full_name VARCHAR(100) NOT NULL,
    role user_role_enum NOT NULL DEFAULT 'CASHIER',
    is_active BOOLEAN NOT NULL DEFAULT TRUE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);
```

### 4.2 Tabla: `ticket_categories`
```sql
CREATE TYPE schedule_regime_enum AS ENUM ('DIURNO_HASTA_17', 'NOCHE_CONCIERTO', 'TODO_HORARIO');

CREATE TABLE ticket_categories (
    code VARCHAR(30) PRIMARY KEY, -- 'GENERAL_FERIA', 'PREFERENCIAL_FERIA', 'AUTORIDAD_INVITACION', 'CONCIERTO_NOCHE'
    name VARCHAR(100) NOT NULL,
    short_name VARCHAR(50) NOT NULL,
    price NUMERIC(10, 2) NOT NULL DEFAULT 0.00,
    valid_schedule schedule_regime_enum NOT NULL DEFAULT 'DIURNO_HASTA_17',
    valid_from_time TIME NOT NULL DEFAULT '08:00:00',
    valid_to_time TIME NOT NULL DEFAULT '17:00:00',
    is_invitation BOOLEAN NOT NULL DEFAULT FALSE,
    sector_name VARCHAR(50) NOT NULL DEFAULT 'General',
    description TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);
```

### 4.3 Tabla: `ticket_batches`
```sql
CREATE TABLE ticket_batches (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    batch_number VARCHAR(50) UNIQUE NOT NULL, -- e.g. 'LOTE-2026-GEN-001'
    category_code VARCHAR(30) NOT NULL REFERENCES ticket_categories(code),
    prefix VARCHAR(10) NOT NULL, -- e.g. 'GEN'
    start_number INTEGER NOT NULL,
    count INTEGER NOT NULL,
    generated_by UUID NOT NULL REFERENCES users(id),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);
```

### 4.4 Tabla: `tickets`
```sql
CREATE TYPE ticket_status_enum AS ENUM ('PRE_EMITIDO', 'ACTIVADO', 'INGRESADO', 'DADO_DE_BAJA');
CREATE TYPE payment_method_enum AS ENUM ('EFECTIVO', 'YAPE_PLIN', 'TARJETA_POS');

CREATE TABLE tickets (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    serial_number VARCHAR(50) UNIQUE NOT NULL, -- e.g. 'FEGA-2026-GEN-00501'
    category_code VARCHAR(30) NOT NULL REFERENCES ticket_categories(code),
    batch_id UUID REFERENCES ticket_batches(id),
    status ticket_status_enum NOT NULL DEFAULT 'PRE_EMITIDO',
    price NUMERIC(10, 2) NOT NULL DEFAULT 0.00,
    crypto_hash VARCHAR(64) NOT NULL, -- HMAC-SHA256 token
    short_hash VARCHAR(8) NOT NULL, -- Primeros 6-8 caracteres para validación manual
    valid_schedule schedule_regime_enum NOT NULL,
    
    -- Pases de cortesía nominativos
    is_invitation BOOLEAN DEFAULT FALSE,
    recipient_name VARCHAR(120),
    recipient_institution VARCHAR(150),
    recipient_dni VARCHAR(15),
    notes TEXT,

    -- Auditoría de Venta / Activación
    activated_at TIMESTAMP WITH TIME ZONE,
    activated_by UUID REFERENCES users(id),
    payment_method payment_method_enum,
    shift_id UUID,

    -- Auditoría de Ingreso en Puerta
    entered_at TIMESTAMP WITH TIME ZONE,
    entered_gate_id VARCHAR(30),
    entered_by UUID REFERENCES users(id),

    -- Auditoría de Anulación / Baja
    revoked_at TIMESTAMP WITH TIME ZONE,
    revoked_reason TEXT,
    revoked_by UUID REFERENCES users(id),

    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_tickets_serial ON tickets(serial_number);
CREATE INDEX idx_tickets_crypto_hash ON tickets(crypto_hash);
CREATE INDEX idx_tickets_status ON tickets(status);
```

### 4.5 Tabla: `cashier_shifts` (Turnos de Taquilla POS)
```sql
CREATE TABLE cashier_shifts (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    cashier_id UUID NOT NULL REFERENCES users(id),
    pos_station VARCHAR(50) NOT NULL, -- e.g. 'POS-01 (Puerta Principal)'
    opened_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    closed_at TIMESTAMP WITH TIME ZONE,
    initial_cash NUMERIC(10, 2) NOT NULL DEFAULT 0.00,
    total_cash_sales NUMERIC(10, 2) NOT NULL DEFAULT 0.00,
    total_digital_sales NUMERIC(10, 2) NOT NULL DEFAULT 0.00,
    total_tickets_sold INTEGER NOT NULL DEFAULT 0,
    is_active BOOLEAN NOT NULL DEFAULT TRUE
);
```

### 4.6 Tabla: `sales_transactions` (Comprobantes / Ventas)
```sql
CREATE TABLE sales_transactions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    receipt_number VARCHAR(50) UNIQUE NOT NULL, -- e.g. 'REC-2026-000142'
    shift_id UUID NOT NULL REFERENCES cashier_shifts(id),
    cashier_id UUID NOT NULL REFERENCES users(id),
    total_amount NUMERIC(10, 2) NOT NULL,
    payment_method payment_method_enum NOT NULL,
    amount_received NUMERIC(10, 2) NOT NULL,
    change_given NUMERIC(10, 2) NOT NULL DEFAULT 0.00,
    items JSONB NOT NULL, -- [{ serialNumber, categoryCode, price }]
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);
```

### 4.7 Tabla: `financial_ledger` (Libro Mayor Inmutable / Blockchain-like)
```sql
CREATE TYPE ledger_action_enum AS ENUM (
    'BATCH_GENERATED', 
    'INVITATION_ISSUED', 
    'TICKET_ACTIVATED', 
    'TICKET_CONSUMED', 
    'TICKET_REVOKED', 
    'SHIFT_OPENED', 
    'SHIFT_CLOSED'
);

CREATE TABLE financial_ledger (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    timestamp TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    action ledger_action_enum NOT NULL,
    actor VARCHAR(100) NOT NULL,
    serial_number VARCHAR(50),
    batch_id VARCHAR(50),
    details TEXT NOT NULL,
    previous_hash VARCHAR(64) NOT NULL,
    current_hash VARCHAR(64) NOT NULL
);

CREATE INDEX idx_ledger_timestamp ON financial_ledger(timestamp);
```

---

## 5. 🌐 ESPECIFICACIÓN COMPLETA DE ENDPOINTS RESTful (PAYLOADS & SCHEMAS)

### 5.1 MÓDULO: AUTENTICACIÓN & SESIÓN (`/api/v1/auth`)

#### `POST /api/v1/auth/login`
Inicia sesión y genera tokens JWT de acceso y refresco.
* **Headers:** `Content-Type: application/json`
* **Request Body:**
```json
{
  "username": "admin_fegasur",
  "password": "PasswordSegura2026!"
}
```
* **Response `200 OK`:**
```json
{
  "success": true,
  "data": {
    "accessToken": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
    "refreshToken": "d8f3b2a1-e4c5-4a6b-8c7d-9e0f1a2b3c4d",
    "expiresIn": 28800,
    "user": {
      "id": "a1b2c3d4-e5f6-7a8b-9c0d-1e2f3a4b5c6d",
      "username": "admin_fegasur",
      "fullName": "Comisión Organizadora FEGASUR",
      "role": "ADMIN"
    }
  }
}
```

---

### 5.2 MÓDULO: GESTIÓN DE LOTES Y BOLETOS (`/api/v1/tickets`)

#### `POST /api/v1/tickets/batches`
Genera un lote correlativo masivo con criptohashes HMAC-SHA256 (Estado inicial: `PRE_EMITIDO`).
* **Seguridad:** Requiere rol `ADMIN`.
* **Request Body:**
```json
{
  "categoryCode": "GENERAL_FERIA",
  "prefix": "GEN",
  "startNumber": 501,
  "count": 500
}
```
* **Response `201 Created`:**
```json
{
  "success": true,
  "data": {
    "batchId": "b1c2d3e4-f5a6-7b8c-9d0e-1f2a3b4c5d6e",
    "batchNumber": "LOTE-2026-GEN-501-1000",
    "countGenerated": 500,
    "firstSerial": "FEGA-2026-GEN-00501",
    "lastSerial": "FEGA-2026-GEN-01000",
    "category": {
      "code": "GENERAL_FERIA",
      "name": "General Feria Diurna",
      "price": 10.00
    },
    "createdAt": "2026-08-31T14:30:00.000Z"
  }
}
```

#### `GET /api/v1/tickets`
Consulta y filtra boletos con paginación.
* **Query Params:** `status=ACTIVADO&categoryCode=GENERAL_FERIA&page=1&limit=50&search=00501`
* **Response `200 OK`:**
```json
{
  "success": true,
  "data": {
    "total": 1250,
    "page": 1,
    "limit": 50,
    "tickets": [
      {
        "id": "c1d2e3f4-a5b6-7c8d-9e0f-1a2b3c4d5e6f",
        "serialNumber": "FEGA-2026-GEN-00501",
        "categoryCode": "GENERAL_FERIA",
        "status": "ACTIVADO",
        "price": 10.00,
        "cryptoHash": "e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855",
        "shortHash": "E3B0C4",
        "validSchedule": "DIURNO_HASTA_17",
        "activatedAt": "2026-08-31T10:15:00.000Z",
        "paymentMethod": "YAPE_PLIN"
      }
    ]
  }
}
```

#### `PATCH /api/v1/tickets/:serialNumber/revoke`
Anula o da de baja un boleto reportado como perdido, robado o duplicado.
* **Request Body:**
```json
{
  "reason": "Boleto reportado como extraviado por el usuario con DNI 70123456"
}
```
* **Response `200 OK`:**
```json
{
  "success": true,
  "message": "Boleto dado de baja e invalidado en todos los puntos de control.",
  "data": {
    "serialNumber": "FEGA-2026-GEN-00501",
    "status": "DADO_DE_BAJA",
    "revokedAt": "2026-08-31T14:45:00.000Z",
    "revokedBy": "admin_fegasur"
  }
}
```

---

### 5.3 MÓDULO: PASES OFICIALES DE CORTESÍA (`/api/v1/invitations`)

#### `POST /api/v1/invitations`
Emite un pase nominativo oficial para autoridades o instituciones (Tarifa S/ 0.00, estado `ACTIVADO`).
* **Request Body:**
```json
{
  "recipientName": "Dr. Javier Quispe Mamani",
  "recipientInstitution": "Municipalidad Provincial de San Román",
  "recipientDni": "01234567",
  "notes": "Pase de honor para la inauguración oficial"
}
```
* **Response `201 Created`:**
```json
{
  "success": true,
  "data": {
    "serialNumber": "FEGA26-INV-0004",
    "status": "ACTIVADO",
    "price": 0.00,
    "isInvitation": true,
    "recipientName": "Dr. Javier Quispe Mamani",
    "recipientInstitution": "Municipalidad Provincial de San Román",
    "recipientDni": "01234567",
    "cryptoHash": "4a5b6c7d8e9f0a1b2c3d4e5f6a7b8c9d0e1f2a3b4c5d6e7f8a9b0c1d2e3f4a5b",
    "shortHash": "4A5B6C",
    "createdAt": "2026-08-31T14:48:00.000Z"
  }
}
```

---

### 5.4 MÓDULO: PUNTO DE VENTA (POS) & TURNOS (`/api/v1/pos`)

#### `POST /api/v1/pos/shifts/open`
Apertura de turno de caja con fondo inicial.
* **Request Body:**
```json
{
  "posStation": "POS-01 (Puerta Principal)",
  "initialCash": 200.00
}
```
* **Response `201 Created`:**
```json
{
  "success": true,
  "data": {
    "shiftId": "e1f2a3b4-c5d6-7e8f-9a0b-1c2d3e4f5a6b",
    "cashierName": "Carlos Mendoza",
    "posStation": "POS-01 (Puerta Principal)",
    "openedAt": "2026-08-31T08:00:00.000Z",
    "initialCash": 200.00,
    "isActive": true
  }
}
```

#### `POST /api/v1/pos/checkout`
Procesa la venta en taquilla, cobra en el método indicado y activa los boletos correlativos.
* **Request Body:**
```json
{
  "shiftId": "e1f2a3b4-c5d6-7e8f-9a0b-1c2d3e4f5a6b",
  "paymentMethod": "EFECTIVO",
  "amountReceived": 50.00,
  "items": [
    { "categoryCode": "GENERAL_FERIA", "quantity": 2 },
    { "categoryCode": "PREFERENCIAL_FERIA", "quantity": 1 }
  ]
}
```
* **Response `200 OK`:**
```json
{
  "success": true,
  "data": {
    "receiptNumber": "REC-2026-000143",
    "totalAmount": 25.00,
    "amountReceived": 50.00,
    "changeGiven": 25.00,
    "paymentMethod": "EFECTIVO",
    "timestamp": "2026-08-31T14:50:00.000Z",
    "activatedTickets": [
      {
        "serialNumber": "FEGA-2026-GEN-00502",
        "categoryCode": "GENERAL_FERIA",
        "price": 10.00,
        "cryptoHash": "7a8b9c0d1e2f3a4b5c6d7e8f9a0b1c2d3e4f5a6b7c8d9e0f1a2b3c4d5e6f7a8b"
      },
      {
        "serialNumber": "FEGA-2026-GEN-00503",
        "categoryCode": "GENERAL_FERIA",
        "price": 10.00,
        "cryptoHash": "8b9c0d1e2f3a4b5c6d7e8f9a0b1c2d3e4f5a6b7c8d9e0f1a2b3c4d5e6f7a8b9c"
      },
      {
        "serialNumber": "FEGA-2026-PREF-00101",
        "categoryCode": "PREFERENCIAL_FERIA",
        "price": 5.00,
        "cryptoHash": "9c0d1e2f3a4b5c6d7e8f9a0b1c2d3e4f5a6b7c8d9e0f1a2b3c4d5e6f7a8b9c0d"
      }
    ]
  }
}
```

---

### 5.5 MÓDULO: CONTROL DE ACCESOS Y VALIDACIÓN (< 50ms) (`/api/v1/access`)

#### `POST /api/v1/access/validate-scan`
Valida el escaneo de un código QR o código de barras en puerta en tiempo real.
* **Headers:** `Content-Type: application/json`
* **Request Body:**
```json
{
  "scanInput": "FEGA-2026-GEN-00502",
  "gateId": "GATE-01-PRINCIPAL",
  "simulatedHour": 14
}
```

* **Respuestas Posibles:**

##### A) Acceso Concedido (`200 OK`):
```json
{
  "isValid": true,
  "code": "ACCESS_GRANTED",
  "title": "Ingreso Concedido",
  "message": "Boleto válido. Acceso autorizado a la Feria Diurna.",
  "timestamp": "2026-08-31T14:52:10.000Z",
  "data": {
    "serialNumber": "FEGA-2026-GEN-00502",
    "category": "General Feria Diurna",
    "status": "INGRESADO",
    "currentInsideCapacity": 1451
  }
}
```

##### B) Error: Boleto No Activado (`422 Unprocessable Entity`):
```json
{
  "isValid": false,
  "code": "NOT_ACTIVATED",
  "title": "Boleto No Activado en Taquilla",
  "message": "Este boleto se encuentra en estado PRE_EMITIDO. Debe ser abonado en ventanilla antes de ingresar."
}
```

##### C) Error: Boleto Ya Utilizado (`409 Conflict`):
```json
{
  "isValid": false,
  "code": "ALREADY_USED",
  "title": "Entrada Ya Utilizada",
  "message": "Este boleto ya fue consumido el 31/08/2026 a las 11:20:14 hrs en la Puerta 1 Peatonal."
}
```

##### D) Error: Horario Vencido Diurno post 17:00 hrs (`403 Forbidden`):
```json
{
  "isValid": false,
  "code": "EXPIRED_DAY_TIME",
  "title": "Boleto Diurno Vencido",
  "message": "Las entradas generales diurnas solo son válidas hasta las 17:00 hrs. A partir de las 17:00 hrs se requiere entrada de Concierto Nocturno."
}
```

##### E) Error: Boleto Dado de Baja / Revocado (`403 Forbidden`):
```json
{
  "isValid": false,
  "code": "REVOKED",
  "title": "Boleto Bloqueado",
  "message": "Entrada dada de baja por la administración. Reporte: Extravío de talonario."
}
```

---

### 5.6 MÓDULO: ANALÍTICA Y DASHBOARD EJECUTIVO (`/api/v1/analytics`)

#### `GET /api/v1/analytics/overview`
Obtiene las métricas consolidadas en tiempo real para el Dashboard Ejecutivo.
* **Response `200 OK`:**
```json
{
  "success": true,
  "data": {
    "financials": {
      "totalRevenue": 48500.00,
      "targetRevenueGoal": 250000.00,
      "goalProgressPct": 19.4,
      "averageTicketPrice": 12.80
    },
    "capacity": {
      "totalCapacity": 8000,
      "currentInside": 1450,
      "occupancyPct": 18.1,
      "status": "OPTIMO"
    },
    "ticketConversion": {
      "preEmitted": 1500,
      "activated": 850,
      "entered": 2430,
      "revoked": 8,
      "noShow": 850
    },
    "paymentMethods": [
      { "name": "Efectivo", "amount": 15520.00, "pct": 32 },
      { "name": "Yape / Plin", "amount": 21825.00, "pct": 45 },
      { "name": "Tarjeta POS", "amount": 11155.00, "pct": 23 }
    ]
  }
}
```

#### `GET /api/v1/analytics/hourly-traffic`
Devuelve la serie temporal de afluencia hora por hora para los gráficos Recharts.
* **Query Params:** `filter=ALL` (o `DAY`, `NIGHT`)
* **Response `200 OK`:**
```json
{
  "success": true,
  "data": [
    { "hourLabel": "08:00", "hourNum": 8, "general": 45, "preferencial": 10, "invitados": 5, "concierto": 0, "total": 60, "isNightShift": false },
    { "hourLabel": "12:00", "hourNum": 12, "general": 380, "preferencial": 85, "invitados": 20, "concierto": 0, "total": 485, "isNightShift": false },
    { "hourLabel": "19:00", "hourNum": 19, "general": 0, "preferencial": 0, "invitados": 40, "concierto": 520, "total": 560, "isNightShift": true }
  ]
}
```

---

### 5.7 MÓDULO: LIBRO MAYOR CRIPTOGRÁFICO (`/api/v1/ledger`)

#### `GET /api/v1/ledger`
Obtiene el historial inmutable de bloques contables.
* **Response `200 OK`:**
```json
{
  "success": true,
  "data": [
    {
      "id": "f1a2b3c4-d5e6-7f8a-9b0c-1d2e3f4a5b6c",
      "timestamp": "2026-08-31T14:50:00.000Z",
      "action": "TICKET_ACTIVATED",
      "actor": "Carlos Mendoza (Taquilla POS-01)",
      "serialNumber": "FEGA-2026-GEN-00502",
      "details": "Venta en ventanilla POS por S/. 10.00 (EFECTIVO). Recibo: REC-2026-000143",
      "previousHash": "a1b2c3d4e5f60718293a4b5c6d7e8f9a0b1c2d3e4f5a6b7c8d9e0f1a2b3c4d5e",
      "currentHash": "b2c3d4e5f6a7b8c9d0e1f2a3b4c5d6e7f8a9b0c1d2e3f4a5b6c7d8e9f0a1b2c3"
    }
  ]
}
```

#### `GET /api/v1/ledger/verify-integrity`
Verifica matemáticamente que la cadena de hashes (`currentHash = SHA256(previousHash + timestamp + payload)`) no haya sido manipulada.
* **Response `200 OK`:**
```json
{
  "isChainValid": true,
  "totalBlocksAudited": 1420,
  "corruptedBlocksCount": 0,
  "integrityStatus": "INMUTABLE_VERIFIED",
  "auditTimestamp": "2026-08-31T14:55:00.000Z"
}
```

---

## 6. ⚡ TRANSMISIÓN EN TIEMPO REAL (WEBSOCKETS)

* **URL WebSocket:** `wss://api.fegasur2026.pe/ws/live?token=JWT_TOKEN`

### 6.1 Canales y Mensajes:

#### A) Evento: `CAPACITY_UPDATED` (Broadcast a todas las pantallas)
Se emite automáticamente tras cada lectura de escáner en cualquier puerta:
```json
{
  "event": "CAPACITY_UPDATED",
  "payload": {
    "currentInside": 1451,
    "totalCapacity": 8000,
    "occupancyPct": 18.1,
    "gateId": "GATE-01-PRINCIPAL",
    "timestamp": "2026-08-31T14:52:10.000Z"
  }
}
```

#### B) Evento: `GATE_SECURITY_ALERT` (Broadcast a Administradores)
Se emite cuando ocurre un intento de reuso o entrada de boleto bloqueado:
```json
{
  "event": "GATE_SECURITY_ALERT",
  "payload": {
    "severity": "HIGH",
    "code": "ALREADY_USED",
    "serialNumber": "FEGA-2026-GEN-00501",
    "gateId": "GATE-01-PRINCIPAL",
    "message": "Intento de doble ingreso con boleto ya consumido."
  }
}
```

---

## 7. 🛡️ POLÍTICA DE SEGURIDAD & RECOMENDACIONES TÉCNICAS

1. **Latencia Crítica en Puertas (< 50ms):**
   - Al recibir el escaneo en `/api/v1/access/validate-scan`, el backend debe validar primero en **Redis Cluster** (`SETNX ticket:scanned:<hash>`). Si ya existe, rechaza en < 2ms antes de consultar PostgreSQL.
2. **Generación de Firmas HMAC:**
   - Cada código QR contiene un token `HMAC-SHA256(serialNumber + categoryCode + salt, SECRET_KEY)`. El PDA o backend valida la firma sin necesidad de exponer secretos.
3. **Idempotencia en Taquilla:**
   - La llamada de `/api/v1/pos/checkout` debe incluir el header `X-Idempotency-Key` para evitar dobles cobros si el cajero hace doble clic.
