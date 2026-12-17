# Plan de desarrollo y estado

Última actualización: 17/12/2026 (versión 2).

## Arquitectura

- **Next.js 16** con Cache Components: las páginas públicas se prerenderizan y sus datos se cachean
  con etiquetas (`club`, `pistas`, `horarios`, `precios`, `noticias`) que la administración invalidará
  al editar. La disponibilidad se consulta en cada petición.
- **Supabase**: PostgreSQL con RLS, Auth (correo y contraseña) y Storage (buckets `pistas`, `noticias`).
- **Lógica crítica en la base de datos** (`supabase/migrations/…_funciones_reservas.sql`):
  `crear_reserva`, `crear_reserva_admin`, `cancelar_reserva`, `cambiar_estado_reserva`,
  `disponibilidad`, `calcular_precio`, `intervalos_apertura`. Funciones internas en el esquema
  `interno`, no expuesto por la API.
- **Despliegue previsto**: Vercel + proyecto Supabase en la nube (región UE).

## Modelo de datos

| Tabla | Contenido |
|---|---|
| `configuracion_club` | Fila única: contacto, política de reservas y cancelación, `modo_demo` |
| `perfiles` | 1:1 con `auth.users`; rol `cliente`/`empleado`/`administrador`. Los clientes son perfiles: no hay tabla `clientes` para no duplicar datos |
| `pistas`, `pistas_fotos` | Pistas, estado (activa, inactiva, mantenimiento) y fotos en Storage |
| `horarios_apertura` | Horario semanal general (`pista_id` nulo) o por pista |
| `horarios_especiales` | Festivos, cierres y excepciones por fecha; prevalecen sobre el semanal |
| `bloqueos_pistas` | Intervalos bloqueados por pista (mantenimiento, torneo, clase…) |
| `reglas_precios` | Tarifas por días, franja, pista, duración, vigencia y prioridad |
| `promociones` | Códigos de descuento con vigencia y límites de uso |
| `reservas` | Reserva con precio fijado en servidor; restricción de exclusión anti-solapes |
| `reservas_jugadores` | Jugadores adicionales (tabla auxiliar) |
| `reservas_historial` | Cada cambio de estado, con actor (tabla auxiliar) |
| `lista_espera` | Preparada para una fase posterior |
| `noticias` | Noticias, torneos, eventos, avisos |
| `notificaciones` | Registro de correos/WhatsApp; sin proveedor quedan `sin_configurar` |
| `mensajes_contacto` | Formulario de contacto |
| `actividad_administrativa` | Registro automático de cambios hechos por staff |

**Estados de reserva**: `pendiente` y `confirmada` ocupan la franja; `cancelada` la libera;
`completada` y `no_presentada` son históricos. Con `confirmacion_automatica` (por defecto) las
reservas web nacen confirmadas; si se desactiva, nacen pendientes y caducan a los
`minutos_expiracion_pendiente`. Una tarea pg_cron cada 5 minutos expira pendientes y marca como
completadas las pasadas.

## Fases

| # | Fase | Estado |
|---|---|---|
| 1 | Auditoría, requisitos, arquitectura y diseño | ✅ Hecho |
| 2 | Estructura de la web pública e inicio | ✅ Primera versión |
| 3 | Esquema de BD, migraciones, Auth/perfiles y RLS | ✅ Hecho (registro, acceso, recuperación, perfil) |
| 4 | Pistas, horarios, precios y configuración | ✅ Hecho: edición desde el panel (pistas, fotos, horarios, festivos, tarifas, configuración) |
| 5 | Motor de reservas y disponibilidad real | ✅ Hecho: rejilla → duración → precio → confirmar → justificante |
| 6 | Panel administrativo y calendario | ✅ Hecho: resumen, calendario diario, reservas (filtros, detalle, cobro, notas, CSV), reserva manual, bloqueos, clientes, mensajes |
| 7 | Cuenta de cliente, historial y cancelaciones | ✅ Hecho (cancelación según política) |
| 8 | Notificaciones, promociones y noticias | ✅ Noticias (panel + web), códigos promocionales, avisos de reserva por correo (registrados en `notificaciones`; se envían con Resend cuando haya clave) |
| 9 | SEO, responsive, accesibilidad y rendimiento | 🟡 Metadatos, sitemap, robots, JSON-LD |
| 10 | Pruebas integrales, seguridad, documentación y despliegue | 🟡 Pruebas BD y concurrencia |

## Pruebas actuales

- `supabase/tests/contenido_test.sql`: 9 pruebas de permisos de noticias, promociones y notificaciones.
- `supabase/tests/reservas_test.sql`: 35 pruebas (precios, solapes, reservas contiguas, horario
  semanal y especial, bloqueos, mantenimiento, duraciones, antelación, límite por cliente, RLS,
  ascenso de rol, cancelación, promociones, reserva manual, exclusión directa en BD, historial).
- `tests/integracion/concurrencia.test.ts`: 8 clientes reservan la misma franja a la vez; solo 1 lo consigue.
- `src/**/*.test.ts`: formato, rejilla de disponibilidad y política de cancelación.
- Panel probado en navegador (escritorio y móvil): reserva manual, solape bloqueado, bloqueo, CSV, tarifa y festivo visibles en la web pública, subir/borrar foto, configuración.
- Flujo completo probado en navegador (Playwright, iPhone): elegir franja sin sesión → registro → vuelve con la selección → confirmar → justificante → Mi cuenta → cancelar.

## Datos pendientes de confirmar por el club

- Número de pistas, nombres, características y fotos (directorios públicos dicen 3 indoor, sin verificar).
- Horario semanal, festivos y cierres.
- Tarifas (por hora o por duración, franjas, fines de semana, socios, bonos).
- Duraciones de reserva permitidas, antelación máxima y número máximo de reservas por cliente.
- Política de cancelación (horas mínimas). Sin ella el cliente no puede cancelar online.
- Teléfono (+34 650 44 44 49, sin confirmar), correo y WhatsApp.
- Datos legales del titular (razón social, NIF) para aviso legal y privacidad.
- Formas de pago en el club.

## Credenciales y decisiones del propietario

- Proyecto de Supabase (región UE) y su `project_ref`.
- Cuenta de Vercel y dominio.
- Clave de Resend y remitente verificado para correos (`RESEND_API_KEY`, `EMAIL_REMITENTE`). Sin ellos los avisos quedan guardados como «sin configurar».
- `CRON_SECRET` y un cron (Vercel Cron) a `/api/tareas/avisos` para reintentar avisos pendientes.
- Stripe (fase posterior).
