# Adaptador `Db` asíncrono sobre PostgreSQL (F1.1)

Contrato y decisiones. Estado: **una pieza implementada y probada**
(`server/core/sql-placeholders.ts`, 11 tests en `tests/sql-placeholders.test.ts`); el adaptador
`pg` en sí todavía no existe.

## La superficie que hay que portar

`server/core/db.ts` expone una clase `Db` con estos métodos. Todos son **síncronos** hoy.

| Método | Firma | En el adaptador `pg` |
| --- | --- | --- |
| `all<T>` | `(sql, ...params) => T[]` | `async (sql, ...params) => Promise<T[]>` |
| `get<T>` | `(sql, ...params) => T \| undefined` | `async` |
| `run` | `(sql, ...params) => { changes }` | `async` |
| `tx<T>` | `(fn: () => T) => T`, con savepoint si ya hay transacción | `async (fn: () => Promise<T>) => Promise<T>` |
| `memo<T>` | `(key, ttlMs, fn) => T` | ver Decisión 4 |
| `insert(table, row)` | inserta un objeto, JSON para objetos/arrays | `async` |
| `update(table, id, patch, locationId?)` | actualiza por id | `async` |
| `migrate(name, sql)` | transacción + `_migrations` | `async` |
| `changeToken()` | `total_changes():data_version` | ver Decisión 4 |
| `prepare(sql)` | statement cacheado (tope 1000) | ver Decisión 5 |
| `invalidate()`, `close()` | | `async close()`; `invalidate()` no-op |
| `pragmas()`, `optimize()` | PRAGMAs de SQLite | vacío / no-op |

Call sites medidos: `db.run` 2.467, `db.get` 1.569, `db.all` 679, `db.tx` 263.

## Decisión 1 — los `?` se traducen en el adaptador (hecho)

`?` → `$1..$n` se resuelve **una vez**, en `toPgPlaceholders`, con una máquina de estados que
entiende strings de comilla simple (con `''`), identificadores de comilla doble, `$tag$…$tag$`,
comentarios `--` y `/* */`. Así las ≈934 líneas de SQL de los 332 módulos **no se renumeran a
mano**.

**No se traduce** el operador jsonb `?`: no aparece en el código, y si hiciera falta se escribe
`OPERATOR(pg_catalog.?)` para que el traductor lo deje pasar. Un `?` traducido en silencio y mal
es peor que uno que falla ruidosamente.

## Decisión 2 — booleanos: el mayor riesgo de corrección del adaptador

SQLite guarda booleanos como 0/1 y acepta cualquiera de los dos en cualquier columna.
PostgreSQL **no**: una columna `boolean` rechaza `0`/`1` enteros y una `integer` rechaza
`true`/`false`. El adaptador, en el borde, **no conoce el tipo de la columna**.

Decisión: **mapa de tipos generado desde las migraciones**. Las 671 tablas están declaradas en
679 `CREATE TABLE`; de ahí se extrae `(tabla, columna) → tipo` y el adaptador coerciona los
parámetros de `insert`/`update`/`run` según ese mapa. Para las consultas que el mapa no cubra,
el SQL debe traer el cast explícito.

Hasta que el mapa exista (F1.1c), cualquier query que toque una columna booleana es una
trampa conocida y se prueba dirigida, no "por el suite".

## Decisión 3 — transacciones: se fija UNA conexión con `AsyncLocalStorage`

El pool de `pg` no permite que las queries de una transacción caigan en conexiones distintas.
Y dentro de `tx(fn)` hay `await` de por medio, así que un campo de instancia
(`this.currentClient`) se pisa entre requests concurrentes.

Decisión: `tx` toma un cliente del pool, lo guarda en un `AsyncLocalStorage` y **todas** las
llamadas `db.get/all/run` dentro de ese contexto de async usan ese cliente. La anidación sigue
siendo `SAVEPOINT`/`RELEASE`, como hoy.

**Y una regla que el adaptador no puede imponer solo:** ninguna transacción puede contener I/O
de red. Hoy son 263 `db.tx` en 74 módulos; con `pg` una transacción que cruce un `await` ajeno
queda abierta durante la espera. Es riesgo R-A del inventario y es auditoría de F1.2, módulo por
módulo.

## Decisión 4 — `changeToken`/`memo`: sin equivalente en PostgreSQL

`memo` se invalida comparando `total_changes()` (escrituras de esta conexión) y
`PRAGMA data_version` (commits de otro proceso). PostgreSQL no tiene ninguno de los dos.

Decisión: se elimina la invalidación por token. `memo` pasa a ser **solo TTL** y se limpia
explícitamente cuando el adaptador escribe. Es más conservador (puede cachear de más hasta el
TTL) y por eso el TTL de cada llamada tiene que revisarse: no es un cambio de sintaxis.

## Decisión 5 — sin statement cache en el adaptador `pg`

El `Db` de hoy cachea hasta 1000 statements preparados por texto SQL, lo que asume una sola
conexión. Con un pool, cada conexión tiene su propio estado preparado.

Decisión: el adaptador `pg` **no** cachea statements y `invalidate()` es no-op. El cache de
1000 se queda solo para el camino SQLite que todavía existe. Consecuencia a medir en F1.7: cada
query sin cache paga el parseo; si el benchmark lo hace intolerable, se cachea **por conexión**,
no por texto.

## Decisión 6 — `pragmas()` y `optimize()` se vacían

No hay equivalente de los PRAGMAs de tuning. `pragmas()` devuelve `{}` y `optimize()` es no-op.
Las 33 ocurrencias de `PRAGMA` del servidor se auditan aparte en F1.3; no se traducen acá.

## Orden de implementación de F1.1

| Paso | Qué | Estado |
| --- | --- | --- |
| F1.1a | Traductor de placeholders + tests | **hecho** (`sql-placeholders.ts`, 11 tests) |
| F1.1b | Adaptador `pg` con las decisiones 2–6 + test de contrato contra el Postgres del compose (se saltea si no hay base) | pendiente |
| F1.1c | Mapa de tipos `(tabla, columna)` generado desde los 679 `CREATE TABLE` | pendiente |
| F1.2 | Cascada asíncrona: 332 módulos, 4.985 call sites, 263 transacciones | pendiente |
