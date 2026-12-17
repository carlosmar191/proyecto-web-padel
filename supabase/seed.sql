-- =====================================================================
-- DATOS DE DEMOSTRACIÓN — SOLO PARA DESARROLLO LOCAL
-- Se cargan con `supabase db reset` en local. NUNCA en producción.
-- Horarios, precios y pistas de este archivo NO son datos oficiales del club:
-- con modo_demo = true la web muestra un aviso visible en todas las páginas.
-- =====================================================================

update public.configuracion_club set
  modo_demo = true,
  reservas_habilitadas = true,
  duraciones_permitidas = '{60,90,120}',
  horas_minimas_cancelacion = 24,
  descripcion = null
where id = 1;

-- Directorios públicos indican tres pistas indoor (sin verificar con el club)
insert into public.pistas (nombre, slug, numero, cubierta, descripcion, caracteristicas, orden) values
  ('Pista 1', 'pista-1', 1, true, '[DEMO] Descripción pendiente de confirmar con el club.', '{"[DEMO] Indoor"}', 1),
  ('Pista 2', 'pista-2', 2, true, '[DEMO] Descripción pendiente de confirmar con el club.', '{"[DEMO] Indoor"}', 2),
  ('Pista 3', 'pista-3', 3, true, '[DEMO] Descripción pendiente de confirmar con el club.', '{"[DEMO] Indoor"}', 3);

-- [DEMO] Horario semanal inventado para poder probar el motor de reservas
insert into public.horarios_apertura (dia_semana, hora_apertura, hora_cierre)
select d, '09:00'::time, '23:00'::time from generate_series(1, 5) d
union all
select d, '09:00'::time, '21:00'::time from generate_series(6, 7) d;

-- [DEMO] Tarifas inventadas
insert into public.reglas_precios (nombre, descripcion, dias_semana, hora_desde, hora_hasta, precio_centimos, prioridad) values
  ('[DEMO] Tarifa general', 'Precio por hora de demostración', '{1,2,3,4,5,6,7}', '00:00', '23:59:59', 1000, 0),
  ('[DEMO] Tardes entre semana', 'Precio por hora de demostración', '{1,2,3,4,5}', '17:00', '23:59:59', 1400, 10);
