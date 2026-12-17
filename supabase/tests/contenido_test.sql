-- Pruebas de permisos de noticias, promociones y notificaciones (pgTAP)
begin;
create extension if not exists pgtap with schema extensions;
select plan(9);

create function pg_temp.como(p_uid uuid) returns void language plpgsql as $$
begin
  perform set_config('request.jwt.claims', json_build_object('sub', p_uid, 'role', 'authenticated')::text, true);
  perform set_config('role', 'authenticated', true);
end $$;
create function pg_temp.como_anon() returns void language plpgsql as $$
begin
  perform set_config('request.jwt.claims', json_build_object('role', 'anon')::text, true);
  perform set_config('role', 'anon', true);
end $$;
create function pg_temp.como_postgres() returns void language plpgsql as $$
begin
  perform set_config('role', 'postgres', true);
  perform set_config('request.jwt.claims', '', true);
end $$;
grant execute on all functions in schema pg_temp to authenticated, anon;

delete from public.noticias;
insert into auth.users (id, email, raw_user_meta_data) values
  ('00000000-0000-0000-0000-0000000000c1', 'cliente.c@test.local', '{"nombre":"Carla"}'),
  ('00000000-0000-0000-0000-0000000000e1', 'empleado@test.local', '{"nombre":"Eva"}');
update public.perfiles set rol = 'empleado' where id = '00000000-0000-0000-0000-0000000000e1';

insert into public.noticias (titulo, slug, contenido, estado, publicada_en) values
  ('Publicada', 'publicada', 'x', 'publicada', now() - interval '1 hour'),
  ('Programada', 'programada', 'x', 'publicada', now() + interval '1 day'),
  ('Borrador', 'borrador', 'x', 'borrador', null);

-- Público
select pg_temp.como_anon();
select is((select count(*)::int from public.noticias), 1, 'El público solo ve noticias publicadas y ya en fecha');
select throws_ok($$ insert into public.noticias (titulo, slug, contenido) values ('Hack', 'hack', 'x') $$,
  '42501', null, 'El público no puede crear noticias');

-- Cliente
select pg_temp.como('00000000-0000-0000-0000-0000000000c1');
select is((select count(*)::int from public.noticias), 1, 'Un cliente tampoco ve borradores ni programadas');
select throws_ok($$ insert into public.promociones (codigo, tipo, valor) values ('GRATIS', 'porcentaje', 100) $$,
  '42501', null, 'Un cliente no puede crear códigos promocionales');
select is((select count(*)::int from public.promociones), 0, 'Un cliente no puede listar los códigos promocionales');
select throws_ok($$ insert into public.notificaciones (destinatario, tipo, contenido) values ('x@x.es', 'spam', 'x') $$,
  '42501', null, 'Un cliente no puede crear notificaciones');

-- Empleado
select pg_temp.como('00000000-0000-0000-0000-0000000000e1');
select is((select count(*)::int from public.noticias), 3, 'El personal ve todas las noticias');
select lives_ok($$ insert into public.noticias (titulo, slug, contenido) values ('Nueva', 'nueva', 'x') $$,
  'El personal puede crear noticias');
select throws_ok($$ insert into public.promociones (codigo, tipo, valor) values ('EMPL', 'porcentaje', 10) $$,
  '42501', null, 'Solo el administrador gestiona promociones (no el empleado)');

select pg_temp.como_postgres();
select * from finish();
rollback;
