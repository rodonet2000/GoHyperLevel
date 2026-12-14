# Base LATAM: qué se configura y qué falta

Estado de la localización para una operación centrada en México/LATAM. Documenta lo que ya
se resuelve por configuración, lo que exige código, y lo que **no** hay que tocar para no
divergir de upstream.

## 1. Zona horaria — se resuelve por configuración, sin código

`server/bootstrap.ts:18` crea la primera sub-cuenta así:

```ts
createLocation(app.db, env.PGHL_COMPANY_NAME || 'Meine Firma', env.PGHL_TIMEZONE || 'Europe/Berlin');
```

Por lo tanto, para que el alta nazca en México alcanza con la variable de entorno:

```
PGHL_TIMEZONE=America/Mexico_City
```

**No hace falta editar código, ni `createLocation`, ni ningún módulo.** Los `|| 'Europe/Berlin'`
dispersos en ~30 módulos (`ads.ts`, `ads-rules.ts`, `agent-custom.ts`, etc.) son fallbacks que
solo actúan si la sub-cuenta no tiene zona horaria, y `createLocation` siempre la escribe. No
se tocan: cambiarlos sería divergencia sin beneficio.

También conviene fijar:

```
PGHL_COMPANY_NAME=<nombre de la organización>
PGHL_BASE_URL=https://<dominio>
```

## 2. Idioma — ya existe

Español es el tercer idioma desde la 1.0.78 (CHANGELOG). No hay trabajo pendiente acá.

## 3. Moneda — **no existe default de alta.** Este es el hueco real

Evidencia:

- `server/modules/core.ts:103-114` — `createLocation(db, name, timezone = 'Europe/Berlin', extra = {})`
  escribe `id`, `name`, `timezone`, `email`, `phone`, `address`, `website`, `settings`,
  `created_at`. **No hay moneda en el alta.**
- `server/core/util.ts:140` — `centsToMoney(cents, currency = 'EUR')`. Es un default de
  *formato*, no del dato: si una sub-cuenta nunca configuró moneda, se muestra EUR.

No existe ninguna variable de entorno para esto. Por lo tanto el criterio de aceptación que
el plan había escrito para F0.4 ("un alta nueva crea la sub-cuenta en MXN sin tocar código")
**no es alcanzable** y se corrige:

| Antes | Ahora |
| --- | --- |
| F0.4: alta en MXN por configuración | F0.4: zona horaria por configuración (hecho) + **F0.4b: default de moneda en el alta** |

### F0.4b — qué hay que hacer

Una línea en el alta, más el default en `settings`:

1. Agregar `currency` al objeto que construye `createLocation` (`core.ts:104-114`), tomado de
   `extra.currency ?? <variable de moneda de la instancia> ?? 'EUR'`.
2. Documentar esa variable junto a las demás en `docs/self-hosting.md`.

Es un cambio de **una línea de código real** en un archivo heredado. Se implementa con la
variable en `MXN` y se ofrece como contribución upstream (política de upstream §3.4),
porque un default de moneda configurable le sirve a cualquiera que no opere en euros.

**No se implementó todavía**: convertir el default de moneda de toda la instancia toca
facturación e importes (`invoicing`, `payments`, `saas`). Merece su propia unidad con test,
no un cambio al pasar. Queda como primera tarea de la rama de localización.

## 4. Identificadores fiscales y series de facturación

Fuera de esta base: corresponde a F9.1 (RFC/NIT/RUT) y a la decisión abierta §6.1 del plan
(CFDI 4.0 si se factura desde México). No se adelanta acá.

## 5. Qué hace hoy un operador para un alta en México

1. `PGHL_TIMEZONE=America/Mexico_City` y `PGHL_COMPANY_NAME` en el entorno del contenedor.
2. Levantar el stack.
3. En la interfaz, configurar la moneda de la sub-cuenta en ajustes (no hay default).

El paso 3 es manual hasta que exista F0.4b.
