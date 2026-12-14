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
| F0.4b | Default de moneda en el alta: `currency` en `createLocation` + `PGHL_CURRENCY` | S2 | worker | — |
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
