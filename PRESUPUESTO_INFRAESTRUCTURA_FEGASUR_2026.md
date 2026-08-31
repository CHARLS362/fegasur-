# 💰 PRESUPUESTO ESTIMADO DE INFRAESTRUCTURA, DOMINIOS Y HERRAMIENTAS CLOUD
## **SISTEMA INTEGRAL DE BOLETAJE, ACCESOS Y FINANZAS — FEGASUR 2026**
**Moneda:** Soles Peruanos (PEN - S/.)  
**Duración del Proyecto:** 3 Meses (1 mes de desarrollo/pruebas + 1 mes de marcha blanca/evento + 1 mes de post-evento/auditoría)  
**Tipo de Cambio Referencial:** 1 USD = S/. 3.75  

---

## 1. 📊 RESUMEN EJECUTIVO DE ESCENARIOS DE INVERSIÓN

| Escenario | Enfoque | Costo Total Estimado (S/.) | Costo Mensual Promedio (S/.) |
| :--- | :--- | :---: | :---: |
| **Escenario A: Esencial & Eficiente** | Optimizado con servidores VPS estándar y herramientas Free Tier seguras. | **S/. 580.00** | ~ S/. 193.00 |
| **Escenario B: Corporativo de Alta Disponibilidad ⭐ (RECOMENDADO)** | Bases de datos gestionadas, réplicas, backups por hora, CDN global y contingencia 4G/5G. | **S/. 1,290.00** | ~ S/. 430.00 |
| **Escenario C: Full Enterprise + Hardware Ferial** | Todo el Escenario B + Alquiler/Compra de impresoras térmicas, lectores 2D y routers de alta concurrencia. | **S/. 3,850.00** | Llave en mano |

---

## 2. 🌐 DESGLOSE DETALLADO: DOMINIOS Y SEGURIDAD WEB

| Concepto | Proveedor / Servicio | Frecuencia | Costo Estimado (USD) | Costo Estimado (S/.) | Justificación Técnica |
| :--- | :--- | :---: | :---: | :---: | :--- |
| **Dominio Oficial Peruano (`.pe` o `.com.pe`)** | Punto.pe / Red Científica Peruana | Anual | $ 30.00 | **S/. 115.00** | Identidad institucional oficial (`fegasur2026.pe`). |
| **Dominio Comercial de Respaldo (`.com`)** | Namecheap / Cloudflare Registrar | Anual | $ 12.00 | **S/. 45.00** | Redirección de marca y protección contra phishing (`fegasur2026.com`). |
| **Certificados SSL Wildcard & WAF** | Cloudflare Pro / Let's Encrypt | Mensual | $ 0.00 | **S/. 0.00** | Encriptación HTTPS de grado bancario, protección Anti-DDoS y CDN global gratuita. |
| **DNS Anycast de Ultra-Baja Latencia** | Cloudflare DNS | Mensual | $ 0.00 | **S/. 0.00** | Resolución de nombres en < 10ms en Perú. |
| **SUBTOTAL DOMINIOS & SEGURIDAD WEB** | | | | **S/. 160.00** |

---

## 3. ☁️ DESGLOSE DETALLADO: SERVIDORES CLOUD Y BASE DE DATOS

> **Cálculo estimado para 3 meses de servicio (Desarrollo, Prueba de Carga, 7 Días de Feria y Cierre Contable).**

### Opción Recomendada (DigitalOcean / Hetzner Cloud / AWS)

| Recurso Cloud | Especificaciones Técnicas | Proveedor | Costo Mensual (USD) | Costo 3 Meses (S/.) | Propósito en el Sistema |
| :--- | :--- | :--- | :---: | :---: | :--- |
| **Servidor de Aplicación (Backend API REST & WebSocket)** | 4 vCPU, 8 GB RAM, 160 GB NVMe SSD, 5 TB Transferencia | DigitalOcean / Hetzner / AWS | $ 24.00 / mes | **S/. 270.00** | Soporta hasta 3,500 peticiones por segundo en horas pico de concierto y puertas. |
| **Base de Datos Gestionada PostgreSQL 16 (ACID)** | 2 vCPU, 4 GB RAM, Storage NVMe con Backups automáticos diarios y Point-in-Time Recovery | DigitalOcean Managed DB / AWS RDS | $ 30.00 / mes | **S/. 340.00** | Integridad absoluta de boletos, transacciones de caja y libro mayor contable. |
| **Caché en Memoria Redis 7 Cluster** | In-Memory Key-Value (Caché aforo + validación ultra-rápida < 2ms) | Redis Cloud / Desplegado en VPS | $ 10.00 / mes | **S/. 112.50** | Prevención de doble escaneo en puertas e incremento de aforo en vivo. |
| **Hosting Frontend SPA & Assets CDN** | Vercel Pro / Cloudflare Pages + S3 Storage | Cloudflare Pages / Vercel | $ 0.00 (Tier Free) | **S/. 0.00** | Despliegue global del Frontend Liquid Glass con 99.99% uptime. |
| **Almacenamiento de Backups Externos S3** | 50 GB Almacenamiento + Snapshots de auditoría | AWS S3 / Cloudflare R2 | $ 2.00 / mes | **S/. 22.50** | Respaldo seguro fuera del servidor principal de todas las transacciones. |
| **SUBTOTAL SERVIDORES Y BASE DE DATOS (3 Meses)** | | | | **S/. 745.00** |

---

## 4. 🛠️ HERRAMIENTAS DE DESARROLLO, MONITOREO Y SERVICIOS DE TERCEROS

| Herramienta / Servicio | Función | Plan | Costo Estimado (S/.) |
| :--- | :--- | :--- | :---: |
| **Monitoreo de Errores en Vivo (Sentry / LogRocket)** | Detección de fallos en tiempo real en los PDAs de los controladores de puerta. | Developer Free Tier | **S/. 0.00** |
| **Monitoreo de Uptime y Alertas por SMS/Telegram** | Alerta inmediata al equipo técnico si la API o Base de Datos sufre caída. | UptimeRobot Free Tier | **S/. 0.00** |
| **Servicio Transaccional de Correos / Notificaciones (Resend / SendGrid)** | Envío de comprobantes digitales a compradores y reportes automáticos en Excel a directivos. | Tier Gratuito (Hasta 3,000 correos/mes) | **S/. 0.00** |
| **Pasarela de Pagos Digitales (Niubiz / Izipay / Mercado Pago / Culqi)** | Aceptación de tarjetas de crédito/débito en taquilla POS. | Comisión por transacción (*3.45% + S/ 0.60 + IGV solo sobre ventas cobradas por tarjeta*) | **Sin costo fijo** |
| **SUBTOTAL HERRAMIENTAS Y SERVICIOS** | | | **S/. 0.00** |

---

## 5. 📡 CONECTIVIDAD & CONTINGENCIA EN EL RECINTO FERIAL (JULIACA)

Para garantizar que el sistema nunca se detenga en caso de caída del internet local en el campo ferial:

| Ítem | Descripción | Cantidad | Costo Estimado (S/.) |
| :--- | :--- | :---: | :---: |
| **Módem / Router 4G/5G de Respaldo Industrial** | Router WiFi de alta concurrencia para Taquillas y Puertas | 1 unidad | **S/. 250.00** |
| **Planes de Datos Prepago Ilimitado (15 Días)** | Chips Claro / Entel / Movistar multi-operador para failover automático | 2 líneas | **S/. 135.00** |
| **SUBTOTAL CONECTIVIDAD LOCAL** | | | **S/. 385.00** |

---

## 6. 🖨️ HARDWARE OPERATIVO FERIAL (OPCIONAL / REFERENCIAL)

Si la comisión organizadora requiere adquirir o alquilar equipamiento físico para las taquillas y puertas:

| Equipo | Especificación | Cantidad Sugerida | Costo Unitario Aprox. (S/.) | Total Estimado (S/.) |
| :--- | :--- | :---: | :---: | :---: |
| **Impresora Térmica de Tickets 80mm** | USB / Bluetooth / Ethernet (Corte automático, 250mm/s) | 3 unidades | S/. 280.00 | **S/. 840.00** |
| **Lector Óptico Láser 2D / QR de Mano** | Lector USB plug & play para computadoras de taquilla | 3 unidades | S/. 120.00 | **S/. 360.00** |
| **Papel Térmico 80mm x 80m** | Rollos de papel térmico de alta densidad | 1 caja (50 rollos) | S/. 160.00 | **S/. 160.00** |
| **Terminales PDA / Celulares de Validación Android** | Smartphones gama de entrada con cámara rápida para porteros | 4 unidades (o uso de teléfonos propios) | S/. 300.00 | **S/. 1,200.00** |
| **SUBTOTAL HARDWARE OPCIONAL** | | | | **S/. 2,560.00** |

---

## 7. 📑 CUADRO COMPARATIVO CONSOLIDADO (EN SOLES)

```
┌─────────────────────────────────────────────────────────────────────────────┐
│                   PRESUPUESTO TOTAL RECOMENDADO (CLOUD & HOSTING)           │
├─────────────────────────────────────────────────────────────────────────────┤
│ 1. Dominio Oficial (.pe) + Dominio Respaldo (.com) ............  S/.  160.00│
│ 2. Servidores Cloud & Base de Datos PostgreSQL (3 Meses) ......  S/.  745.00│
│ 3. Herramientas de Monitoreo & Certificados SSL ...............  S/.    0.00│
│ 4. Conectividad & Contingencia 4G/5G en Puertas ...............  S/.  385.00│
├─────────────────────────────────────────────────────────────────────────────┤
│ 🟢 TOTAL INFRAESTRUCTURA & SERVICIOS CLOUD: .................... S/. 1,290.00│
│                                                                             │
│ ➕ Opcional: Hardware Operativo (Impresoras, Lectores, Rollos):  S/. 2,560.00│
│ 🟢 TOTAL COMPLETO CON HARDWARE OPERATIVO: ...................... S/. 3,850.00│
└─────────────────────────────────────────────────────────────────────────────┘
```

---

## 8. 💡 RECOMENDACIONES DE OPTIMIZACIÓN DE COSTOS

1. **Aprovechamiento de Free Tiers:** El Frontend estático desplegado en **Cloudflare Pages / Vercel** no genera costos de hosting ni ancho de banda, soportando millones de visitas sin costo adicional.
2. **Ciclo de Servidores On-Demand:** La base de datos y servidor backend pueden escalarse a máxima potencia durante los 7 días centrales de la feria y reducirse de tamaño en el mes posterior de auditoría, ahorrando hasta un **25% adicional**.
3. **Validación Offline/Híbrida:** Gracias a la arquitectura de criptografía HMAC-SHA256, los teléfonos Android de los controladores en puerta pueden seguir validando entradas incluso si hay micro-cortes de internet momentáneos.
