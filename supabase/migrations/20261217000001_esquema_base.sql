-- =====================================================================
-- CLUB PÁDEL LA RODA — Esquema base
-- Nomenclatura: español, snake_case. Instantes en timestamptz (UTC en BD),
-- horas de apertura como hora local de Europe/Madrid.
-- =====================================================================

create extension if not exists btree_gist with schema extensions;
create extension if not exists pgcrypto with schema extensions;

-- ---------------------------------------------------------------------
-- Tipos
-- ---------------------------------------------------------------------
create type public.rol_usuario as enum ('cliente', 'empleado', 'administrador');
create type public.estado_pista as enum ('activa', 'inactiva', 'mantenimiento');
create type public.estado_reserva as enum ('pendiente', 'confirmada', 'cancelada', 'completada', 'no_presentada');
create type public.origen_reserva as enum ('web', 'administracion');
create type public.tipo_bloqueo as enum ('mantenimiento', 'evento', 'torneo', 'clase', 'otro');
create type public.estado_noticia as enum ('borrador', 'publicada', 'archivada');
create type public.categoria_noticia as enum ('noticia', 'torneo', 'evento', 'promocion', 'anuncio', 'horario');
create type public.tipo_descuento as enum ('porcentaje', 'importe_fijo');
create type public.canal_notificacion as enum ('email', 'whatsapp', 'sms');
create type public.estado_notificacion as enum ('pendiente', 'enviada', 'fallida', 'sin_configurar');

-- ---------------------------------------------------------------------
-- Utilidad: actualizar actualizado_en
-- ---------------------------------------------------------------------
create or replace function public.tocar_actualizado_en()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.actualizado_en := now();
  return new;
end;
$$;

-- ---------------------------------------------------------------------
-- Configuración del club (fila única)
-- Todo dato comercial empieza vacío o marcado como no confirmado.
-- ---------------------------------------------------------------------
create table public.configuracion_club (
  id                          smallint primary key default 1 check (id = 1),
  nombre                      text not null default 'CLUB PÁDEL LA RODA',
  eslogan                     text,
  descripcion                 text,
  direccion                   text not null default 'Polígono Industrial El Salvador, Av. Quinta, Parcela 43 s/n, 02630 La Roda, Albacete, España',
  telefono                    text default '+34 650 44 44 49',
  telefono_confirmado         boolean not null default false,
  email                       text,
  whatsapp                    text,
  google_maps_url             text default 'https://www.google.com/maps/search/?api=1&query=CLUB%20P%C3%81DEL%20LA%20RODA.%20POLIGONO%20EL%20SALVADOR%2C%20Av.%20Quinta%2C%20PARCELA%2043%20S%2FN%2C%2002630%20ALBACETE%2C%20Albacete',
  latitud                     numeric(9, 6),
  longitud                    numeric(9, 6),
  indicaciones                text,
  zona_horaria                text not null default 'Europe/Madrid',
  -- Reservas
  reservas_habilitadas        boolean not null default false,
  duraciones_permitidas       smallint[] not null default '{60,90,120}' check (array_length(duraciones_permitidas, 1) >= 1),
  intervalo_inicio_minutos    smallint not null default 30 check (intervalo_inicio_minutos in (15, 30, 60)),
  antelacion_minima_minutos   integer not null default 0 check (antelacion_minima_minutos >= 0),
  antelacion_maxima_dias      integer not null default 14 check (antelacion_maxima_dias between 1 and 365),
  max_reservas_activas_cliente smallint not null default 3 check (max_reservas_activas_cliente >= 1),
  -- null = la política de cancelación no está configurada: el cliente no puede cancelar online
  horas_minimas_cancelacion   integer check (horas_minimas_cancelacion >= 0),
  confirmacion_automatica     boolean not null default true,
  minutos_expiracion_pendiente integer not null default 30 check (minutos_expiracion_pendiente > 0),
  jugadores_por_reserva       smallint not null default 4 check (jugadores_por_reserva between 1 and 8),
  pedir_nombres_jugadores     boolean not null default false,
  -- Textos legales: pendientes de revisión por el responsable
  texto_condiciones_reserva   text,
  -- Datos de demostración: si es true, la web muestra un aviso visible
  modo_demo                   boolean not null default false,
  creado_en                   timestamptz not null default now(),
  actualizado_en              timestamptz not null default now()
);
comment on table public.configuracion_club is 'Fila única con los datos editables del club y la política de reservas.';
comment on column public.configuracion_club.horas_minimas_cancelacion is 'null = política no configurada: solo administración puede cancelar.';
create trigger tr_configuracion_club_actualizado before update on public.configuracion_club
  for each row execute function public.tocar_actualizado_en();
insert into public.configuracion_club (id) values (1);

-- ---------------------------------------------------------------------
-- Perfiles (1:1 con auth.users). Los clientes son perfiles con rol cliente;
-- no se crea una tabla "clientes" aparte para no duplicar datos.
-- ---------------------------------------------------------------------
create table public.perfiles (
  id                      uuid primary key references auth.users (id) on delete cascade,
  email                   text not null,
  nombre                  text not null default '' check (char_length(nombre) <= 80),
  apellidos               text not null default '' check (char_length(apellidos) <= 120),
  telefono                text check (telefono is null or telefono ~ '^\+?[0-9 ]{9,20}$'),
  rol                     public.rol_usuario not null default 'cliente',
  activo                  boolean not null default true,
  notas_internas          text,
  acepta_comunicaciones   boolean not null default false,
  creado_en               timestamptz not null default now(),
  actualizado_en          timestamptz not null default now()
);
create index idx_perfiles_rol on public.perfiles (rol);
create index idx_perfiles_email on public.perfiles (lower(email));
create trigger tr_perfiles_actualizado before update on public.perfiles
  for each row execute function public.tocar_actualizado_en();

-- ---------------------------------------------------------------------
-- Pistas
-- ---------------------------------------------------------------------
create table public.pistas (
  id                uuid primary key default gen_random_uuid(),
  nombre            text not null check (char_length(nombre) between 1 and 60),
  slug              text not null unique check (slug ~ '^[a-z0-9-]+$'),
  numero            smallint unique,
  descripcion       text,
  cubierta          boolean,
  caracteristicas   text[] not null default '{}',
  estado            public.estado_pista not null default 'activa',
  motivo_estado     text,
  orden             smallint not null default 0,
  creado_en         timestamptz not null default now(),
  actualizado_en    timestamptz not null default now()
);
create trigger tr_pistas_actualizado before update on public.pistas
  for each row execute function public.tocar_actualizado_en();

create table public.pistas_fotos (
  id              uuid primary key default gen_random_uuid(),
  pista_id        uuid not null references public.pistas (id) on delete cascade,
  ruta            text not null,          -- ruta en Storage (bucket "pistas")
  texto_alternativo text not null default '',
  orden           smallint not null default 0,
  creado_en       timestamptz not null default now()
);
create index idx_pistas_fotos_pista on public.pistas_fotos (pista_id, orden);

-- ---------------------------------------------------------------------
-- Horarios
-- pista_id null = horario general del club; con pista_id = horario propio de esa pista.
-- dia_semana: 1 = lunes … 7 = domingo (ISO).
-- ---------------------------------------------------------------------
create table public.horarios_apertura (
  id              uuid primary key default gen_random_uuid(),
  pista_id        uuid references public.pistas (id) on delete cascade,
  dia_semana      smallint not null check (dia_semana between 1 and 7),
  hora_apertura   time not null,
  hora_cierre     time not null,
  creado_en       timestamptz not null default now(),
  actualizado_en  timestamptz not null default now(),
  check (hora_cierre > hora_apertura)
);
create index idx_horarios_apertura_dia on public.horarios_apertura (dia_semana, pista_id);
create trigger tr_horarios_apertura_actualizado before update on public.horarios_apertura
  for each row execute function public.tocar_actualizado_en();

-- Festivos, excepciones y cierres. Prevalecen sobre horarios_apertura en su fecha.
create table public.horarios_especiales (
  id              uuid primary key default gen_random_uuid(),
  pista_id        uuid references public.pistas (id) on delete cascade,
  fecha           date not null,
  cerrado         boolean not null default false,
  hora_apertura   time,
  hora_cierre     time,
  motivo          text,
  publico         boolean not null default true,
  creado_en       timestamptz not null default now(),
  actualizado_en  timestamptz not null default now(),
  check (
    (cerrado and hora_apertura is null and hora_cierre is null)
    or (not cerrado and hora_apertura is not null and hora_cierre is not null and hora_cierre > hora_apertura)
  )
);
create index idx_horarios_especiales_fecha on public.horarios_especiales (fecha, pista_id);
create trigger tr_horarios_especiales_actualizado before update on public.horarios_especiales
  for each row execute function public.tocar_actualizado_en();

-- Bloqueos puntuales de una pista (mantenimiento, torneos, clases…)
create table public.bloqueos_pistas (
  id              uuid primary key default gen_random_uuid(),
  pista_id        uuid not null references public.pistas (id) on delete cascade,
  inicio          timestamptz not null,
  fin             timestamptz not null,
  tipo            public.tipo_bloqueo not null default 'otro',
  motivo          text,
  creado_por      uuid references public.perfiles (id) on delete set null,
  creado_en       timestamptz not null default now(),
  actualizado_en  timestamptz not null default now(),
  check (fin > inicio)
);
create index idx_bloqueos_pistas_periodo on public.bloqueos_pistas using gist (pista_id, tstzrange(inicio, fin, '[)'));
create trigger tr_bloqueos_pistas_actualizado before update on public.bloqueos_pistas
  for each row execute function public.tocar_actualizado_en();

-- ---------------------------------------------------------------------
-- Tarifas
-- Una regla fija el precio total de una reserva que EMPIEZA dentro de la franja.
-- duracion_minutos null = precio por 60 minutos, proporcional a la duración.
-- pista_id null = todas las pistas. Gana la regla de mayor prioridad; a igual
-- prioridad, la específica de pista y la de duración exacta.
-- ---------------------------------------------------------------------
create table public.reglas_precios (
  id                uuid primary key default gen_random_uuid(),
  nombre            text not null,
  descripcion       text,
  pista_id          uuid references public.pistas (id) on delete cascade,
  dias_semana       smallint[] not null default '{1,2,3,4,5,6,7}'
                    check (dias_semana <@ '{1,2,3,4,5,6,7}'::smallint[] and array_length(dias_semana, 1) >= 1),
  hora_desde        time not null default '00:00',
  hora_hasta        time not null default '23:59:59',
  duracion_minutos  smallint check (duracion_minutos > 0),
  precio_centimos   integer not null check (precio_centimos >= 0),
  prioridad         smallint not null default 0,
  vigente_desde     date,
  vigente_hasta     date,
  activa            boolean not null default true,
  visible_publico   boolean not null default true,
  creado_en         timestamptz not null default now(),
  actualizado_en    timestamptz not null default now(),
  check (hora_hasta > hora_desde),
  check (vigente_hasta is null or vigente_desde is null or vigente_hasta >= vigente_desde)
);
create index idx_reglas_precios_activa on public.reglas_precios (activa, pista_id);
create trigger tr_reglas_precios_actualizado before update on public.reglas_precios
  for each row execute function public.tocar_actualizado_en();

-- ---------------------------------------------------------------------
-- Promociones / códigos
-- ---------------------------------------------------------------------
create table public.promociones (
  id                uuid primary key default gen_random_uuid(),
  codigo            text not null unique check (codigo ~ '^[A-Z0-9_-]{3,30}$'),
  descripcion       text,
  tipo              public.tipo_descuento not null,
  valor             integer not null check (valor > 0), -- porcentaje (1-100) o céntimos
  vigente_desde     timestamptz,
  vigente_hasta     timestamptz,
  usos_maximos      integer check (usos_maximos > 0),
  usos_por_cliente  integer check (usos_por_cliente > 0),
  activa            boolean not null default true,
  creado_en         timestamptz not null default now(),
  actualizado_en    timestamptz not null default now(),
  check (tipo <> 'porcentaje' or valor <= 100)
);
create trigger tr_promociones_actualizado before update on public.promociones
  for each row execute function public.tocar_actualizado_en();

-- ---------------------------------------------------------------------
-- Reservas
-- ---------------------------------------------------------------------
create table public.reservas (
  id                      uuid primary key default gen_random_uuid(),
  codigo                  text not null unique,
  perfil_id               uuid references public.perfiles (id) on delete restrict,
  -- Para reservas manuales sin cuenta (teléfono, mostrador)
  nombre_contacto         text,
  telefono_contacto       text,
  pista_id                uuid not null references public.pistas (id) on delete restrict,
  inicio                  timestamptz not null,
  fin                     timestamptz not null,
  estado                  public.estado_reserva not null default 'confirmada',
  origen                  public.origen_reserva not null default 'web',
  precio_centimos         integer not null check (precio_centimos >= 0),
  precio_base_centimos    integer not null check (precio_base_centimos >= 0),
  regla_precio_id         uuid references public.reglas_precios (id) on delete set null,
  promocion_id            uuid references public.promociones (id) on delete set null,
  -- Pagos: no se registran cobros online todavía (integración futura)
  pagado                  boolean not null default false,
  notas                   text,
  expira_en               timestamptz,
  cancelada_en            timestamptz,
  cancelada_por           uuid references public.perfiles (id) on delete set null,
  motivo_cancelacion      text,
  creado_por              uuid references public.perfiles (id) on delete set null,
  creado_en               timestamptz not null default now(),
  actualizado_en          timestamptz not null default now(),
  check (fin > inicio),
  check (perfil_id is not null or nombre_contacto is not null),
  -- Garantía en base de datos: una pista no puede tener dos reservas que ocupen
  -- franjas solapadas. Solo las canceladas liberan la franja.
  constraint reservas_sin_solapes exclude using gist (
    pista_id with =,
    tstzrange(inicio, fin, '[)') with &&
  ) where (estado <> 'cancelada')
);
create index idx_reservas_perfil on public.reservas (perfil_id, inicio desc);
create index idx_reservas_inicio on public.reservas (inicio);
create index idx_reservas_estado on public.reservas (estado);
create trigger tr_reservas_actualizado before update on public.reservas
  for each row execute function public.tocar_actualizado_en();

-- Jugadores adicionales de una reserva
create table public.reservas_jugadores (
  id            uuid primary key default gen_random_uuid(),
  reserva_id    uuid not null references public.reservas (id) on delete cascade,
  perfil_id     uuid references public.perfiles (id) on delete set null,
  nombre        text not null check (char_length(nombre) between 1 and 120),
  orden         smallint not null default 0,
  creado_en     timestamptz not null default now()
);
create index idx_reservas_jugadores_reserva on public.reservas_jugadores (reserva_id);

-- Historial de cambios de estado (no se borran reservas)
create table public.reservas_historial (
  id               bigint generated always as identity primary key,
  reserva_id       uuid not null references public.reservas (id) on delete cascade,
  estado_anterior  public.estado_reserva,
  estado_nuevo     public.estado_reserva not null,
  detalle          jsonb not null default '{}',
  actor_id         uuid references public.perfiles (id) on delete set null,
  creado_en        timestamptz not null default now()
);
create index idx_reservas_historial_reserva on public.reservas_historial (reserva_id, creado_en);

-- Lista de espera (arquitectura preparada; se activará en una fase posterior)
create table public.lista_espera (
  id            uuid primary key default gen_random_uuid(),
  perfil_id     uuid not null references public.perfiles (id) on delete cascade,
  pista_id      uuid references public.pistas (id) on delete cascade,
  inicio        timestamptz not null,
  fin           timestamptz not null,
  avisado_en    timestamptz,
  creado_en     timestamptz not null default now(),
  check (fin > inicio)
);

-- ---------------------------------------------------------------------
-- Noticias
-- ---------------------------------------------------------------------
create table public.noticias (
  id              uuid primary key default gen_random_uuid(),
  titulo          text not null check (char_length(titulo) between 3 and 160),
  slug            text not null unique check (slug ~ '^[a-z0-9-]+$'),
  resumen         text,
  contenido       text not null default '',
  imagen_ruta     text,
  categoria       public.categoria_noticia not null default 'noticia',
  estado          public.estado_noticia not null default 'borrador',
  publicada_en    timestamptz,
  autor_id        uuid references public.perfiles (id) on delete set null,
  creado_en       timestamptz not null default now(),
  actualizado_en  timestamptz not null default now()
);
create index idx_noticias_publicadas on public.noticias (estado, publicada_en desc);
create trigger tr_noticias_actualizado before update on public.noticias
  for each row execute function public.tocar_actualizado_en();

-- ---------------------------------------------------------------------
-- Notificaciones (registro real: sin proveedor configurado quedan "sin_configurar")
-- ---------------------------------------------------------------------
create table public.notificaciones (
  id              uuid primary key default gen_random_uuid(),
  perfil_id       uuid references public.perfiles (id) on delete set null,
  destinatario    text not null,
  canal           public.canal_notificacion not null default 'email',
  tipo            text not null, -- reserva_confirmada, reserva_cancelada, recordatorio, contacto...
  asunto          text,
  contenido       text not null,
  reserva_id      uuid references public.reservas (id) on delete set null,
  estado          public.estado_notificacion not null default 'pendiente',
  error           text,
  programada_para timestamptz not null default now(),
  enviada_en      timestamptz,
  creado_en       timestamptz not null default now()
);
create index idx_notificaciones_estado on public.notificaciones (estado, programada_para);

-- Mensajes del formulario de contacto
create table public.mensajes_contacto (
  id          uuid primary key default gen_random_uuid(),
  nombre      text not null check (char_length(nombre) between 2 and 120),
  email       text not null check (email ~* '^[^@\s]+@[^@\s]+\.[^@\s]+$'),
  telefono    text,
  mensaje     text not null check (char_length(mensaje) between 10 and 4000),
  leido       boolean not null default false,
  creado_en   timestamptz not null default now()
);

-- ---------------------------------------------------------------------
-- Registro de actividad administrativa
-- ---------------------------------------------------------------------
create table public.actividad_administrativa (
  id            bigint generated always as identity primary key,
  actor_id      uuid references public.perfiles (id) on delete set null,
  accion        text not null,
  entidad       text not null,
  entidad_id    text,
  detalle       jsonb not null default '{}',
  creado_en     timestamptz not null default now()
);
create index idx_actividad_fecha on public.actividad_administrativa (creado_en desc);
