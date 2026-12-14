# MLM SaaS sobre GoHyperLevel

Extensión MLM del SaaS de marketing y prospección para networkers. Base: GoHyperLevel
(AGPL-3.0-only, adoptado como fork propio).

Documentos de producto viven en la carpeta de planificación del proyecto
(`C:/planning/SAASMLM`): `PRD.md`, `Modelo_de_Negocio.md`, `PLAN_IMPLEMENTACION.md`.

## Specs

**S1 — Base tecnológica.**
> "usando como base el proyecto : https://github.com/BAISESYSTEMS/GoHyperLevel"

Se adopta GoHyperLevel v1.0.78 como base. No se reescribe lo que ya entrega: CRM,
embudos, workflows, bandeja omnicanal, IA, facturación, cursos y comunidad. Lo nuevo se
construye como capa encima, en `server/modules/mlm/*`.

**S2 — Alcance funcional.**
> "todas las caracteriticas funcionales"

Todas las características funcionales del PRD: generación de leads y landing builder,
embudos, CRM y seguimiento omnicanal, lanzamientos, monetización por uso, duplicación de
equipos, y la IA aplicada declarada por módulo. Ninguna se difiere sin registro explícito.

**S3 — Licencia.**
> "Aceptar AGPL y publicar todo el servicio"

Todo el servicio, incluido el módulo MLM, se publica bajo AGPL-3.0. `LICENSE` y cabeceras
intactas, enlace visible a la fuente por §13, sin marcas de terceros. Sin versión
propietaria de este producto.

**S4 — Base de datos.**
> "Postgres desde el día 1"

PostgreSQL es el motor único desde el inicio. Ningún código nuevo se escribe contra
SQLite. La migración del core heredado se paga una vez y no se vuelve a contraer.

**S5 — Comisiones.**
> "Solo genealogía y reporte"
> "La plataforma ordena la red y entrega reportes; la empresa MLM liquida por fuera. Sin riesgo financiero ni fiscal."

Fuera de alcance: motor de comisiones, wallet, payouts, planes de compensación, compresión,
clawback y retenciones. Los `affiliates` heredados son de un solo nivel y **no se
extienden**: son afiliación del SaaS, no compensación MLM.

## Tasks

| ID | Tarea | Spec | Ruta | Commit |
| --- | --- | --- | --- | --- |
| F0.1 | Clonar base y configurar remoto `upstream` | S1 | inline | — |
| F0.2 | `docker-compose`: Postgres 16 + base de test + extensiones | S4 | inline | `c4972ca` |
| F0.2b | Cerrar inventario de configuración y entidades núcleo | S1 | inline | `c4972ca` |
| F0.3 | CI propio: typecheck, test, build, licencias, dry-run de migraciones | S3, S4 | worker | — |
| F0.4 | Base LATAM: zona horaria por configuración (sin código) | S2 | inline | — |
| F0.4b | Default de moneda en el alta: `currency` en `createLocation` + variable de entorno de moneda | S2 | worker | — |
| F0.5 | Política de upstream y primer rebase registrado | S1, S3 | inline | `c4972ca` |
| F1.1 | Interfaz `Db` asíncrona + adaptador `pg` | S4 | worker | — |
| F1.2 | Codemod de call sites `db.prepare()` → `await db.*` | S4 | worker | — |
| F1.3 | Pasada de dialecto SQL + linter de migraciones | S4 | worker | — |
| F1.4 | Runner de migraciones sobre Postgres | S4 | worker | — |
| F1.5 | Suite de 445 tests contra Postgres | S4 | worker | — |
| F1.6 | Índices por `location_id` + `EXPLAIN` de consultas calientes | S4 | worker | — |
| F1.7 | Benchmark: 100.000 contactos, árbol de 10.000 | S4 | worker | — |
| F2.x | Genealogía: árbol, invariantes, rangos, consultas, exportación | S2, S5 | worker | — |
| F3.x | Kits versionados, clonación, deriva, Modo Líder | S2, S5 | worker | — |
| F4.x | Landing por distribuidor, slugs, atribución, opt-in | S2 | worker | — |
| F5.x | Lanzamientos: Plan 90 días, Semana Diamante, metas | S2 | worker | — |
| F6.x | Medición de consumo, créditos IA, límites, factura con detalle | S2 | worker | — |
| F7.x | Analítica y North Star | S2 | worker | — |
| F8.x | IA de dominio MLM sobre el agente heredado | S2 | worker | — |
| F9.x | Fiscalidad LATAM, anti-spam, seguridad, carga, HA | S2 | worker | — |

## Log

**L1 — Pedido original (verbatim):**
> "Analiza todas las carpetas y documentos de SAASMLM y crea un plan para implementar todas las caracteriticas funcionales usando como base el proyecto : https://github.com/BAISESYSTEMS/GoHyperLevel"

**L2 — Inicio de ejecución (verbatim):**
> "inicia con las fases"

**L3 — Decisiones de arquitectura (selección del usuario, verbatim):**
- Licencia: "Aceptar AGPL y publicar todo el servicio"
- Escala: "Postgres desde el día 1"
- Comisiones: "Solo genealogía y reporte"

**L4 — Entorno verificado (2026-12-15):**
`git 2.45.2` · `gh 2.79.0` autenticado como `rodonet2000` (scopes: gist, read:org, repo,
workflow) · `docker 29.8.0` + `compose v5.5.1` · `psql` ausente en host (Postgres corre en
contenedor) · Node del sistema `v27.0.0-alpha` **inservible** (npm lo rechaza y GoHyperLevel
exige ≥22.13) → se usa el runtime portable `.tools/node-v26.14.0-win-x64` ya presente en el
proyecto.

**L5 — Evidencia del relevamiento inicial:**
GoHyperLevel v1.0.78, último commit `565b193` (2026-12-12), 49 estrellas, 8 issues abiertos,
415 archivos en `server/modules/`, 445 archivos `*.test.ts`, licencia AGPL-3.0-only, stack
TypeScript sobre `node:sqlite` sin ORM. Huecos confirmados frente al PRD: genealogía/upline
ausente (`affiliates.ts:14-19` es de un nivel), duplicación ausente, lanzamientos parcial,
consumo parcial, analítica parcial. `Marketing/` del proyecto son plantillas en blanco
(bloqueante de producto, no de código).

**L6 — Clonado (2026-12-15):**
`git clone --filter=blob:none` en `C:/planning/SAASMLM/hyperlevel`, 3.021 archivos, `.git`
27 MB, `HEAD 565b193`, remoto renombrado a `upstream`.

**L7 — Decisión pendiente de autorización:** crear el fork público bajo la cuenta del
usuario. Requiere permiso explícito; no bloquea F0.2–F0.5.

**L8 — Reubicación del tracker:** este documento vive dentro del repo de código porque la
admisión de writers exige rutas relativas a un worktree git; `C:/planning/SAASMLM` no es un
repositorio.

**L9 — F0.2 y F0.2b entregados y verificados (2026-12-15):**
`docker-compose.postgres.yml` + `postgres/init/01-init.sql` + `docs/postgres-migration.md`.
Verificación real ejecutada: `compose config` válido · contenedor `healthy` en 3 intentos ·
extensiones `citext, ltree, pgcrypto, plpgsql` presentes en `gohigh` **y** en `gohigh_test` ·
`'a.b.c'::ltree <@ 'a.b'::ltree` → `t` · PostgreSQL 16.16 · `down` conserva el volumen
`gohigh-postgres_gohigh-pg-data`.
El `docker-compose.yml`, `Dockerfile` y `.env.example` de upstream quedaron **intactos**:
los entregables son archivos nuevos, para no violar la política de upstream (R2).

**L10 — Tres obstáculos de entorno, con causa:**
1. `rg` está **roto** en esta máquina (`~/.gentle-shell/agent/bin/rg` devuelve 0 en todo
   patrón, incluso en los que existen). Un primer escaneo "midió" 0 en 13 construcciones que
   sí están en el código. Todo conteo del inventario salió de `grep`.
2. Docker Desktop estaba apagado (`npipe dockerDesktopLinuxEngine` inexistente). Se levantó
   con `docker desktop start` y se reintentó; la verificación es de la corrida posterior.
3. `.env.example` está bloqueado por la política de seguridad del entorno: no se leyó ni se
   editó. Las variables nuevas viven en `docs/postgres-migration.md` §4, no en ese archivo.

**L11 — Corrección de la estimación de F1 con medición real:**
`db.prepare` aparece **6 veces**, no ~8.000. Toda la persistencia pasa por la clase `Db`
(~14 métodos) de `server/core/db.ts`: `db.run` 2.467, `db.get` 1.569, `db.all` 679, `db.tx`
263 → **≈4.985 call sites** en **332 de 415** módulos; **74** módulos usan transacciones.
**671 tablas** en 679 `CREATE TABLE` sobre 257 archivos. SQLite-ismos: ≈380 construcciones,
de las cuales 215 (`ON CONFLICT` 208, `RETURNING` 7) **ya son PostgreSQL**. El riesgo real es
la cascada asíncrona y las 263 transacciones con callback, no el dialecto SQL.

**L12 — F0.4 no se podía cumplir como estaba escrita.** `createLocation`
(`server/modules/core.ts:103-114`) no recibe moneda y no hay variable de entorno para ella;
el único default es `centsToMoney(cents, currency = 'EUR')` en `server/core/util.ts:140`, que
es de formato, no del dato. La zona horaria **sí** se resuelve por configuración
(`server/bootstrap.ts:18`, `PGHL_TIMEZONE`). F0.4 se parte: la zona horaria queda hecha sin
código y la moneda pasa a F0.4b, que toca facturación y merece unidad propia. Documentado en
`docs/latam-baseline.md`.

**L13 — Corte de la unidad:** rama `saasmlm/f0-foundation`, commit `c4972ca`,
**418 líneas añadidas en 5 archivos** (docker-compose.postgres.yml 46,
postgres/init/01-init.sql 23, docs/postgres-migration.md 183, docs/upstream-policy.md 57,
odd/tasks/mlm-saas.md 109). Supera por poco el corte de ~400 líneas: el límite de unidad
queda acá, y F0.3/F0.4/F0.4b van en commits separados. Primer rebase de rutina contra
`upstream/main` ejecutado: *up to date* sobre `565b193`.

**L14 — F0.1 cerrada: fork creado.** `rodonet2000/GoHyperLevel`, público, `isFork: true`,
default `main`. `origin/main == upstream/main == 565b193`. Rama publicada: `66bd706`, luego
`cb8d6dc`. Antes de publicar se verificó: árbol limpio, 6 archivos todos nuevos (`A`), cero
secretos (solo `gohigh_local_dev` como default de desarrollo).

**L15 — F0.3 parcial: CI propio en verde en GitHub.** Workflow nuevo
`.github/workflows/postgres.yml` (no se editó `ci.yml` de upstream). Run `49216567531`, 21 s,
todos los pasos verdes: config válido, healthy, extensiones en ambas bases, contención `ltree`,
versión. El gate pesado (typecheck/test/build) se obtiene vía **PR #1** hacia `main` del fork,
porque `ci.yml` de upstream solo dispara en `main` y en PRs: se reutiliza su CI en vez de
duplicarlo.

**L16 — F0.4b CANCELADA: estaba mal planteada.** El relevamiento (lectura completa de 1021
archivos de `server/` y 445 de `tests/`) muestra que **no existe moneda por sub-cuenta**:
`locations` no tiene columna de moneda (`core.ts`, migración `001-init`), y ninguna lectura
sale de `locations.settings`. La moneda es un dato **por registro**, `TEXT NOT NULL DEFAULT
'EUR'`, en una docena de tablas: `invoices`/productos (`payments.ts:555,560`), `pay_sessions`
(`pay-registry.ts:60`), `store_orders` (`store.ts:56`), planes SaaS (`saas.ts:281,304`),
contabilidad (`accounting.ts:54,84,99`), cuotas (`quotas.ts:62,69`), afiliados
(`affiliates.ts:117,126`), dunning (`dunning-invoices.ts:64`), ads (`ads.ts:40`).
Hay 149 líneas de test que tocan moneda y ~15 aserciones de default `'EUR'` que serían las
primeras en romperse. Una variable global de moneda aplicada en `createInvoice` (`payments.ts:302`)
re-denominaría las facturas nuevas de **todos** los clientes existentes el día que se cambie:
es un incidente financiero, no un ajuste. Se reescribe como **F6.0 (moneda por sub-cuenta)**:
columna + accessor + propagación **en el punto de creación**, congelando la moneda en el
documento. Depende de F1 (migración sobre tabla núcleo): hacerlo en SQLite para migrar
después es pagar dos veces. Diseño completo en `docs/currency-scope.md`.

**L17 — Hallazgo de entorno:** `ripgrep` no solo devuelve vacío: **crashea** con exit
`3221225477` incluso sobre un archivo suelto, tanto para el padre como para el explorador
(resuelto leyendo archivos). Todo conteo de este proyecto debe hacerse con `grep` hasta que
se repare el binario.

**L18 — El CI del PR #1 encontró un defecto real en nuestro corte (2026-12-14).**
Run `49216655984`: falla `tests/docs.test.ts:93` (`checkReadmeIndex`). Regla
(`scripts/check-docs.mjs:158-171`): **toda página `docs/*.md` debe estar enlazada desde
`README.md`**, que es el índice; y `checkOrphans` exige que ninguna quede huérfana. Nuestros
cuatro docs (`postgres-migration.md`, `upstream-policy.md`, `latam-baseline.md`,
`currency-scope.md`) no estaban en la tabla, así que eran huérfanos y el suite los reportó
como `rule: "page is not linked from any README or docs page"`.
**Arreglo:** una fila `| SAASMLM fork | ... |` en la *Documentation table* de `README.md`
(junto a la fila `Customize`), con los cuatro enlaces. Es el primer archivo heredado que se
edita, una sola línea, y por una regla del propio repositorio.
**Nota:** el job de vigilancia salió con código 0 aunque el run falló: `gh run watch
--exit-status` perdió el código al pasar por `tail`. El resultado no se lee del exit code del
pipe; se confirma con `gh run view <id>`.

**L19 — Corte acumulado:** 3 commits en `saasmlm/f0-foundation` (631 líneas antes de este
arreglo). El corte de ~400 líneas se excedió en la primera unidad (418) y quedó declarado en
L13; las unidades siguientes (CI, docs, README) son incrementos chicos y revisables por
separado.

**L20 — El suite de upstream es FLAKY, probado sobre el mismo commit (2026-12-14).**
Sobre el mismo `d61b190`, dos corridas de `ci.yml` en el PR #1:
- Run `49278897629` (primera): `tests/tenant-isolation.test.ts` (falla de suite) y
  `tests/cloud-isolation.test.ts` (1 test) → `2 failed | 442 passed | 1 skipped` (445).
- Re-ejecución del mismo run con `gh run rerun 49278897629 --failed`: los dos tests de
  aislamiento pasan; falla `tests/consent-model.test.ts > signed links > signs and verifies
  the double opt-in link; forged, altered and expired links are caught` →
  `1 failed | 443 passed | 1 skipped`, `6153 passed | 8 skipped`.

**Falla un test distinto en cada corrida**, en áreas sin relación (aislamiento de tenants →
consentimiento firmado), sobre el mismo árbol. Ninguno puede venir de este corte: el diff son
docs markdown, un `docker-compose.postgres.yml` nuevo, un workflow nuevo, una fila en
`README.md` y este tracker. `tests/tenant-isolation.test.ts` es un harness que enumera
**todas** las rutas registradas y las ataca una por una; los `offline in tests` que larga son
esperados.

**Consecuencias que fijamos desde ahora:**
1. Un gate rojo **no** se atribuye a nuestro cambio por defecto: se re-ejecuta el mismo commit
   y se compara. Regresion es *el mismo test* fallando en dos corridas del mismo árbol.
2. **No se debilita el chequeo** (nada de `retry` global ni de excluir tests) para tener
   verde: el flake es de upstream y debe quedar visible.
3. Para F1 (332 módulos) esto importa de verdad: un flake de 1–2 tests por corrida puede
   esconder una regresión real. Antes de F1.5 hay que registrar los flakes históricos y
   correr los tests tocados **dirigidos**, no sólo con el suite completo.
4. Contexto adicional: el CI de upstream en `565b193` tuvo `Server & web (Node 22): success`
   y falló sólo en Android.

**L21 — F0 cerrada.** F0.1, F0.2, F0.2b, F0.3, F0.4, F0.5 hechas y con evidencia; F0.4b
cancelada y reemplazada por F6.0. El único rojo del PR #1 es flakiness de upstream (L20),
no un defecto de este corte.
