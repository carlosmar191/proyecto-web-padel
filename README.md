# CLUB PÁDEL LA RODA — Plataforma web

Web pública, reservas de pistas, cuentas de clientes y panel de administración para
CLUB PÁDEL LA RODA (La Roda, Albacete). Especificación: `CONTEXTO_PROYECTO_CLUB_PADEL_LA_RODA.md`
(en los archivos del proyecto). Plan y estado: [`docs/PLAN.md`](docs/PLAN.md).

## Tecnología

Next.js 16 (App Router, Cache Components) · React 19 · TypeScript · Tailwind CSS 4 · Lucide ·
Supabase (PostgreSQL, Auth, Storage) · Vitest · pgTAP.

## Puesta en marcha (local)

Requisitos: Node 22+, Docker.

```bash
npm install
npm run db:start          # Supabase local (aplica migraciones y supabase/seed.sql de DEMO)
cp .env.example .env.local  # y rellena con los valores que imprime `npx supabase status`
npm run dev               # http://localhost:3000
```

### Primer administrador

Regístrate en `/registro` con tu correo y después, en la base de datos (local o SQL Editor de Supabase):

```sql
update public.perfiles set rol = 'administrador' where email = 'tu-correo@ejemplo.com';
```

El rol `empleado` da acceso al panel (`/admin`) sin poder tocar tarifas ni configuración.
Los clientes no pueden cambiarse el rol a sí mismos (lo impide un disparador en la BD).

## Correos

Los avisos de reserva (recibida, confirmada, cancelada) se guardan siempre en la tabla `notificaciones`.
Con `RESEND_API_KEY` y `EMAIL_REMITENTE` se envían por Resend justo después de responder al usuario;
`/api/tareas/avisos` (protegida con `CRON_SECRET`) reintenta los pendientes. Sin clave quedan como `sin_configurar`
y el panel lo indica en el detalle de cada reserva.

## Pruebas

```bash
npm run test              # lógica TypeScript (Vitest)
npm run test:db           # base de datos: solapes, horarios, precios, RLS… (pgTAP)
npm run test:integracion  # concurrencia real contra Supabase local
npm run lint && npm run typecheck && npm run build
```

## Estructura

```
supabase/
  migrations/   esquema, funciones de reserva y RLS (fuente de verdad de la BD)
  tests/        pruebas pgTAP
  seed.sql      datos de DEMOSTRACIÓN solo para local (modo_demo = true)
src/
  app/(publico)/  páginas públicas: inicio, reservar, pistas, precios, horarios, contacto, legal
  components/     componentes de interfaz
  lib/datos/      acceso a datos públicos (cacheados con etiquetas)
  lib/reservas/   cálculo de la rejilla de disponibilidad
  lib/supabase/   clientes y tipos generados (`npx supabase gen types typescript --local`)
tests/integracion/ pruebas contra Supabase local
```

## Reglas importantes

- Ningún dato comercial (horarios, precios, pistas, condiciones) se inventa: se configura desde la
  base de datos/administración. Los datos de `seed.sql` son de demostración y la web lo indica.
- Las reservas solo se crean mediante funciones de la base de datos que validan horario, bloqueos,
  duración, antelación, límite por cliente y calculan el precio. Una restricción de exclusión de
  PostgreSQL impide solapes aunque lleguen peticiones simultáneas.
- La clave secreta de Supabase nunca se usa en el navegador.
