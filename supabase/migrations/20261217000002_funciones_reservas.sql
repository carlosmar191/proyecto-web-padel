-- =====================================================================
-- Funciones de negocio: roles, horarios, precios y motor de reservas.
-- Toda reserva pasa por estas funciones; el navegador nunca fija precios
-- ni escribe directamente en public.reservas.
-- Errores: se lanzan con mensajes en MAYÚSCULAS_CON_GUIONES que la web traduce.
-- =====================================================================

create schema if not exists interno;
revoke all on schema interno from public, anon, authenticated;

-- ---------------------------------------------------------------------
-- Roles
-- ---------------------------------------------------------------------
create or replace function public.es_staff()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1 from public.perfiles
    where id = auth.uid() and activo and rol in ('empleado', 'administrador')
  );
$$;

create or replace function public.es_admin()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1 from public.perfiles
    where id = auth.uid() and activo and rol = 'administrador'
  );
$$;

-- ---------------------------------------------------------------------
-- Alta de perfiles al registrarse
-- ---------------------------------------------------------------------
create or replace function interno.crear_perfil_nuevo_usuario()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_tel text := nullif(trim(new.raw_user_meta_data ->> 'telefono'), '');
begin
  if v_tel is not null and v_tel !~ '^\+?[0-9 ]{9,20}$' then
    v_tel := null;
  end if;
  insert into public.perfiles (id, email, nombre, apellidos, telefono, acepta_comunicaciones)
  values (
    new.id,
    coalesce(new.email, ''),
    left(coalesce(trim(new.raw_user_meta_data ->> 'nombre'), ''), 80),
    left(coalesce(trim(new.raw_user_meta_data ->> 'apellidos'), ''), 120),
    v_tel,
    coalesce((new.raw_user_meta_data ->> 'acepta_comunicaciones')::boolean, false)
  );
  return new;
end;
$$;

create trigger tr_auth_usuario_creado
  after insert on auth.users
  for each row execute function interno.crear_perfil_nuevo_usuario();

-- Mantener el email del perfil sincronizado con Auth
create or replace function interno.sincronizar_email_perfil()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  if new.email is distinct from old.email then
    update public.perfiles set email = coalesce(new.email, '') where id = new.id;
  end if;
  return new;
end;
$$;

create trigger tr_auth_usuario_email
  after update of email on auth.users
  for each row execute function interno.sincronizar_email_perfil();

-- Un cliente puede editar sus datos, pero no su rol, estado, email ni notas internas.
create or replace function interno.proteger_campos_perfil()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  if auth.uid() is not null and not public.es_admin() then
    new.rol := old.rol;
    new.activo := old.activo;
    new.notas_internas := old.notas_internas;
    new.email := old.email;
  end if;
  if auth.uid() is not null and new.id = auth.uid() and new.rol <> old.rol then
    raise exception 'NO_PUEDES_CAMBIAR_TU_PROPIO_ROL';
  end if;
  return new;
end;
$$;

create trigger tr_perfiles_proteger before update on public.perfiles
  for each row execute function interno.proteger_campos_perfil();

-- ---------------------------------------------------------------------
-- Horarios: intervalos de apertura efectivos de una pista en una fecha local.
-- Precedencia: especial de la pista > especial del club > semanal de la pista > semanal del club.
-- ---------------------------------------------------------------------
create or replace function public.intervalos_apertura(p_pista uuid, p_fecha date)
returns table (inicio timestamptz, fin timestamptz)
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  v_tz text;
  v_dow smallint := extract(isodow from p_fecha);
begin
  select zona_horaria into v_tz from public.configuracion_club where id = 1;

  if exists (select 1 from public.horarios_especiales e where e.fecha = p_fecha and e.pista_id = p_pista) then
    return query
      select (p_fecha + e.hora_apertura) at time zone v_tz, (p_fecha + e.hora_cierre) at time zone v_tz
      from public.horarios_especiales e
      where e.fecha = p_fecha and e.pista_id = p_pista and not e.cerrado
        and not exists (select 1 from public.horarios_especiales c
                        where c.fecha = p_fecha and c.pista_id = p_pista and c.cerrado)
      order by 1;
    return;
  end if;

  if exists (select 1 from public.horarios_especiales e where e.fecha = p_fecha and e.pista_id is null) then
    return query
      select (p_fecha + e.hora_apertura) at time zone v_tz, (p_fecha + e.hora_cierre) at time zone v_tz
      from public.horarios_especiales e
      where e.fecha = p_fecha and e.pista_id is null and not e.cerrado
        and not exists (select 1 from public.horarios_especiales c
                        where c.fecha = p_fecha and c.pista_id is null and c.cerrado)
      order by 1;
    return;
  end if;

  if exists (select 1 from public.horarios_apertura h where h.dia_semana = v_dow and h.pista_id = p_pista) then
    return query
      select (p_fecha + h.hora_apertura) at time zone v_tz, (p_fecha + h.hora_cierre) at time zone v_tz
      from public.horarios_apertura h
      where h.dia_semana = v_dow and h.pista_id = p_pista
      order by 1;
    return;
  end if;

  return query
    select (p_fecha + h.hora_apertura) at time zone v_tz, (p_fecha + h.hora_cierre) at time zone v_tz
    from public.horarios_apertura h
    where h.dia_semana = v_dow and h.pista_id is null
    order by 1;
end;
$$;

-- ---------------------------------------------------------------------
-- Precio de una reserva según las reglas vigentes
-- ---------------------------------------------------------------------
create or replace function public.calcular_precio(p_pista uuid, p_inicio timestamptz, p_duracion integer)
returns table (precio_centimos integer, regla_id uuid, regla_nombre text)
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  v_tz text;
  v_local timestamp;
  r record;
begin
  select zona_horaria into v_tz from public.configuracion_club where id = 1;
  v_local := p_inicio at time zone v_tz;

  select rp.* into r
  from public.reglas_precios rp
  where rp.activa
    and (rp.pista_id is null or rp.pista_id = p_pista)
    and extract(isodow from v_local)::smallint = any (rp.dias_semana)
    and v_local::time >= rp.hora_desde and v_local::time < rp.hora_hasta
    and (rp.duracion_minutos is null or rp.duracion_minutos = p_duracion)
    and (rp.vigente_desde is null or rp.vigente_desde <= v_local::date)
    and (rp.vigente_hasta is null or rp.vigente_hasta >= v_local::date)
  order by rp.prioridad desc, (rp.pista_id is not null) desc, (rp.duracion_minutos is not null) desc, rp.creado_en desc
  limit 1;

  if not found then
    return;
  end if;

  precio_centimos := case
    when r.duracion_minutos is null then round(r.precio_centimos * p_duracion / 60.0)::integer
    else r.precio_centimos
  end;
  regla_id := r.id;
  regla_nombre := r.nombre;
  return next;
end;
$$;

-- ---------------------------------------------------------------------
-- Promociones
-- ---------------------------------------------------------------------
create or replace function interno.aplicar_promocion(p_codigo text, p_perfil uuid, p_base integer)
returns table (promocion_id uuid, precio_centimos integer)
language plpgsql
security definer
set search_path = ''
as $$
declare
  p public.promociones;
  v_usos integer;
begin
  select * into p from public.promociones where codigo = upper(trim(p_codigo)) for update;
  if not found or not p.activa
     or (p.vigente_desde is not null and p.vigente_desde > now())
     or (p.vigente_hasta is not null and p.vigente_hasta < now()) then
    raise exception 'PROMOCION_NO_VALIDA';
  end if;
  if p.usos_maximos is not null then
    select count(*) into v_usos from public.reservas r where r.promocion_id = p.id and r.estado <> 'cancelada';
    if v_usos >= p.usos_maximos then
      raise exception 'PROMOCION_AGOTADA';
    end if;
  end if;
  if p.usos_por_cliente is not null and p_perfil is not null then
    select count(*) into v_usos from public.reservas r
    where r.promocion_id = p.id and r.perfil_id = p_perfil and r.estado <> 'cancelada';
    if v_usos >= p.usos_por_cliente then
      raise exception 'PROMOCION_YA_USADA';
    end if;
  end if;
  promocion_id := p.id;
  precio_centimos := greatest(0, case
    when p.tipo = 'porcentaje' then round(p_base * (100 - p.valor) / 100.0)::integer
    else p_base - p.valor
  end);
  return next;
end;
$$;

-- ---------------------------------------------------------------------
-- Núcleo del motor de reservas (no expuesto a la API)
-- Serializa por pista con SELECT … FOR UPDATE y, además, la restricción de
-- exclusión reservas_sin_solapes garantiza que nunca haya solapes.
-- ---------------------------------------------------------------------
create or replace function interno.crear_reserva(
  p_perfil            uuid,
  p_nombre_contacto   text,
  p_telefono_contacto text,
  p_pista             uuid,
  p_inicio            timestamptz,
  p_duracion          integer,
  p_codigo_promocion  text,
  p_jugadores         text[],
  p_origen            public.origen_reserva,
  p_actor             uuid,
  p_es_staff          boolean,
  p_precio_manual     integer,
  p_notas             text
)
returns public.reservas
language plpgsql
security definer
set search_path = ''
as $$
declare
  c          public.configuracion_club;
  v_pista    public.pistas;
  v_fin      timestamptz := p_inicio + make_interval(mins => p_duracion);
  v_local    timestamp;
  v_base     integer;
  v_precio   integer;
  v_regla    uuid;
  v_promo    uuid;
  v_activas  integer;
  v_reserva  public.reservas;
  v_estado   public.estado_reserva;
  v_codigo   text;
  v_jugador  text;
  v_orden    smallint := 0;
begin
  select * into c from public.configuracion_club where id = 1;
  v_local := p_inicio at time zone c.zona_horaria;

  if p_duracion is null or p_inicio is null or p_pista is null then
    raise exception 'DATOS_INCOMPLETOS';
  end if;

  if not p_es_staff then
    if not c.reservas_habilitadas then
      raise exception 'RESERVAS_DESHABILITADAS';
    end if;
    if not (p_duracion = any (c.duraciones_permitidas)) then
      raise exception 'DURACION_NO_PERMITIDA';
    end if;
    if extract(second from v_local) <> 0
       or (extract(hour from v_local) * 60 + extract(minute from v_local))::integer % c.intervalo_inicio_minutos <> 0 then
      raise exception 'HORA_INICIO_NO_VALIDA';
    end if;
    if p_inicio < now() + make_interval(mins => c.antelacion_minima_minutos) then
      raise exception 'FUERA_DE_ANTELACION_MINIMA';
    end if;
    if p_inicio > now() + make_interval(days => c.antelacion_maxima_dias) then
      raise exception 'FUERA_DE_ANTELACION_MAXIMA';
    end if;
  else
    if p_duracion < 15 or p_duracion > 600 or p_duracion % 15 <> 0 then
      raise exception 'DURACION_NO_PERMITIDA';
    end if;
  end if;

  -- Bloqueo de la fila de la pista: serializa reservas concurrentes de la misma pista
  select * into v_pista from public.pistas where id = p_pista for update;
  if not found then
    raise exception 'PISTA_NO_ENCONTRADA';
  end if;
  if v_pista.estado <> 'activa' then
    raise exception 'PISTA_NO_DISPONIBLE';
  end if;

  -- Debe caber completa en un intervalo de apertura de su fecha local
  if not exists (
    select 1 from public.intervalos_apertura(p_pista, v_local::date) a
    where a.inicio <= p_inicio and a.fin >= v_fin
  ) then
    raise exception 'FUERA_DE_HORARIO';
  end if;

  if exists (
    select 1 from public.bloqueos_pistas b
    where b.pista_id = p_pista and tstzrange(b.inicio, b.fin, '[)') && tstzrange(p_inicio, v_fin, '[)')
  ) then
    raise exception 'FRANJA_BLOQUEADA';
  end if;

  if exists (
    select 1 from public.reservas r
    where r.pista_id = p_pista and r.estado <> 'cancelada'
      and tstzrange(r.inicio, r.fin, '[)') && tstzrange(p_inicio, v_fin, '[)')
  ) then
    raise exception 'FRANJA_OCUPADA';
  end if;

  if not p_es_staff and p_perfil is not null then
    select count(*) into v_activas from public.reservas r
    where r.perfil_id = p_perfil and r.estado in ('pendiente', 'confirmada') and r.fin > now();
    if v_activas >= c.max_reservas_activas_cliente then
      raise exception 'LIMITE_RESERVAS_ACTIVAS';
    end if;
  end if;

  -- Precio calculado en servidor
  select cp.precio_centimos, cp.regla_id into v_base, v_regla
  from public.calcular_precio(p_pista, p_inicio, p_duracion) cp;
  if p_es_staff and p_precio_manual is not null then
    if p_precio_manual < 0 then
      raise exception 'PRECIO_NO_VALIDO';
    end if;
    v_base := p_precio_manual;
    v_regla := null;
  end if;
  if v_base is null then
    raise exception 'TARIFA_NO_CONFIGURADA';
  end if;
  v_precio := v_base;

  if nullif(trim(p_codigo_promocion), '') is not null then
    select ap.promocion_id, ap.precio_centimos into v_promo, v_precio
    from interno.aplicar_promocion(p_codigo_promocion, p_perfil, v_base) ap;
  end if;

  v_estado := case when c.confirmacion_automatica or p_es_staff then 'confirmada' else 'pendiente' end;
  v_codigo := 'LR-' || upper(encode(extensions.gen_random_bytes(4), 'hex'));

  begin
    insert into public.reservas (
      codigo, perfil_id, nombre_contacto, telefono_contacto, pista_id, inicio, fin, estado, origen,
      precio_centimos, precio_base_centimos, regla_precio_id, promocion_id, notas, expira_en, creado_por
    ) values (
      v_codigo, p_perfil, nullif(trim(p_nombre_contacto), ''), nullif(trim(p_telefono_contacto), ''),
      p_pista, p_inicio, v_fin, v_estado, p_origen,
      v_precio, v_base, v_regla, v_promo, nullif(trim(p_notas), ''),
      case when v_estado = 'pendiente' then now() + make_interval(mins => c.minutos_expiracion_pendiente) end,
      p_actor
    )
    returning * into v_reserva;
  exception when exclusion_violation then
    raise exception 'FRANJA_OCUPADA';
  end;

  if p_jugadores is not null then
    foreach v_jugador in array p_jugadores[1:c.jugadores_por_reserva] loop
      if nullif(trim(v_jugador), '') is not null then
        v_orden := v_orden + 1;
        insert into public.reservas_jugadores (reserva_id, nombre, orden)
        values (v_reserva.id, left(trim(v_jugador), 120), v_orden);
      end if;
    end loop;
  end if;

  return v_reserva;
end;
$$;

-- ---------------------------------------------------------------------
-- API pública (RPC)
-- ---------------------------------------------------------------------

-- Reserva de un cliente autenticado
create or replace function public.crear_reserva(
  p_pista uuid,
  p_inicio timestamptz,
  p_duracion integer,
  p_codigo_promocion text default null,
  p_jugadores text[] default null
)
returns public.reservas
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_uid uuid := auth.uid();
begin
  if v_uid is null then
    raise exception 'NO_AUTENTICADO';
  end if;
  if not exists (select 1 from public.perfiles where id = v_uid and activo) then
    raise exception 'CUENTA_INACTIVA';
  end if;
  return interno.crear_reserva(v_uid, null, null, p_pista, p_inicio, p_duracion,
    p_codigo_promocion, p_jugadores, 'web', v_uid, false, null, null);
end;
$$;

-- Reserva manual desde administración
create or replace function public.crear_reserva_admin(
  p_pista uuid,
  p_inicio timestamptz,
  p_duracion integer,
  p_perfil uuid default null,
  p_nombre_contacto text default null,
  p_telefono_contacto text default null,
  p_precio_manual integer default null,
  p_notas text default null,
  p_jugadores text[] default null
)
returns public.reservas
language plpgsql
security definer
set search_path = ''
as $$
begin
  if not public.es_staff() then
    raise exception 'NO_AUTORIZADO';
  end if;
  if p_perfil is null and nullif(trim(p_nombre_contacto), '') is null then
    raise exception 'FALTA_CLIENTE';
  end if;
  return interno.crear_reserva(p_perfil, p_nombre_contacto, p_telefono_contacto, p_pista, p_inicio,
    p_duracion, null, p_jugadores, 'administracion', auth.uid(), true, p_precio_manual, p_notas);
end;
$$;

-- Cancelación (cliente según política; administración siempre)
create or replace function public.cancelar_reserva(p_reserva uuid, p_motivo text default null)
returns public.reservas
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_uid   uuid := auth.uid();
  v_staff boolean := public.es_staff();
  c       public.configuracion_club;
  r       public.reservas;
begin
  if v_uid is null then
    raise exception 'NO_AUTENTICADO';
  end if;
  select * into c from public.configuracion_club where id = 1;
  select * into r from public.reservas where id = p_reserva for update;
  if not found or (not v_staff and r.perfil_id is distinct from v_uid) then
    raise exception 'RESERVA_NO_ENCONTRADA';
  end if;
  if r.estado not in ('pendiente', 'confirmada') then
    raise exception 'RESERVA_NO_CANCELABLE';
  end if;
  if not v_staff then
    if c.horas_minimas_cancelacion is null then
      raise exception 'CANCELACION_NO_CONFIGURADA';
    end if;
    if r.inicio - now() < make_interval(hours => c.horas_minimas_cancelacion) then
      raise exception 'FUERA_DE_PLAZO_CANCELACION';
    end if;
  end if;
  update public.reservas
     set estado = 'cancelada', cancelada_en = now(), cancelada_por = v_uid,
         motivo_cancelacion = nullif(left(trim(p_motivo), 500), '')
   where id = p_reserva
  returning * into r;
  return r;
end;
$$;

-- Cambio de estado desde administración (confirmar, completar, no presentada…)
create or replace function public.cambiar_estado_reserva(
  p_reserva uuid,
  p_estado public.estado_reserva,
  p_motivo text default null
)
returns public.reservas
language plpgsql
security definer
set search_path = ''
as $$
declare
  r public.reservas;
begin
  if not public.es_staff() then
    raise exception 'NO_AUTORIZADO';
  end if;
  if p_estado = 'cancelada' then
    return public.cancelar_reserva(p_reserva, p_motivo);
  end if;
  select * into r from public.reservas where id = p_reserva for update;
  if not found then
    raise exception 'RESERVA_NO_ENCONTRADA';
  end if;
  if r.estado = 'cancelada' then
    -- Reactivar una cancelada exige que la franja siga libre (lo garantiza la exclusión)
    null;
  end if;
  begin
    update public.reservas
       set estado = p_estado,
           expira_en = null,
           cancelada_en = case when p_estado = 'cancelada' then cancelada_en end,
           notas = coalesce(nullif(trim(p_motivo), ''), notas)
     where id = p_reserva
    returning * into r;
  exception when exclusion_violation then
    raise exception 'FRANJA_OCUPADA';
  end;
  return r;
end;
$$;

-- Disponibilidad pública de un día: horarios, franjas ocupadas y bloqueadas.
-- No expone datos personales.
create or replace function public.disponibilidad(p_fecha date)
returns jsonb
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  c         public.configuracion_club;
  v_hoy     date;
  v_desde   timestamptz;
  v_hasta   timestamptz;
  v_res     jsonb;
begin
  select * into c from public.configuracion_club where id = 1;
  v_hoy := (now() at time zone c.zona_horaria)::date;
  if not public.es_staff() and (p_fecha < v_hoy - 1 or p_fecha > v_hoy + c.antelacion_maxima_dias + 1) then
    raise exception 'FECHA_FUERA_DE_RANGO';
  end if;
  v_desde := p_fecha::timestamp at time zone c.zona_horaria;
  v_hasta := (p_fecha + 1)::timestamp at time zone c.zona_horaria;

  select jsonb_build_object(
    'fecha', p_fecha,
    'zona_horaria', c.zona_horaria,
    'ahora', now(),
    'reservas_habilitadas', c.reservas_habilitadas,
    'duraciones_permitidas', to_jsonb(c.duraciones_permitidas),
    'intervalo_inicio_minutos', c.intervalo_inicio_minutos,
    'antelacion_minima_minutos', c.antelacion_minima_minutos,
    'pistas', coalesce(jsonb_agg(
      jsonb_build_object(
        'id', p.id,
        'nombre', p.nombre,
        'slug', p.slug,
        'estado', p.estado,
        'apertura', coalesce((
          select jsonb_agg(jsonb_build_object('inicio', a.inicio, 'fin', a.fin) order by a.inicio)
          from public.intervalos_apertura(p.id, p_fecha) a), '[]'::jsonb),
        'ocupado', coalesce((
          select jsonb_agg(jsonb_build_object('inicio', r.inicio, 'fin', r.fin) order by r.inicio)
          from public.reservas r
          where r.pista_id = p.id and r.estado <> 'cancelada'
            and r.inicio < v_hasta and r.fin > v_desde), '[]'::jsonb),
        'bloqueado', coalesce((
          select jsonb_agg(jsonb_build_object('inicio', b.inicio, 'fin', b.fin, 'tipo', b.tipo) order by b.inicio)
          from public.bloqueos_pistas b
          where b.pista_id = p.id and b.inicio < v_hasta and b.fin > v_desde), '[]'::jsonb)
      ) order by p.orden, p.numero, p.nombre
    ) filter (where p.id is not null), '[]'::jsonb)
  ) into v_res
  from public.pistas p
  where p.estado in ('activa', 'mantenimiento');

  return v_res;
end;
$$;

-- ---------------------------------------------------------------------
-- Historial de estados de reservas y registro de actividad
-- ---------------------------------------------------------------------
create or replace function interno.registrar_historial_reserva()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  if tg_op = 'INSERT' then
    insert into public.reservas_historial (reserva_id, estado_anterior, estado_nuevo, detalle, actor_id)
    values (new.id, null, new.estado, jsonb_build_object('origen', new.origen, 'precio_centimos', new.precio_centimos), auth.uid());
  elsif new.estado is distinct from old.estado
        or new.inicio is distinct from old.inicio
        or new.pista_id is distinct from old.pista_id then
    insert into public.reservas_historial (reserva_id, estado_anterior, estado_nuevo, detalle, actor_id)
    values (new.id, old.estado, new.estado,
      jsonb_strip_nulls(jsonb_build_object(
        'motivo', new.motivo_cancelacion,
        'inicio_anterior', case when new.inicio is distinct from old.inicio then old.inicio end,
        'pista_anterior', case when new.pista_id is distinct from old.pista_id then old.pista_id end)),
      auth.uid());
  end if;
  return new;
end;
$$;

create trigger tr_reservas_historial
  after insert or update on public.reservas
  for each row execute function interno.registrar_historial_reserva();

create or replace function interno.registrar_actividad()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_fila jsonb := to_jsonb(coalesce(new, old));
begin
  if auth.uid() is not null and public.es_staff() then
    insert into public.actividad_administrativa (actor_id, accion, entidad, entidad_id, detalle)
    values (auth.uid(), lower(tg_op), tg_table_name, v_fila ->> 'id',
      case when tg_op = 'UPDATE' then jsonb_build_object('antes', to_jsonb(old), 'despues', to_jsonb(new))
           else v_fila end);
  end if;
  return coalesce(new, old);
end;
$$;

do $$
declare
  t text;
begin
  foreach t in array array[
    'configuracion_club', 'pistas', 'pistas_fotos', 'horarios_apertura', 'horarios_especiales',
    'bloqueos_pistas', 'reglas_precios', 'promociones', 'noticias', 'perfiles', 'reservas'
  ] loop
    execute format(
      'create trigger tr_%1$s_actividad after insert or update or delete on public.%1$I
       for each row execute function interno.registrar_actividad()', t);
  end loop;
end;
$$;

-- ---------------------------------------------------------------------
-- Mantenimiento periódico: expira pendientes y completa reservas pasadas
-- ---------------------------------------------------------------------
create or replace function interno.mantener_reservas()
returns void
language plpgsql
security definer
set search_path = ''
as $$
begin
  update public.reservas
     set estado = 'cancelada', cancelada_en = now(), motivo_cancelacion = 'Expirada sin confirmar'
   where estado = 'pendiente' and expira_en is not null and expira_en < now();

  update public.reservas
     set estado = 'completada'
   where estado = 'confirmada' and fin < now();
end;
$$;

-- Programación con pg_cron si está disponible (Supabase la incluye)
do $$
begin
  create extension if not exists pg_cron;
  perform cron.schedule('mantener-reservas', '*/5 * * * *', 'select interno.mantener_reservas()');
exception when others then
  raise notice 'pg_cron no disponible: programa interno.mantener_reservas() por otro medio';
end;
$$;

-- Permisos de ejecución
revoke execute on all functions in schema interno from public, anon, authenticated;
revoke execute on function public.crear_reserva(uuid, timestamptz, integer, text, text[]) from public, anon;
revoke execute on function public.crear_reserva_admin(uuid, timestamptz, integer, uuid, text, text, integer, text, text[]) from public, anon;
revoke execute on function public.cancelar_reserva(uuid, text) from public, anon;
revoke execute on function public.cambiar_estado_reserva(uuid, public.estado_reserva, text) from public, anon;
grant execute on function public.crear_reserva(uuid, timestamptz, integer, text, text[]) to authenticated;
grant execute on function public.crear_reserva_admin(uuid, timestamptz, integer, uuid, text, text, integer, text, text[]) to authenticated;
grant execute on function public.cancelar_reserva(uuid, text) to authenticated;
grant execute on function public.cambiar_estado_reserva(uuid, public.estado_reserva, text) to authenticated;
grant execute on function public.disponibilidad(date) to anon, authenticated;
grant execute on function public.calcular_precio(uuid, timestamptz, integer) to anon, authenticated;
grant execute on function public.intervalos_apertura(uuid, date) to anon, authenticated;
