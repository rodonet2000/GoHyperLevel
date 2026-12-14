# Política de upstream y cumplimiento AGPL

Reglas del fork `saasmlm/hyperlevel` sobre `BAISESYSTEMS/GoHyperLevel`. Existen por dos
razones concretas: la licencia (S3) y el riesgo R2 del plan — que la divergencia convierta
cada release de upstream en un conflicto sobre 415 archivos.

## 1. AGPL-3.0 (S3)

1. `LICENSE`, `NOTICE` y las cabeceras de copyright quedan **intactas**. No se reescriben ni
   se resumen.
2. Todo módulo propio (`server/modules/mlm/*`) se publica bajo AGPL-3.0 con su propio aviso.
3. El servicio se distribuye con el código fuente disponible. La obligación de §13 se cumple
   con un enlace visible en la aplicación, no con una promesa en un README.
4. El chequeo de licencias de upstream (`npm run licenses`, `scripts/check-licenses.mjs`)
   sigue corriendo en CI. Si una dependencia nuestra lo rompe, se resuelve la dependencia,
   no el chequeo.
5. Sin marcas de terceros. El producto se presenta con nombre propio.

**Regla de oro:** nada de este repositorio se asume privado. Cada commit debe poder
publicarse tal cual.

## 2. Remotos

| Remoto | URL | Rol |
| --- | --- | --- |
| `origin` | fork propio | nuestros commits; **pendiente de autorización** |
| `upstream` | `https://github.com/BAISESYSTEMS/GoHyperLevel.git` | solo lectura |

Mientras `origin` no exista, `upstream` es el único remoto y el trabajo vive en una rama
local. No se hace `push` a `upstream`: no tenemos permiso de escritura y no lo pedimos.

## 3. Reglas de convivencia con upstream

1. **Nunca editar archivos que upstream mantiene activos**, salvo los tres que la migración
   a PostgreSQL obliga a tocar: `server/core/db.ts`, `server/index.ts` y
   `server/modules/index.ts`.
2. Lo nuevo va en **archivos nuevos** siempre que se pueda: `docker-compose.postgres.yml`,
   `postgres/init/*.sql`, `docs/*.md`, `server/modules/mlm/*`. Un archivo nuevo nunca produce
   conflicto de merge.
3. **Nada de reformateos.** No se corre Prettier ni se reordena un archivo heredado entero:
   convierte un cambio de 3 líneas en un diff de 400.
4. **El adaptador Postgres se escribe como cambio contribuible upstream**, con tests, aislado
   en `server/core/`. Si upstream lo acepta, la divergencia desaparece.
5. Los releases de upstream se absorben **solo** después de que el CI propio pase completo.
   Nunca un rebase automático.

## 4. Ritmo

Rebase semanal de `main` sobre `upstream/main`, con registro en el Log de la feature doc.
Si el rebase deja más de 3 archivos heredados en conflicto, se detiene y se decide: adaptar
nuestro parche o descartar el cambio de upstream. Un rebase no se resuelve a ciegas.

## 5. Estado actual

- `upstream` configurado; `HEAD 565b193` = `upstream/main` (sin divergencia todavía).
- `origin` no existe: **bloqueado por autorización humana** (crear un repo público).
- Sin commits propios aún: cuando existan, el primer rebase queda registrado.
