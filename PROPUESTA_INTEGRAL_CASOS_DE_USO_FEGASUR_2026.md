# 📄 Propuesta Técnica y Plan Integral de Casos de Uso — FEGASUR 2026

**Documento:** Especificación Formal de Casos de Uso, Ciclo de Vida y Diseño de Boletos Horizontales  
**Proyecto:** Sistema Integral de Boletaje Electrónico, Control de Accesos, Serialización y Finanzas  
**Evento:** Feria Ganadera y Agropecuaria del Sur — FEGASUR 2026  
**Estándar de Ingeniería:** RUP / IEEE 830 (Especificación de Requisitos de Software)  
**Versión:** 3.0 (Edición Integral con Emisión y Serialización de Boletos Horizontales)  
**Estado:** Propuesta de Aprobación  

---

## 1. Resumen Ejecutivo y Visión del Proyecto

### 1.1. Contexto y Nuevos Requerimientos Feriales
La **Feria Ganadera y Agropecuaria del Sur (FEGASUR)** demanda un esquema flexible y seguro de boletaje que combine la **elegancia visual de un pase ferial horizontal premium** (con talonario desglosable / stub) y la **seguridad criptográfica digital**.

El modelo tradicional de boletos impresos sufre de dos problemas fundamentales:
1. **Falta de control de inventario en lote**: Si se extravía o sustrae un talonario preimpreso, no existe mecanismo para invalidarlo en las puertas.
2. **Venta a ciegas**: Los boletos circulan con valor monetario antes de ser vendidos en taquilla, lo que genera riesgo de sustracción y comercialización clandestina.

### 1.2. Solución Innovadora: Modelo de Boletos Horizontales con Activación en Taquilla
La presente propuesta incorpora el **Ciclo de Vida de Boletos Serializados**:
* **Generación en Lote**: El Administrador diseña y genera lotes de boletos horizontales serializados (formato ferial tipo ticket con desglosable lateral, código de barras/QR de alta densidad y arte temático).
* **Estado Base Inactivo (`PRE_EMITIDO / STOCK`)**: Los boletos nacen sin validez de ingreso; no representan dinero ni permiten acceso si son sustraídos.
* **Activación en Punto de Venta (`ACTIVADO / PAGADO`)**: Al momento en que el cajero realiza el cobro en ventanilla, el boleto pasa a estado **ACTIVADO**, habilitando su código de acceso.
* **Consumo en Puerta (`INGRESADO`)**: El personal de puerta escanea el código y el sistema quema el boleto para impedir su reutilización.
* **Baja Inmediata por Incidencias (`DADO_DE_BAJA / ANULADO`)**: En caso de pérdida de un talonario, deterioro físico o anulación de compra, el Administrador o Supervisor da de baja la serie en tiempo real, bloqueando su ingreso automáticamente.

---

## 2. Especificación Visual y Estructural del Boleto Horizontal

El sistema incorpora un motor de renderizado y diseño para boletos en **formato horizontal (proporción 3:1)**, inspirado en pases de eventos internacionales de alto nivel, adaptado a la identidad corporativa de FEGASUR 2026.

```
+-----------------------------------------------------------------------------------------------+-------------------------------+
| [LOGOTIPO FEGASUR 2026]              15 AL 24 DE MAYO 2026                                    | PUERTA      ZONA / CATEGORÍA  |
|                                      HORA: 08:00 AM - 10:00 PM                                |                               |
|   ███████╗███████╗ ██████╗  █████╗  ███████╗██╗   ██╗██████╗                                  |   [ 01 ]    [ VIP GANADERO ]  |
|   ██╔════╝██╔════╝██╔════╝ ██╔══██╗ ██╔════╝██║   ██║██╔══██╗                                 |                               |
|   █████╗  █████╗  ██║  ███╗███████║ ███████╗██║   ██║██████╔╝                                 | FECHA                         |
|   ██╔══╝  ██╔══╝  ██║   ██║██╔══██║ ╚════██║██║   ██║██╔══██╗                                 | 18 MAY 2026                   |
|   ██║     ███████╗╚██████╔╝██║  ██║ ███████║╚██████╔╝██║  ██║                                 |                               |
|                                                                                               | ||||||||||||||||||||||||||||| |
|   CAMPO FERIAL JULIACA — PUNO, PERÚ                                                           | ||||||||||||||||||||||||||||| |
|   SECTOR: ANILLO PRINCIPAL / RING DE JUZGAMIENTO                                              |   FEGA-2026-A-00845           |
|                                                                                               |   SEC-HASH: [ E8B9C4 ]        |
|   +---------------------------------------------------------------------------------------+   |                               |
|   | ★ ACCESO OFICIAL AUTORIZADO — FERIA GANADERA Y AGROPECUARIA DEL SUR                 |   | [QR CRIPTOGRÁFICO DE PUERTA]  |
|   +---------------------------------------------------------------------------------------+   +-------------------------------+
| <--------------------------- CUERPO PRINCIPAL (70% ANCHO) ----------------------------------> | <-- TALONARIO/STUB (30%) ---> |
+-----------------------------------------------------------------------------------------------+-------------------------------+
```

### Componentes del Formato Horizontal:
1. **Cuerpo Principal (Área Izquierda - 70%)**:
   * Identidad visual oficial: Logotipo FEGASUR 2026, tipografía corporativa de alto impacto.
   * Fechas del evento, horarios de apertura y cierre.
   * Ubicación oficial del recinto (Campo Ferial) y sector asignado.
   * Banner inferior de categoría (colorimetría por tipo de entrada: Dorado para VIP, Azul para General, Verde para Niños, Naranja para Vehicular).
2. **Talonario / Stub Desglosable (Área Derecha - 30%)**:
   * Indicador visual de Puerta de Acceso recomendada.
   * Nombre de Categoría / Zona.
   * **Código de Barras 1D (Code 128) + Código QR 2D de Alta Densidad**.
   * Número de Serie / Folio visible (ej. `FEGA-2026-A-00845`).
   * Hash criptográfico de seguridad visual (ej. `SEC-HASH: E8B9C4`).

---

## 3. Máquina de Estados y Ciclo de Vida del Boleto

```mermaid
stateDiagram-v2
    [*] --> PRE_EMITIDO : Admin Genera Lote Serializado
    
    PRE_EMITIDO --> ACTIVADO : Venta en Taquilla (Cobro POS)
    PRE_EMITIDO --> DADO_DE_BAJA : Baja por Incidencia (Pérdida/Deterioro)
    
    ACTIVADO --> INGRESADO : Escaneo Exitoso en Puerta de Acceso
    ACTIVADO --> DADO_DE_BAJA : Anulación de Venta / Devolución
    
    INGRESADO --> [*] : Boleto Consumido (Cero Reingreso)
    DADO_DE_BAJA --> [*] : Boleto Inhabilitado (Blacklist)

    note right of PRE_EMITIDO
        No permite ingreso.
        Si es robado en lote,
        carece de valor.
    end note

    note right of ACTIVADO
        Habilitado con firma HMAC.
        Permite exactamente 1 ingreso.
    end note

    note right of DADO_DE_BAJA
        Bloqueado en el validador.
        Dispara alerta roja de fraude.
    end note
```

---

## 4. Diagramas Globales de Casos de Uso (UML)

### 4.1. Diagrama de Casos de Uso — Administración, Diseño y Lotes

```mermaid
flowchart TD
    Admin((Administrador del Sistema))
    Supervisor((Supervisor General))

    subgraph Modulo_Admin["Módulo de Administración & Configuración de Boletos"]
        CU01["CU-01: Diseñar Plantilla de Boleto Horizontal"]
        CU02["CU-02: Generar y Serializar Lotes de Boletos"]
        CU03["CU-03: Gestionar Bajas e Incidencias de Series"]
        CU04["CU-04: Exportar Lotes a PDF para Imprenta / Térmica"]
        
        RN_Serie["<<include>> Validar Rango de Correlativos"]
        RN_Crypto["<<include>> Generar Hash y QR Criptográfico"]
    end

    Admin --> CU01
    Admin --> CU02
    Admin --> CU03
    Admin --> CU04
    Supervisor --> CU03

    CU02 -.-> RN_Serie
    CU02 -.-> RN_Crypto
```

### 4.2. Diagrama de Casos de Uso — Taquilla, Activación y Venta

```mermaid
flowchart TD
    Cajero((Cajero de Taquilla))
    Cliente((Asistente / Comprador))

    subgraph Modulo_POS["Módulo de Taquilla & Activación en Vivo"]
        CU05["CU-05: Aperturar Turno de Caja con Fondo"]
        CU06["CU-06: Vender y Activar Boleto Serializado"]
        CU07["CU-07: Emisión Directa con Impresión Térmica"]
        CU08["CU-08: Ejecutar Cierre de Turno y Arqueo"]
        
        RN_Cambio["<<include>> Calcular Vuelto en Efectivo"]
        RN_Activar["<<include>> Cambiar Estado a ACTIVADO"]
    end

    Cliente --> Cajero
    Cajero --> CU05
    Cajero --> CU06
    Cajero --> CU07
    Cajero --> CU08

    CU06 -.-> RN_Cambio
    CU06 -.-> RN_Activar
```

### 4.3. Diagrama de Casos de Uso — Control de Accesos y Validación

```mermaid
flowchart TD
    Validador((Controlador de Puerta))
    Supervisor((Supervisor de Seguridad))

    subgraph Modulo_Accesos["Módulo de Validación y Puertas"]
        CU09["CU-09: Validar Boleto por Escáner Óptico (Cámara / 2D)"]
        CU10["CU-10: Validación Manual por Serie / Short Hash"]
        CU11["CU-11: Monitorear Aforo y Tasa de Entrada"]
        
        RN_Integrity["<<include>> Verificar Firma HMAC-SHA256"]
        RN_StatusCheck["<<include>> Comprobar Estado (No Inactivo / No Baja)"]
    end

    Validador --> CU09
    Validador --> CU10
    Validador --> CU11
    Supervisor --> CU11

    CU09 -.-> RN_Integrity
    CU09 -.-> RN_StatusCheck
```

### 4.4. Diagrama de Casos de Uso — Auditoría, Ledger y Finanzas

```mermaid
flowchart TD
    Auditor((Auditor Financiero))
    Supervisor((Supervisor General))

    subgraph Modulo_Auditoria["Módulo de Auditoría y Reportes"]
        CU12["CU-12: Consultar Dashboard Económico en Vivo"]
        CU13["CU-13: Explorar Ledger con Trazabilidad de Serie"]
        CU14["CU-14: Exportar Informes (Excel, CSV, PDF, Backup)"]
    end

    Auditor --> CU12
    Auditor --> CU13
    Auditor --> CU14
    Supervisor --> CU13
```

---

## 5. Catálogo de Reglas de Negocio (RN)

| Código | Nombre de la Regla | Descripción |
| :--- | :--- | :--- |
| **RN-01** | **Estructura de Serialización** | Todo boleto debe tener una serie alfanumérica compuesta por: `[Prefijo]-[Año]-[SerieLetra]-[Correlativo]` (ej. `FEGA-2026-A-00001`). |
| **RN-02** | **Invalidez de Boletos Inactivos** | Un boleto en estado `PRE_EMITIDO` **NO PUEDE INGRESAR**. El validador en puerta lo rechazará como `BOLETO NO VENDIDO / INACTIVO`. |
| **RN-03** | **Firma Criptográfica HMAC-SHA256** | Cada código QR contiene un token en Base64URL firmado con la llave maestra del evento. Si se altera el folio, precio o categoría, la firma se corrompe. |
| **RN-04** | **Unicidad de Entrada (Consumo Único)** | Un boleto en estado `ACTIVADO` pasa a `INGRESADO` exactamente una vez. Todo intento posterior marca `YA UTILIZADO` con la hora de su primer ingreso. |
| **RN-05** | **Bloqueo Inmediato por Baja** | Al marcar un boleto o lote como `DADO_DE_BAJA`, queda incorporado a la lista negra del validador de forma instantánea. |
| **RN-06** | **Obligatoriedad de Motivo de Baja** | Toda baja o anulación requiere un motivo tipificado (ej. *Extravío*, *Deterioro de Impresión*, *Error de Cobro*, *Devolución*). |
| **RN-07** | **Arqueo Ciego de Caja** | El cajero declara el efectivo real contado sin ver el saldo acumulado por el sistema, previniendo manipulaciones. |

---

## 6. Especificación Detallada de Casos de Uso (Formato RUP / IEEE)

---

### 📋 CU-01: Diseñar Plantilla de Boleto Horizontal

| Atributo | Detalle |
| :--- | :--- |
| **Identificador** | **CU-01** |
| **Nombre** | Diseñar Plantilla de Boleto Horizontal |
| **Módulo** | Administración / Configuración |
| **Actor Principal** | Administrador del Sistema |
| **Propósito** | Personalizar la apariencia visual, textos, categorías, colores de zona y formato desglosable de los boletos feriales. |
| **Precondiciones** | Acceso con credenciales de Administrador. |

#### Flujo Principal:
1. El Administrador ingresa al módulo de **Diseño de Boletos Horizontales**.
2. Configura los parámetros del evento:
   * Título principal: *"FEGASUR 2026 — Feria Ganadera y Agropecuaria del Sur"*.
   * Fechas, rango de horario y recinto (ej. *Campo Ferial Juliaca*).
   * Carga de logotipo y textura/arte de fondo temática ganadera.
3. Configura las categorías y paletas de color para el cuerpo y el talón (Stub):
   * `GENERAL`: S/ 15.00 — Color Azul Ferial
   * `NINO`: S/ 8.00 — Color Verde Esmeralda
   * `VIP_GANADERO`: S/ 35.00 — Color Dorado Premium
   * `VEHICULAR`: S/ 20.00 — Color Naranja Ámbar
4. Define la disposición del talón desglosable (Puerta, Asiento/Zona, Código de barras 1D y QR 2D).
5. Visualiza la vista previa interactiva en tiempo real del boleto horizontal (70% cuerpo / 30% talón).
6. Presiona **"Guardar Plantilla Oficial"**.

---

### 📋 CU-02: Generar y Serializar Lotes de Boletos en Estado Inactivo

| Atributo | Detalle |
| :--- | :--- |
| **Identificador** | **CU-02** |
| **Nombre** | Generar y Serializar Lotes de Boletos en Estado Inactivo |
| **Módulo** | Administración / Lotes |
| **Actor Principal** | Administrador del Sistema |
| **Propósito** | Pre-emitir lotes masivos de boletos físicos numerados para imprenta o stock, dejándolos en estado inactivo hasta su venta. |

#### Flujo Principal:
1. El Administrador selecciona **"Generación de Lotes Serializados"**.
2. Selecciona la categoría deseada (ej. `VIP_GANADERO`).
3. Ingresa los parámetros del lote:
   * Serie alfanumérica (ej. `Serie A`).
   * Rango correlativo (ej. Desde `00001` hasta `02000` — 2,000 boletos).
4. Presiona **"Procesar Generación Criptográfica"**.
5. El sistema genera para cada ticket del rango:
   * Identificador correlativo único (`FEGA-2026-A-XXXXX`).
   * Token firmado con HMAC-SHA256 y Short Hash visual de 6 dígitos.
   * Estado asignado: `PRE_EMITIDO` (Inactivo).
6. El sistema guarda el lote en la base de datos y genera el archivo de exportación para imprenta o impresión por pliegos.
7. El sistema notifica: *"Lote de 2,000 boletos VIP_GANADERO generado con éxito en estado PRE_EMITIDO"*.

---

### 📋 CU-03: Gestionar Bajas e Incidencias de Series (Bloqueo Preventivo)

```mermaid
sequenceDiagram
    autonumber
    actor Admin as Administrador / Supervisor
    participant UI as Módulo Incidencias
    participant DB as Almacenamiento Local / Server
    participant Val as Validador en Puertas

    Admin->>UI: Ingresa folio individual (o rango de serie extraviado)
    UI->>DB: Consulta estado actual del lote
    DB-->>UI: Retorna estado (ej. PRE_EMITIDO / ACTIVADO)
    Admin->>UI: Selecciona motivo: "Pérdida de Talonario / Daño Físico"
    Admin->>UI: Presiona "Dar de Baja Definitiva"
    UI->>DB: Actualiza estado = DADO_DE_BAJA + timestamp + motivo
    DB->>Val: Sincroniza Lista Negra de Boletos (Blacklist)
    UI-->>Admin: Notifica: "Serie bloqueada. Invalidez activa en todas las puertas"
```

| Atributo | Detalle |
| :--- | :--- |
| **Identificador** | **CU-03** |
| **Nombre** | Gestionar Bajas e Incidencias de Series (Bloqueo Preventivo) |
| **Módulo** | Administración / Auditoría |
| **Actor Principal** | Administrador / Supervisor |
| **Propósito** | Inhabilitar de forma inmediata boletos extraviados, talonarios robados o boletos impresos con defectos para evitar cualquier ingreso no autorizado. |

#### Flujo Principal (Baja por Rango o Individual):
1. El Administrador o Supervisor accede a **"Gestión de Bajas e Incidencias"**.
2. Selecciona la modalidad de baja:
   * **Individual**: Por número de folio exacto (ej. `FEGA-2026-A-00120`).
   * **Por Rango de Lote**: Indicando serie inicial y serie final (ej. `FEGA-2026-A-00500` a `FEGA-2026-A-00600`).
3. El sistema muestra los datos del boleto o cantidad de boletos comprometidos.
4. El operador selecciona el motivo de baja:
   * *Extravío de talonario físico.*
   * *Deterioro / Mancha en impresión.*
   * *Sustracción / Reporte de robo.*
   * *Devolución aprobada por administración.*
5. Presiona **"Confirmar Baja Inmediata"**.
6. El sistema cambia el estado de los boletos a `DADO_DE_BAJA`, estampa la fecha, el usuario que ejecutó la baja y el motivo.
7. Los boletos quedan inhabilitados inmediatamente para los lectores en puerta.

---

### 📋 CU-06: Vender y Activar Boleto Serializado en Taquilla (POS)

```mermaid
sequenceDiagram
    autonumber
    actor Cliente as Visitante
    actor Cajero as Cajero Taquilla
    participant POS as Terminal POS
    participant DB as Almacenamiento Local
    participant Impresora as Impresora Térmica / Láser

    Cliente->>Cajero: Solicita boleto y entrega dinero (S/ 50.00)
    alt Modalidad A: Activación de Boleto Físico Preimpreso
        Cajero->>POS: Escanea o digita la serie del boleto físico preimpreso
        POS->>DB: Verifica que esté en estado PRE_EMITIDO
        POS->>DB: Cambia estado a ACTIVADO y asocia al CashShift
    else Modalidad B: Emisión Instantánea en Vivo
        Cajero->>POS: Selecciona categoría en pantalla (ej. VIP_GANADERO)
        POS->>POS: Genera correlativo en vivo + Firma HMAC-SHA256
        POS->>DB: Guarda boleto directamente en estado ACTIVADO
        POS->>Impresora: Imprime boleto horizontal / ticket térmico
    end
    POS->>POS: Calcula vuelto (S/ 15.00)
    POS->>Cajero: Confirma venta exitosa (Sonido de caja)
    Cajero->>Cliente: Entrega boleto activado y vuelto
```

| Atributo | Detalle |
| :--- | :--- |
| **Identificador** | **CU-06** |
| **Nombre** | Vender y Activar Boleto Serializado en Taquilla (POS) |
| **Módulo** | Punto de Venta (POS) |
| **Actor Principal** | Cajero de Taquilla |
| **Actores Secundarios** | Visitante / Asistente |
| **Propósito** | Realizar el cobro del boleto y activar su validez digital en tiempo real para habilitar su ingreso en puerta. |
| **Precondiciones** | Turno de caja abierto con fondo inicial declarado (CU-05). |

#### Flujo Principal:
1. El visitante solicita su entrada y entrega el efectivo.
2. El cajero selecciona la categoría en la interfaz táctil/teclado.
3. El cajero ingresa el monto recibido; el sistema calcula el vuelto instantáneamente.
4. **Activación del Boleto**:
   * **Flujo A (Boleto Preimpreso)**: El cajero escanea la serie del boleto físico que tiene en mano. El sistema comprueba que esté en estado `PRE_EMITIDO`, lo vincula a la venta y lo transiciona a estado `ACTIVADO`.
   * **Flujo B (Emisión On-Demand)**: El sistema genera el siguiente correlativo en vivo, firma el token criptográfico HMAC-SHA256, lo registra como `ACTIVADO` y manda a imprimir el boleto horizontal.
5. El sistema suma la recaudación al `CashShift` del cajero.
6. El sistema reproduce tono de confirmación de venta y queda listo para la siguiente operación.

---

### 📋 CU-09: Validar Boleto por Escáner Óptico en Puertas de Acceso

| Atributo | Detalle |
| :--- | :--- |
| **Identificador** | **CU-09** |
| **Nombre** | Validar Boleto por Escáner Óptico en Puertas de Acceso |
| **Módulo** | Control de Accesos / Puertas |
| **Actor Principal** | Controlador de Puerta / Validador |
| **Propósito** | Permitir el acceso únicamente a boletos en estado `ACTIVADO` y rechazar boletos inactivos, dados de baja, duplicados o falsificados en menos de 0.8 segundos. |

#### Flujo Principal (Acceso Autorizado):
1. El visitante presenta el código QR o código de barras de su boleto horizontal.
2. El escáner decodifica la cadena y envía el token al validador.
3. **Paso 1 - Integridad**: Verifica la firma digital con la clave maestra HMAC-SHA256. (Si no coincide → Alerta Roja de Falsificación).
4. **Paso 2 - Verificación de Estado**:
   * Si el estado es `ACTIVADO`:
     * El sistema cambia el estado a `INGRESADO`.
     * Registra fecha/hora exacta, puerta de entrada (ej. *Puerta 01 - Principal*) y nombre del validador.
     * Pantalla se ilumina en **VERDE BRILLANTE**, muestra la categoría en grande y reproduce **pitido agudo de pase libre**.
     * Incrementa el aforo del recinto en +1.

#### Flujos de Excepción / Alertas Antifraude:
* **Excepción 1 (Boleto Inactivo / No Vendido)**:
  * Si el estado es `PRE_EMITIDO`, el sistema muestra **PANTALLA NARANJA DE ALERTA**: *"BOLETO NO VENDIDO: Esta serie no ha sido activada en taquilla"*. Se deniega el paso.
* **Excepción 2 (Boleto Dado de Baja / Incidencia)**:
  * Si el estado es `DADO_DE_BAJA`, el sistema muestra **PANTALLA ROJA DE BLOQUEO**: *"BOLETO INHABILITADO: Dado de baja por [Motivo]"*. Se retiene el boleto.
* **Excepción 3 (Boleto Ya Utilizado / Intento de Reingreso)**:
  * Si el estado es `INGRESADO`, el sistema muestra **PANTALLA AMARILLA**: *"BOLETO YA USADO: Ingresó a las 10:15 AM por Puerta 2"*. Se deniega el paso.
* **Excepción 4 (Boleto Falso / Firma Corrupta)**:
  * Si el QR fue adulterado, el sistema dispara **ALARMA DE FRAUDE**.

---

### 📋 CU-10: Validación Manual por Serie o Short Hash de Respaldo

| Atributo | Detalle |
| :--- | :--- |
| **Identificador** | **CU-10** |
| **Nombre** | Validación Manual por Serie o Short Hash de Respaldo |
| **Módulo** | Control de Accesos |
| **Actor Principal** | Controlador de Puerta / Supervisor |
| **Propósito** | Autorizar el ingreso asistido en caso de que el código impreso sufra desgaste o rotura accidental en el talón. |

#### Flujo Principal:
1. El asistente presenta el boleto con el código de barras arrugado pero con la serie visible (ej. `FEGA-2026-A-00845`) o el Short Hash (`E8B9C4`).
2. El controlador pulsa en la pantalla la pestaña *"Ingreso Manual por Serie"*.
3. Escribe la serie o los 6 dígitos del código de seguridad.
4. El sistema busca el registro y comprueba que esté en estado `ACTIVADO`.
5. El controlador presiona **"Autorizar Ingreso"**.
6. El sistema lo marca como `INGRESADO` y registra la validación manual en la bitácora.

---

### 📋 CU-12: Consultar Dashboard Económico en Vivo y Estado de Lotes

| Atributo | Detalle |
| :--- | :--- |
| **Identificador** | **CU-12** |
| **Nombre** | Consultar Dashboard Económico en Vivo y Estado de Lotes |
| **Módulo** | Auditoría y Finanzas |
| **Actor Principal** | Auditor Financiero / Comisión Organizadora |
| **Propósito** | Visualizar en tiempo real los ingresos brutos, el estado del inventario de boletos y el aforo físico ferial. |

#### Flujo Principal:
1. El usuario accede a la vista de **Reportes Económicos**.
2. El sistema despliega:
   * **Recaudación Total (S/.)**: Suma exacta de ventas activadas.
   * **Inventario de Boletos**: Desglose de boletos en estado `PRE_EMITIDO`, `ACTIVADO`, `INGRESADO` y `DADO_DE_BAJA`.
   * **Aforo en Tiempo Real**: Cantidad de personas dentro del campo ferial y tasa de afluencia por hora.
   * **Rendimiento por Cajero**: Balance de efectivo recaudado por turno.

---

### 📋 CU-14: Exportar Informes Contables y Respaldos (Excel, CSV, PDF, JSON)

| Atributo | Detalle |
| :--- | :--- |
| **Identificador** | **CU-14** |
| **Nombre** | Exportar Informes Contables y Respaldos |
| **Módulo** | Auditoría y Finanzas |
| **Actor Principal** | Auditor / Administrador TI |
| **Propósito** | Generar la documentación oficial de fiscalización para la Comisión Organizadora y auditorías externas. |

#### Formatos Soportados:
1. **Excel Oficial (.xlsx)**: Con hoja de cálculo detallada de cada serie, estado de activación, hora de ingreso, cajero y fórmulas de cuadre contable.
2. **CSV Universal**: Para carga en sistemas contables de la feria.
3. **Reporte de Auditoría en PDF**: Documento formal con membrete de FEGASUR 2026, cuadros de resumen, balance de caja y actas para firma de los responsables.
4. **Copia de Seguridad JSON**: Respaldo integral de la base de datos para recuperación instantánea ante contingencias.

---

## 7. Matriz de Trazabilidad: Requisitos vs Casos de Uso

| Requisito del Sistema | Casos de Uso que lo Satisfacen | Reglas de Negocio Vinculadas |
| :--- | :--- | :--- |
| **Diseño y Personalización Horizontal** | CU-01, CU-02, CU-04 | RN-01 |
| **Serialización y Pre-emisión en Lote** | CU-02, CU-04 | RN-01, RN-02, RN-03 |
| **Activación en Boletería (POS)** | CU-05, CU-06, CU-07, CU-08 | RN-04, RN-07 |
| **Bajas por Pérdida / Incidencias** | CU-03, CU-13 | RN-05, RN-06 |
| **Validación Antifraude en Puertas** | CU-09, CU-10, CU-11 | RN-02, RN-03, RN-04, RN-05 |
| **Auditoría Financiera y Reportes** | CU-12, CU-13, CU-14 | RN-06, RN-07 |

---

## 8. Cronograma y Plan de Puesta en Marcha

```mermaid
gantt
    title CRONOGRAMA DE IMPLEMENTACIÓN — FEGASUR 2026
    dateFormat  YYYY-MM-DD
    section Fase 1: Diseño & Lotes
    Diseño y aprobación de plantilla horizontal :done, 2026-09-01, 2d
    Generación de lotes serializados (Pre-emisión):done, 2026-09-03, 3d
    section Fase 2: Pruebas de Activación
    Pruebas de cobro y activación en taquillas  :active, 2026-09-06, 3d
    Pruebas de bloqueo por baja en escáneres    :2026-09-09, 2d
    section Fase 3: Capacitación
    Capacitación a Cajeros (POS y Activación)   :2026-09-11, 2d
    Capacitación a Personal de Control Puertas  :2026-09-13, 2d
    section Fase 4: Operación en Vivo
    Ejecución y Soporte Continuo en la Feria    :2026-09-15, 8d
    section Fase 5: Cierre & Liquidación
    Auditoría final y Entrega de Libros Excel   :2026-09-23, 2d
```

---

## 9. Propuesta de Valor y Beneficios Clave para FEGASUR 2026

1. **Protección Total del Inventario de Boletos**: Al estar en estado inactivo (`PRE_EMITIDO`), los boletos impresos no tienen valor financiero ni permiten ingreso si son sustraídos antes de pasar por boletería.
2. **Control Inmediato ante Incidencias**: Capacidad de dar de baja series completas con un solo clic en caso de extravío o irregularidades.
3. **Presentación de Nivel Internacional**: Boletos en formato horizontal con arte temático ganadero y talón desglosable que realzan el prestigio del evento.
4. **Auditoría Matemática en Tiempo Real**: Conciliación en vivo entre boletos generados, boletos activados (dinero en caja) y boletos ingresados al recinto.
