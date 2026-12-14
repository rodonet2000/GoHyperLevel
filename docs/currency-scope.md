# Alcance de la moneda: por qué F0.4b se reescribe

Registro de decisión. Reemplaza la tarea F0.4b tal como estaba escrita en el plan
("`currency` en `createLocation` + una variable de entorno de moneda"), que estaba mal planteada.

Medido sobre `565b193`. **`rg` está roto en esta máquina** (crashea con exit `3221225477`
incluso sobre un archivo suelto), así que el relevamiento se hizo leyendo los archivos.

## 1. Conclusión

**No existe moneda por sub-cuenta.** La moneda no es un atributo de `locations`: es un dato
de **cada registro**, con `TEXT NOT NULL DEFAULT 'EUR'` en una docena de tablas.

Por eso una variable global de moneda no es "una línea": no hay dónde guardarlo, y agregar un
default global sería además **peligroso**. Detalle en §4.

## 2. Dónde está la moneda, de verdad

`locations` no tiene columna de moneda. Su esquema (`server/modules/core.ts`, migración
`001-init`, ~141-145): `id, name, timezone, email, phone, address, website, logo_url,
settings, created_at`. Y ningún módulo lee una clave `currency` desde `locations.settings`.

La moneda vive por registro:

| Tabla | Evidencia |
| --- | --- |
| `invoices`, productos | `payments.ts:555`, `:560` |
| `pay_sessions` | `pay-registry.ts:60` |
| `store_orders` | `store.ts:56` |
| Planes y reportes SaaS | `saas.ts:281`, `:304` |
| Contabilidad | `accounting.ts:54`, `:84`, `:99` |
| Cuotas | `quotas.ts:62`, `:69` |
| Comisiones y payouts de afiliados | `affiliates.ts:117`, `:126` |
| Avisos de dunning | `dunning-invoices.ts:64` |
| Ads | `ads.ts:40`, `ads-campaigns.ts:27` |

Dos settings **por módulo** ya tienen su propia moneda: la tienda (`store.ts:447`,
`store-public.ts:126/137/200`, bloqueada tras el primer pedido —
`server/i18n/errors-en.ts:3515`) y cuotas (`quotas.ts:80`, `:153`).

## 3. Dónde está el `'EUR'` que importa

| Lugar | Evidencia | ¿Escribe datos? |
| --- | --- | --- |
| Creación de factura | `payments.ts:302` (`createInvoice`) y `:594`: `/^[A-Z]{3}$/.test(input.currency ?? '') ? input.currency : 'EUR'` | **Sí** |
| `centsToMoney(cents, currency = 'EUR')` | `server/core/util.ts:140`, 60 call sites en 31 archivos | No: es formato |
| Locale de formato | `util.ts:141`: `new Intl.NumberFormat('de-DE', ...)` — fijo, alemán | No, pero visible |
| Payouts de afiliados | `affiliates.ts:535`: `currency: 'EUR'` literal | **Sí** |
| SEPA | `sepa-runs.ts:153`, `:549` — solo EUR | Validación |
| Contabilidad | `accounting-receipts.ts:373`, `acc-receipts.ts:79` — solo EUR | Validación |
| PDF | `invoice-pdf.ts:49` — muestra `€` solo si la moneda es EUR | No |
| SaaS | `services/saas.ts:137` — `b.currency ?? cur?.currency ?? 'EUR'` | Sí |

## 4. Por qué un default global sería un error, no una comodidad

Una factura emitida en EUR **es** un documento en EUR para siempre. Su moneda no puede
heredar un default que cambió después.

Si se introduce una variable global de moneda que actúe como fallback en `createInvoice`
(`payments.ts:302`), entonces el día que se ponga en `MXN` **toda factura nueva de todos los
clientes existentes pasa a emitirse en pesos**, sin que nadie lo pida y sin migración de los
documentos ya emitidos. En una plataforma que factura por Stripe, SEPA y contabilidad, eso es
un incidente financiero, no un cambio de configuración.

El default `'EUR'` de `centsToMoney` es otra cosa: es solo presentación y casi todos los
call sites le pasan la moneda del registro. Ese sí es cosmético — salvo que el locale `de-DE`
esté fijo, que es un problema LATAM aparte (§5.3).

## 5. Diseño correcto

### 5.1 Moneda por sub-cuenta como **setting explícito**, no como default global

1. Columna `currency` en `locations` (migración nueva), `TEXT NOT NULL DEFAULT 'EUR'`.
2. `createLocation` la recibe como parámetro explícito, igual que hoy recibe `timezone`
   (`core.ts:103`), y `bootstrap.ts:18` la pasa desde la variable de entorno de moneda.
3. Un accessor único (`locationCurrency(db, locationId)`) que los puntos de creación usan
   **en el momento de crear el registro**, no al leerlo.
4. `createInvoice` (`payments.ts:302`) usa: `input.currency ?? locationCurrency(...) ?? 'EUR'`.
   Ahí sí, y solo ahí, el default global es correcto: es el default de la cuenta, aplicado una
   vez al crear el documento, y el documento lo conserva.

La diferencia entre 5.1.4 y el cambio ingenuo es exactamente la que evita §4: el default se
**congela en el registro al crearlo**, no se evalúa al mostrarlo.

### 5.2 Qué se rompe y hay que auditar

- **149 líneas de test mencionan moneda**; ~15 aserciones afirman un default `'EUR'` y serían
  las primeras en romperse: `deals.test.ts:33`, `quotas.test.ts:168`, `quotes.test.ts:108` y
  `:148`, `mobile.test.ts:210`, `rentals.test.ts:198`, `community-growth.test.ts:258`,
  `data-correctness2.test.ts:48`, `cloud.test.ts:422`, `forms-depth.test.ts:442`,
  `mk-abandoned.test.ts:61`, `hubspot-import.test.ts:165`.
- SEPA y contabilidad validan EUR: una cuenta en MXN no puede usarlas. Es correcto y debe
  seguir siéndolo; hay que decidir qué se le ofrece a una cuenta en MXN en su lugar.
- `affiliates.ts:535` con `'EUR'` literal.

### 5.3 Aparte, y barato: el locale de formato

`util.ts:141` formatea siempre con `de-DE`. Una cuenta mexicana vería `1.234,50 €` con el
símbolo correcto pero separadores alemanes. Arreglarlo es un cambio de presentación acotado,
pero rompe `formatters.test.ts:104-105` (`'1.234,50 €'`) y `form-logic.test.ts:241`, así que
necesita su propio test. **No se mezcla con 5.1.**

## 6. Tarea corregida

| Antes | Ahora |
| --- | --- |
| F0.4b: `currency` en `createLocation` + variable global de moneda (una línea) | **F6.0: moneda por sub-cuenta** — migración + accessor + propagación en puntos de creación + auditoría de 149 expectativas |

**Dependencia:** va **después de F1**. Requiere una migración de esquema sobre una tabla núcleo
(`locations`) y un accessor nuevo; hacerlo sobre SQLite para después migrar a Postgres es pagar
dos veces el mismo trabajo. F0.4b se cierra como **no accionable antes de F1**, con esta
evidencia.

**Criterio de aceptación de F6.0:**
1. Una sub-cuenta nueva nace con la moneda configurada para la instancia.
2. Una factura emitida conserva su moneda aunque el default de la cuenta cambie después.
3. Los ~15 tests que hoy afirman `'EUR'` siguen verdes o se actualizan con justificación escrita.
4. SEPA y contabilidad rechazan una moneda distinta de EUR con el mismo error que hoy.

**Fuera de alcance:** multi-moneda por cuenta (varias monedas conviviendo), tipos de cambio,
conversión. Eso es otro producto.
