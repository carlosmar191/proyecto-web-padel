-- =====================================================================
-- Seguridad a nivel de fila (RLS)
-- Cliente: solo sus datos y sus reservas. Empleado/administrador: gestión.
-- Las reservas no se insertan directamente: solo mediante funciones RPC.
-- =====================================================================

alter table public.configuracion_club        enable row level security;
alter table public.perfiles                  enable row level security;
alter table public.pistas                    enable row level security;
alter table public.pistas_fotos              enable row level security;
alter table public.horarios_apertura         enable row level security;
alter table public.horarios_especiales       enable row level security;
alter table public.bloqueos_pistas           enable row level security;
alter table public.reglas_precios            enable row level security;
alter table public.promociones               enable row level security;
alter table public.reservas                  enable row level security;
alter table public.reservas_jugadores        enable row level security;
alter table public.reservas_historial        enable row level security;
alter table public.lista_espera              enable row level security;
alter table public.noticias                  enable row level security;
alter table public.notificaciones            enable row level security;
alter table public.mensajes_contacto         enable row level security;
alter table public.actividad_administrativa  enable row level security;

-- Configuración: lectura pública, edición solo administrador
create policy "configuracion lectura publica" on public.configuracion_club
  for select to anon, authenticated using (true);
create policy "configuracion edicion admin" on public.configuracion_club
  for update to authenticated using ((select public.es_admin())) with check ((select public.es_admin()));

-- Perfiles
create policy "perfil propio o staff" on public.perfiles
  for select to authenticated using (id = (select auth.uid()) or (select public.es_staff()));
create policy "perfil editar propio" on public.perfiles
  for update to authenticated using (id = (select auth.uid())) with check (id = (select auth.uid()));
create policy "perfil editar admin" on public.perfiles
  for update to authenticated using ((select public.es_admin())) with check ((select public.es_admin()));

-- Pistas y fotos: lectura pública salvo inactivas; staff gestiona
create policy "pistas lectura publica" on public.pistas
  for select to anon, authenticated using (estado <> 'inactiva' or (select public.es_staff()));
create policy "pistas gestion staff" on public.pistas
  for all to authenticated using ((select public.es_staff())) with check ((select public.es_staff()));
create policy "fotos lectura publica" on public.pistas_fotos
  for select to anon, authenticated using (true);
create policy "fotos gestion staff" on public.pistas_fotos
  for all to authenticated using ((select public.es_staff())) with check ((select public.es_staff()));

-- Horarios
create policy "horarios lectura publica" on public.horarios_apertura
  for select to anon, authenticated using (true);
create policy "horarios gestion staff" on public.horarios_apertura
  for all to authenticated using ((select public.es_staff())) with check ((select public.es_staff()));
create policy "especiales lectura publica" on public.horarios_especiales
  for select to anon, authenticated using (publico or (select public.es_staff()));
create policy "especiales gestion staff" on public.horarios_especiales
  for all to authenticated using ((select public.es_staff())) with check ((select public.es_staff()));

-- Bloqueos: el público los ve vía disponibilidad(); la tabla (con motivos) solo staff
create policy "bloqueos gestion staff" on public.bloqueos_pistas
  for all to authenticated using ((select public.es_staff())) with check ((select public.es_staff()));

-- Tarifas: públicas las activas y visibles
create policy "tarifas lectura publica" on public.reglas_precios
  for select to anon, authenticated using ((activa and visible_publico) or (select public.es_staff()));
create policy "tarifas gestion admin" on public.reglas_precios
  for all to authenticated using ((select public.es_admin())) with check ((select public.es_admin()));

-- Promociones: solo administración (los clientes las aplican al reservar)
create policy "promociones gestion admin" on public.promociones
  for all to authenticated using ((select public.es_admin())) with check ((select public.es_admin()));
create policy "promociones lectura staff" on public.promociones
  for select to authenticated using ((select public.es_staff()));

-- Reservas: lectura propia o staff. Sin políticas de insert/update/delete para
-- clientes: las altas y cancelaciones pasan por funciones security definer.
create policy "reservas lectura propia o staff" on public.reservas
  for select to authenticated using (perfil_id = (select auth.uid()) or (select public.es_staff()));
create policy "reservas edicion staff" on public.reservas
  for update to authenticated using ((select public.es_staff())) with check ((select public.es_staff()));

create policy "jugadores lectura" on public.reservas_jugadores
  for select to authenticated using (
    (select public.es_staff())
    or exists (select 1 from public.reservas r where r.id = reserva_id and r.perfil_id = (select auth.uid()))
  );
create policy "jugadores gestion staff" on public.reservas_jugadores
  for all to authenticated using ((select public.es_staff())) with check ((select public.es_staff()));

create policy "historial lectura" on public.reservas_historial
  for select to authenticated using (
    (select public.es_staff())
    or exists (select 1 from public.reservas r where r.id = reserva_id and r.perfil_id = (select auth.uid()))
  );

-- Lista de espera
create policy "espera propia" on public.lista_espera
  for all to authenticated using (perfil_id = (select auth.uid()) or (select public.es_staff()))
  with check (perfil_id = (select auth.uid()) or (select public.es_staff()));

-- Noticias: públicas las publicadas
create policy "noticias lectura publica" on public.noticias
  for select to anon, authenticated using (
    (estado = 'publicada' and publicada_en <= now()) or (select public.es_staff()));
create policy "noticias gestion staff" on public.noticias
  for all to authenticated using ((select public.es_staff())) with check ((select public.es_staff()));

-- Notificaciones: el destinatario ve las suyas; staff todas
create policy "notificaciones lectura" on public.notificaciones
  for select to authenticated using (perfil_id = (select auth.uid()) or (select public.es_staff()));

-- Contacto: cualquiera puede enviar; solo staff lee
create policy "contacto enviar" on public.mensajes_contacto
  for insert to anon, authenticated with check (not leido);
create policy "contacto gestion staff" on public.mensajes_contacto
  for select to authenticated using ((select public.es_staff()));
create policy "contacto marcar staff" on public.mensajes_contacto
  for update to authenticated using ((select public.es_staff())) with check ((select public.es_staff()));

-- Actividad administrativa: solo administradores leen; se escribe por triggers
create policy "actividad lectura admin" on public.actividad_administrativa
  for select to authenticated using ((select public.es_admin()));

-- Permisos de tabla mínimos (RLS filtra además las filas)
revoke all on all tables in schema public from anon;
grant select on public.configuracion_club, public.pistas, public.pistas_fotos, public.horarios_apertura,
  public.horarios_especiales, public.reglas_precios, public.noticias to anon;
grant insert on public.mensajes_contacto to anon;
revoke insert, delete on public.reservas from authenticated;
revoke insert, update, delete on public.reservas_historial, public.actividad_administrativa from authenticated;

-- ---------------------------------------------------------------------
-- Storage: imágenes públicas de pistas y noticias; solo staff sube
-- ---------------------------------------------------------------------
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values
  ('pistas', 'pistas', true, 5242880, array['image/jpeg', 'image/png', 'image/webp', 'image/avif']),
  ('noticias', 'noticias', true, 5242880, array['image/jpeg', 'image/png', 'image/webp', 'image/avif'])
on conflict (id) do nothing;

create policy "imagenes subida staff" on storage.objects
  for insert to authenticated with check (bucket_id in ('pistas', 'noticias') and (select public.es_staff()));
create policy "imagenes edicion staff" on storage.objects
  for update to authenticated using (bucket_id in ('pistas', 'noticias') and (select public.es_staff()));
create policy "imagenes borrado staff" on storage.objects
  for delete to authenticated using (bucket_id in ('pistas', 'noticias') and (select public.es_staff()));
