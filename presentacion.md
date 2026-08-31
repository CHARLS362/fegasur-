# 📊 PRESENTACIÓN EJECUTIVA: SISTEMA INTEGRAL DE BOLETAJE, VENTAS ONLINE Y ACCESOS FEGASUR 2026
**Propuesta Técnica y Plan de Solución para Gerencia y Comisión Organizadora**

---

<!-- slide -->
## 🟢 SLIDE 1: DIAGNÓSTICO Y EL DESAFÍO EN FEGASUR 2026
### *Blindando la recaudación, eliminando colas y modernizando la experiencia ferial*

### 🔴 Problemática Actual del Boletaje Tradicional:
* **Riesgo Financiero en Stock:** Boletos físicos preimpresos que circulan con valor antes de su venta (riesgo de pérdida o sustracción).
* **Ausencia de Canal Digital:** Dependencia 100% de taquillas físicas, provocando aglomeraciones y pérdida de ventas por impulso.
* **Imposibilidad de Anulación:** Sin mecanismo para invalidar en puertas talonarios extraviados o reportados.
* **Vulnerabilidad al Fraude y Reventa:** Reutilización de entradas, clonaciones y pases no autorizados en accesos.
* **Descuadres en Liquidación:** Arqueos manuales lentos y discrepancias entre efectivo recaudado y aforo real.

### 🎯 Objetivo Estratégico:
Garantizar **omnicanalidad (Venta Web + Taquilla)**, **100% de trazabilidad financiera** y **cero fugas de dinero**.

---

<!-- slide -->
## 🟢 SLIDE 2: CICLO DE VIDA OMNICANAL CON ACTIVACIÓN INSTANTÁNEA
### *Flujo unificado para compras presenciales y ventas por internet*

```
┌─────────────────────────┐        ┌──────────────────────────────┐
│  A) TAQUILLA FÍSICA     │        │  B) PORTAL WEB / ONLINE      │
│  (Boleto Preimpreso/POS)│        │  (Pasarela Yape, Plin, Card) │
└────────────┬────────────┘        └──────────────┬───────────────┘
             │                                   │
             ▼                                   ▼
┌─────────────────────────┐        ┌──────────────────────────────┐
│ Cobro en Ventanilla     │        │ Pago Confirmado en Pasarela  │
│ Transición a: ACTIVADO  │        │ Emisión Directa: ACTIVADO    │
└────────────┬────────────┘        └──────────────┬───────────────┘
             │                                   │
             └─────────────────┬─────────────────┘
                               ▼
                 ┌───────────────────────────┐
                 │    VALIDACIÓN EN PUERTA   │
                 │         (INGRESADO)       │
                 │   Consumo de 1 solo uso   │
                 └─────────────┬─────────────┘
                               │ (Si ocurre incidencia)
                               ▼
                 ┌───────────────────────────┐
                 │       DADO_DE_BAJA        │
                 │  Bloqueo total en puertas │
                 └───────────────────────────┘
```

### 💡 Innovaciones Clave:
* **Venta Online Instantánea:** El visitante compra en web y recibe su **E-Ticket digital con QR criptográfico** al instante (correo / WhatsApp / PDF).
* **Stock Físico Inactivo:** Los boletos preimpresos nacen en `PRE_EMITIDO` (valor S/ 0 si son sustraídos).
* **Bloqueo Inmediato:** Capacidad de inhabilitar cualquier boleto (físico u online) en tiempo real ante devoluciones o incidencias.

---

<!-- slide -->
## 🟢 SLIDE 3: BOLETO FÍSICO PREMIUM Y E-TICKET DIGITAL INFALSIFICABLE
### *Elegancia para el coleccionista y practicidad para el usuario digital*

### 🎟️ Dos Formatos, Una Sola Plataforma Criptográfica:
1. **Boleto Físico Horizontal (Proporción 3:1):**
   * *Cuerpo (70%):* Arte temático FEGASUR 2026, sector asignado y colorimetría por categoría (*VIP Dorado, General Azul, Niños Verde, Vehicular Naranja*).
   * *Talón Desglosable (30%):* Indicador de puerta, folio correlativo, código de seguridad y **QR Criptográfico**.
2. **E-Ticket Digital para Celular (Online):**
   * Formato adaptable a pantalla móvil y PDF descargable listo para escanear directo desde el smartphone sin necesidad de imprimir.

### 🔐 Seguridad Técnica de Grado Bancario:
* **Firma Digital HMAC-SHA256:** Cada código QR (físico o digital) contiene un token firmado; cualquier duplicación o captura reenviada se anula tras el primer escaneo.
* **Validación Manual de Respaldo:** Acceso asistido por número de serie o Short Hash de 6 dígitos si la pantalla o el papel están dañados.

---

<!-- slide -->
## 🟢 SLIDE 4: ARQUITECTURA DE CANALES: TAQUILLA POS + E-COMMERCE WEB
### *Ventas 24/7 y validación en puerta en < 0.8 segundos*

| Canal / Módulo | Funcionalidades Clave | Beneficio Operativo |
| :--- | :--- | :--- |
| **Tienda Web Online (E-Commerce)** | • Venta 24/7 previa y durante la feria<br>• Integración Yape, Plin, Tarjetas (Niubiz/Culqi)<br>• Envío automático de E-Ticket por email/WhatsApp | Genera flujo de caja anticipado (preventa) y elimina las colas en taquillas. |
| **Taquilla POS (Presencial)** | • Cobro rápido táctil/teclado<br>• Cálculo de vuelto y arqueo ciego<br>• Activación de preimpresos o ticket térmico | Atención fluida para público que paga en efectivo en puerta. |
| **Control de Accesos Unificado** | • Escaneo óptico de alta velocidad (celular o papel)<br>• Semáforo visual (Verde/Rojo/Naranja) + audio<br>• Control de aforo en vivo | Validador único para ambos canales; cero confusiones en puertas. |

---

<!-- slide -->
## 🟢 SLIDE 5: CRONOGRAMA INTEGRAL, DESARROLLO Y BENEFICIOS GERENCIALES
### *Plan de puesta en marcha omnicanal y retorno de inversión garantizado*

### ⏱️ Cronograma de Desarrollo e Implementación (Total: ~3 semanas):

| Fase / Actividad | Duración Estimada | Entregable Principal |
| :--- | :---: | :--- |
| **Fase 1: Motor de Boletos y Portal E-Commerce** | 4 días | Módulo de diseño de boletos y tienda web responsive |
| **Fase 2: Pasarela de Pagos Online + POS Taquilla** | 4 días | Integración Yape/Tarjetas y módulo de cobro/activación |
| **Fase 3: Módulo de Validación y Pruebas de Carga** | 3 días | Escáneres de puerta unificados y pruebas de concurrencia |
| **Fase 4: Capacitación a Personal y Marcha Blanca** | 2 días | Entrenamiento a cajeros y simulacro de accesos en puerta |
| **Fase 5: Operación en Vivo y Liquidación Oficial** | Días de Feria | Monitoreo 24/7, soporte in situ y libros contables (.xlsx/.pdf) |

### 🏆 Beneficios Directos para la Gerencia:
1. **Recaudación Anticipada:** Venta de entradas semanas antes del evento vía web.
2. **Blindaje Financiero 100%:** Conciliación automática entre ventas online (banco), ventas taquilla (efectivo) y aforo real.
3. **Auditoría Transparente:** Dashboard gerencial en vivo y reportes descargables en **Excel oficial** y **PDF de auditoría**.
