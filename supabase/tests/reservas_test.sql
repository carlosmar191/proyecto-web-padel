-- Pruebas de base de datos (pgTAP): ejecutar con `npm run test:db`
-- Todos los datos se crean dentro de la transacción y se descartan al final.
begin;
create extension if not exists pgtap with schema extensions;
select plan(35);

-- ---------------------------------------------------------------------
-- Utilidades de prueba
-- ---------------------------------------------------------------------
create function pg_temp.hoy() returns date language sql as $$
  select (now() at time zone 'Europe/Madrid')::date $$;
-- Instante local de Madrid: día relativo a hoy + hora
create function pg_temp.t(p_dias integer, p_hora text) returns timestamptz language sql as $$
  select ((pg_temp.hoy() + p_dias) + p_hora::time) at time zone 'Europe/Madrid' $$;
-- Primer día (>= 2) que cae en el día ISO indicado
create function pg_temp.dia(p_isodow integer) returns integer language sql as $$
  select min(n) from generate_series(2, 9) n where extract(isodow from pg_temp.hoy() + n) = p_isodow $$;
create function pg_temp.como(p_uid uuid) returns void language plpgsql as $$
begin
  perform set_config('request.jwt.claims', json_build_object('sub', p_uid, 'role', 'authenticated')::text, true);
  perform set_config('role', 'authenticated', true);
end $$;
create function pg_temp.como_postgres() returns void language plpgsql as $$
begin
  perform set_config('role', 'postgres', true);
  perform set_config('request.jwt.claims', '', true);
end $$;
grant execute on all functions in schema pg_temp to authenticated, anon;

-- Partimos de una base limpia aunque haya datos de demostración (se restauran con el rollback)
delete from public.reservas; delete from public.bloqueos_pistas; delete from public.horarios_especiales;
delete from public.horarios_apertura; delete from public.reglas_precios; delete from public.promociones;

-- ---------------------------------------------------------------------
-- Datos de prueba (no comerciales)
-- ---------------------------------------------------------------------
insert into auth.users (id, email, raw_user_meta_data) values
  ('00000000-0000-0000-0000-00000000000a', 'cliente.a@test.local', '{"nombre":"Ana","apellidos":"Prueba","telefono":"600000001"}'),
  ('00000000-0000-0000-0000-00000000000b', 'cliente.b@test.local', '{"nombre":"Beto","telefono":"no-valido"}'),
  ('00000000-0000-0000-0000-0000000000ad', 'admin@test.local', '{"nombre":"Admin"}');

select is((select nombre from public.perfiles where id = '00000000-0000-0000-0000-00000000000a'), 'Ana',
  'El registro crea el perfil con los metadatos');
select is((select telefono from public.perfiles where id = '00000000-0000-0000-0000-00000000000b'), null,
  'Un teléfono no válido no se guarda');
update public.perfiles set rol = 'administrador' where id = '00000000-0000-0000-0000-0000000000ad';

update public.configuracion_club set reservas_habilitadas = true, horas_minimas_cancelacion = 24,
  duraciones_permitidas = '{60,90}', max_reservas_activas_cliente = 3;

insert into public.pistas (id, nombre, slug, numero) values
  ('10000000-0000-0000-0000-000000000001', 'Pista T1', 'pista-t1', 91),
  ('10000000-0000-0000-0000-000000000002', 'Pista T2', 'pista-t2', 92),
  ('10000000-0000-0000-0000-000000000003', 'Pista T3', 'pista-t3', 93);
update public.pistas set estado = 'mantenimiento' where id = '10000000-0000-0000-0000-000000000003';

insert into public.horarios_apertura (dia_semana, hora_apertura, hora_cierre)
select d, '09:00', '23:00' from generate_series(1, 7) d;
-- Día 5: cerrado todo el club. Día 6: la pista T2 abre solo de 18 a 20.
insert into public.horarios_especiales (fecha, cerrado, motivo) values (pg_temp.hoy() + pg_temp.dia(3), true, 'Prueba cierre');
insert into public.horarios_especiales (pista_id, fecha, hora_apertura, hora_cierre)
values ('10000000-0000-0000-0000-000000000002', pg_temp.hoy() + pg_temp.dia(4), '18:00', '20:00');

insert into public.reglas_precios (nombre, precio_centimos, duracion_minutos, prioridad) values
  ('Prueba 60', 1000, 60, 0), ('Prueba 90', 1400, 90, 0);
insert into public.reglas_precios (nombre, precio_centimos, dias_semana, prioridad) values
  ('Prueba fin de semana por hora', 1600, '{6,7}', 10);

insert into public.bloqueos_pistas (pista_id, inicio, fin, tipo, motivo)
values ('10000000-0000-0000-0000-000000000001', pg_temp.t(pg_temp.dia(5), '10:00'), pg_temp.t(pg_temp.dia(5), '12:00'), 'mantenimiento', 'Prueba');

insert into public.promociones (codigo, tipo, valor, usos_por_cliente) values ('PRUEBA50', 'porcentaje', 50, 1);

-- ---------------------------------------------------------------------
-- Precios
-- ---------------------------------------------------------------------
select is((select precio_centimos from public.calcular_precio('10000000-0000-0000-0000-000000000001', pg_temp.t(pg_temp.dia(2), '10:00'), 90)),
  1400, 'Martes 90 min usa la regla de 90 minutos');
select is((select precio_centimos from public.calcular_precio('10000000-0000-0000-0000-000000000001', pg_temp.t(pg_temp.dia(6), '10:00'), 90)),
  2400, 'Sábado usa la regla de mayor prioridad, proporcional a 90 min');
select is((select count(*)::integer from public.calcular_precio('10000000-0000-0000-0000-000000000001', pg_temp.t(pg_temp.dia(2), '10:00'), 120)),
  0, 'Sin regla aplicable no hay precio');

-- ---------------------------------------------------------------------
-- Reservas de clientes
-- ---------------------------------------------------------------------
select pg_temp.como('00000000-0000-0000-0000-00000000000a');

select lives_ok($$ select public.crear_reserva('10000000-0000-0000-0000-000000000001', pg_temp.t(pg_temp.dia(2), '18:00'), 90) $$,
  'Cliente A reserva martes 18:00-19:30');
select is((select precio_centimos from public.reservas where perfil_id = '00000000-0000-0000-0000-00000000000a' limit 1),
  1400, 'El precio lo fija el servidor');
select is((select estado::text from public.reservas where perfil_id = '00000000-0000-0000-0000-00000000000a' limit 1),
  'confirmada', 'Con confirmación automática queda confirmada');

select pg_temp.como('00000000-0000-0000-0000-00000000000b');
select throws_ok($$ select public.crear_reserva('10000000-0000-0000-0000-000000000001', pg_temp.t(pg_temp.dia(2), '19:00'), 60) $$,
  'P0001', 'FRANJA_OCUPADA', 'Una reserva solapada se rechaza');
select lives_ok($$ select public.crear_reserva('10000000-0000-0000-0000-000000000001', pg_temp.t(pg_temp.dia(2), '19:30'), 60) $$,
  'Una reserva contigua (19:30) se acepta');
select lives_ok($$ select public.crear_reserva('10000000-0000-0000-0000-000000000002', pg_temp.t(pg_temp.dia(2), '18:00'), 90) $$,
  'La misma hora en otra pista se acepta');
select throws_ok($$ select public.crear_reserva('10000000-0000-0000-0000-000000000001', pg_temp.t(pg_temp.dia(1), '22:30'), 60) $$,
  'P0001', 'FUERA_DE_HORARIO', 'No se puede reservar pasada la hora de cierre');
select throws_ok($$ select public.crear_reserva('10000000-0000-0000-0000-000000000001', pg_temp.t(pg_temp.dia(3), '10:00'), 60) $$,
  'P0001', 'FUERA_DE_HORARIO', 'Un cierre especial prevalece sobre el horario semanal');
select throws_ok($$ select public.crear_reserva('10000000-0000-0000-0000-000000000002', pg_temp.t(pg_temp.dia(4), '10:00'), 60) $$,
  'P0001', 'FUERA_DE_HORARIO', 'El horario especial de una pista prevalece');
select lives_ok($$ select public.crear_reserva('10000000-0000-0000-0000-000000000002', pg_temp.t(pg_temp.dia(4), '18:30'), 60) $$,
  'Dentro del horario especial de la pista se acepta');
select throws_ok($$ select public.crear_reserva('10000000-0000-0000-0000-000000000001', pg_temp.t(pg_temp.dia(5), '11:00'), 60) $$,
  'P0001', 'FRANJA_BLOQUEADA', 'Una franja bloqueada no se puede reservar');
select throws_ok($$ select public.crear_reserva('10000000-0000-0000-0000-000000000003', pg_temp.t(pg_temp.dia(1), '10:00'), 60) $$,
  'P0001', 'PISTA_NO_DISPONIBLE', 'Una pista en mantenimiento no se puede reservar');
select throws_ok($$ select public.crear_reserva('10000000-0000-0000-0000-000000000001', pg_temp.t(pg_temp.dia(1), '10:00'), 120) $$,
  'P0001', 'DURACION_NO_PERMITIDA', 'Solo se aceptan las duraciones configuradas');
select throws_ok($$ select public.crear_reserva('10000000-0000-0000-0000-000000000001', pg_temp.t(pg_temp.dia(1), '10:10'), 60) $$,
  'P0001', 'HORA_INICIO_NO_VALIDA', 'La hora de inicio debe respetar el intervalo');
select throws_ok($$ select public.crear_reserva('10000000-0000-0000-0000-000000000001', pg_temp.t(-1, '10:00'), 60) $$,
  'P0001', 'FUERA_DE_ANTELACION_MINIMA', 'No se puede reservar en el pasado');
select throws_ok($$ select public.crear_reserva('10000000-0000-0000-0000-000000000001', pg_temp.t(30, '10:00'), 60) $$,
  'P0001', 'FUERA_DE_ANTELACION_MAXIMA', 'No se puede reservar más allá de la antelación máxima');
select throws_ok($$ select public.crear_reserva('10000000-0000-0000-0000-000000000001', pg_temp.t(pg_temp.dia(1), '12:00'), 60) $$,
  'P0001', 'LIMITE_RESERVAS_ACTIVAS', 'Se respeta el límite de reservas activas por cliente');

-- ---------------------------------------------------------------------
-- RLS y permisos
-- ---------------------------------------------------------------------
select is((select count(*)::integer from public.reservas), 3, 'B solo ve sus propias reservas');
select throws_ok($$ insert into public.reservas (codigo, perfil_id, pista_id, inicio, fin, precio_centimos, precio_base_centimos)
  values ('X', '00000000-0000-0000-0000-00000000000b', '10000000-0000-0000-0000-000000000001', now() + interval '3 days', now() + interval '3 days 1 hour', 0, 0) $$,
  '42501', null, 'Un cliente no puede insertar reservas directamente (ni fijar el precio)');
select lives_ok($$ update public.perfiles set rol = 'administrador' where id = '00000000-0000-0000-0000-00000000000b' $$,
  'El update de rol no da error…');
select is((select rol::text from public.perfiles where id = '00000000-0000-0000-0000-00000000000b'), 'cliente',
  '…pero el cliente no puede ascenderse');
select throws_ok($$ select public.crear_reserva_admin('10000000-0000-0000-0000-000000000001', pg_temp.t(pg_temp.dia(1), '10:00'), 60, null, 'X') $$,
  'P0001', 'NO_AUTORIZADO', 'Un cliente no puede usar la reserva manual de administración');

-- Cancelaciones
select pg_temp.como_postgres();
update public.configuracion_club set max_reservas_activas_cliente = 5;
create temp table ids as select id from public.reservas where perfil_id = '00000000-0000-0000-0000-00000000000a';
grant select on ids to authenticated;
select pg_temp.como('00000000-0000-0000-0000-00000000000b');
select throws_ok($$ select public.cancelar_reserva((select id from ids)) $$,
  'P0001', 'RESERVA_NO_ENCONTRADA', 'B no puede cancelar la reserva de A');
select pg_temp.como('00000000-0000-0000-0000-00000000000a');
select lives_ok($$ select public.cancelar_reserva((select id from ids), 'Prueba') $$,
  'A cancela con más de 24 h de antelación');
select pg_temp.como('00000000-0000-0000-0000-00000000000b');
select lives_ok($$ select public.crear_reserva('10000000-0000-0000-0000-000000000001', pg_temp.t(pg_temp.dia(2), '18:00'), 60, 'PRUEBA50') $$,
  'Tras cancelar, la franja queda libre');
select is((select precio_centimos from public.reservas where promocion_id is not null), 500,
  'La promoción del 50 % se aplica en servidor');

-- ---------------------------------------------------------------------
-- Administración y garantía de base de datos
-- ---------------------------------------------------------------------
select pg_temp.como('00000000-0000-0000-0000-0000000000ad');
select lives_ok($$ select public.crear_reserva_admin('10000000-0000-0000-0000-000000000001', pg_temp.t(pg_temp.dia(1), '10:00'), 120, null, 'Cliente mostrador', '600000000', 2000) $$,
  'Administración crea una reserva manual con precio manual');
select pg_temp.como_postgres();
select throws_ok($$ insert into public.reservas (codigo, nombre_contacto, pista_id, inicio, fin, precio_centimos, precio_base_centimos)
  values ('LR-TEST', 'X', '10000000-0000-0000-0000-000000000001', pg_temp.t(pg_temp.dia(1), '11:00'), pg_temp.t(pg_temp.dia(1), '12:00'), 0, 0) $$,
  '23P01', null, 'La restricción de exclusión impide solapes incluso saltándose las funciones');
select ok((select count(*) from public.reservas_historial) >= 5, 'Se registra el historial de estados');
select ok(jsonb_array_length((public.disponibilidad(pg_temp.hoy() + pg_temp.dia(1)) -> 'pistas' -> 0 -> 'ocupado')) >= 1,
  'La disponibilidad pública muestra las franjas ocupadas');

select * from finish();
rollback;
