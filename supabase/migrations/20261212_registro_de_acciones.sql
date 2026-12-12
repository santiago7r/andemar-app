-- ============================================================
-- Andemar — Registro de acciones (2026-12-12)
-- Plan: PLAN-PERMISOS.md, Fase C.
--
-- Pégalo completo en Supabase → SQL Editor y dale Run ANTES de unir el PR.
-- Se puede correr más de una vez sin romper nada. Si algo falla, no se aplica nada.
--
-- Qué hace:
--   1. Tabla audit_log: quién hizo qué cambio, sobre qué, valores antes y después, y cuándo.
--   2. Se llena sola con triggers en tours, reservas y perfiles. Nadie la escribe a mano.
--   3. Solo un God la puede leer. Nadie la puede editar ni borrar desde la web o la app,
--      y la base rechaza editar o borrar filas incluso desde el SQL Editor.
--
-- Quién hizo el cambio:
--   - Desde el panel (/admin) la web manda el id de la persona en el encabezado
--     x-andemar-actor, que solo se acepta si la petición viene con la llave del servidor.
--   - Desde la web o la app con sesión (p. ej. editar tours): el usuario de la sesión.
--   - Pagos de Wompi: origen 'wompi'. Cambios en el SQL Editor: origen 'sql'.
-- ============================================================

begin;

-- ------------------------------------------------------------
-- 1. Tabla
-- ------------------------------------------------------------
create table if not exists audit_log (
  id bigint generated always as identity primary key,
  created_at timestamptz not null default now(),
  -- Sin llave foránea: el registro no debe impedir borrar una cuenta
  actor_id uuid,
  -- Correo de quien hizo el cambio, guardado en ese momento
  actor_email text,
  -- panel | app | wompi | sistema | sql
  source text not null,
  -- p. ej. tour.update, booking.status, booking.commission_paid, profile.role
  action text not null,
  entity_type text not null,
  entity_id text not null,
  -- Nombre legible del objeto al momento del cambio (título del tour, cliente de la reserva…)
  entity_label text,
  -- Solo los campos que cambiaron
  before jsonb,
  after jsonb
);

create index if not exists audit_log_created_at_idx on audit_log (created_at desc);
create index if not exists audit_log_actor_idx on audit_log (actor_id, created_at desc);

-- ------------------------------------------------------------
-- 2. Permisos: solo God lee; nadie escribe desde fuera
-- ------------------------------------------------------------
alter table audit_log enable row level security;
revoke all on audit_log from anon, authenticated, service_role;
grant select on audit_log to authenticated, service_role;

drop policy if exists "audit_log: solo god lee" on audit_log;
create policy "audit_log: solo god lee" on audit_log for select using (public.is_god());

-- Ni siquiera el dueño de la base puede editar o borrar el registro sin quitar antes este trigger
create or replace function public.audit_log_is_append_only()
returns trigger
language plpgsql
as $$
begin
  raise exception 'El registro de acciones no se puede editar ni borrar';
end;
$$;

drop trigger if exists audit_log_append_only on audit_log;
create trigger audit_log_append_only
  before update or delete on audit_log
  for each row execute function public.audit_log_is_append_only();

-- ------------------------------------------------------------
-- 3. Quién y desde dónde
-- ------------------------------------------------------------
create or replace function public.audit_actor(out actor uuid, out origin text)
language plpgsql
stable
as $$
declare
  claims json := nullif(current_setting('request.jwt.claims', true), '')::json;
  headers json := nullif(current_setting('request.headers', true), '')::json;
  jwt_role text := claims ->> 'role';
  header_actor text := headers ->> 'x-andemar-actor';
  header_source text := headers ->> 'x-andemar-source';
begin
  actor := null;
  if jwt_role = 'service_role' then
    -- Llave del servidor: el encabezado lo pone solo nuestra web
    if header_actor ~ '^[0-9a-f-]{36}$' then
      actor := header_actor::uuid;
      origin := 'panel';
    else
      origin := coalesce(nullif(header_source, ''), 'sistema');
    end if;
  elsif jwt_role in ('authenticated', 'anon') then
    actor := nullif(claims ->> 'sub', '')::uuid;
    origin := 'app';
  else
    origin := 'sql';
  end if;
end;
$$;

-- Campos que cambiaron entre dos filas (sin los que se ignoran)
create or replace function public.audit_diff(old_row jsonb, new_row jsonb, ignored text[], out before jsonb, out after jsonb)
language plpgsql
immutable
as $$
declare
  k text;
begin
  before := '{}'::jsonb;
  after := '{}'::jsonb;
  for k in select jsonb_object_keys(coalesce(new_row, old_row)) loop
    continue when k = any(ignored);
    if (old_row -> k) is distinct from (new_row -> k) then
      if old_row is not null then before := before || jsonb_build_object(k, old_row -> k); end if;
      if new_row is not null then after := after || jsonb_build_object(k, new_row -> k); end if;
    end if;
  end loop;
end;
$$;

create or replace function public.audit_write(
  p_action text, p_type text, p_id text, p_label text, p_before jsonb, p_after jsonb
) returns void
language plpgsql
security definer
set search_path = public
as $$
declare
  a record;
begin
  select * into a from public.audit_actor();
  insert into audit_log (actor_id, actor_email, source, action, entity_type, entity_id, entity_label, before, after)
  values (
    a.actor,
    (select email from auth.users where id = a.actor),
    a.origin, p_action, p_type, p_id, p_label,
    nullif(p_before, '{}'::jsonb), nullif(p_after, '{}'::jsonb)
  );
end;
$$;

-- ------------------------------------------------------------
-- 4. Tours: crear, editar, borrar
-- ------------------------------------------------------------
create or replace function public.audit_tours()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  d record;
begin
  if tg_op = 'INSERT' then
    perform audit_write('tour.create', 'tour', new.id::text, new.title, null,
      jsonb_build_object('precio', new.price_cop, 'comision', new.commission_pct, 'activo', new.active));
  elsif tg_op = 'DELETE' then
    perform audit_write('tour.delete', 'tour', old.id::text, old.title, to_jsonb(old) - 'created_at', null);
  else
    select * into d from audit_diff(to_jsonb(old), to_jsonb(new), array['created_at']);
    if d.after <> '{}'::jsonb or d.before <> '{}'::jsonb then
      perform audit_write('tour.update', 'tour', new.id::text, new.title, d.before, d.after);
    end if;
  end if;
  return null;
end;
$$;

drop trigger if exists tours_audit on tours;
create trigger tours_audit
  after insert or update or delete on tours
  for each row execute function public.audit_tours();

-- ------------------------------------------------------------
-- 5. Reservas: cambios de estado y pagos de comisión (no la creación: esa la hace el viajero)
-- ------------------------------------------------------------
create or replace function public.audit_bookings()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  label text := new.customer_name || coalesce(' · ' || (select title from tours where id = new.tour_id), '');
begin
  if new.status is distinct from old.status then
    perform audit_write('booking.status', 'booking', new.id::text, label,
      jsonb_build_object('estado', old.status), jsonb_build_object('estado', new.status));
  end if;
  if new.commission_paid_at is distinct from old.commission_paid_at then
    perform audit_write(
      case when new.commission_paid_at is null then 'booking.commission_unpaid' else 'booking.commission_paid' end,
      'booking', new.id::text, label,
      null, jsonb_build_object('comision', new.commission_cop)
    );
  end if;
  return null;
end;
$$;

drop trigger if exists bookings_audit on bookings;
create trigger bookings_audit
  after update on bookings
  for each row execute function public.audit_bookings();

-- ------------------------------------------------------------
-- 6. Cuentas: tipo de cuenta, activar/desactivar y nombre
-- ------------------------------------------------------------
create or replace function public.audit_profiles()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  label text := coalesce((select email from auth.users where id = new.id), new.full_name);
begin
  if new.role is distinct from old.role then
    perform audit_write('profile.role', 'profile', new.id::text, label,
      jsonb_build_object('tipo', old.role), jsonb_build_object('tipo', new.role));
  end if;
  if new.is_active is distinct from old.is_active then
    perform audit_write('profile.active', 'profile', new.id::text, label,
      jsonb_build_object('activa', old.is_active), jsonb_build_object('activa', new.is_active));
  end if;
  if new.full_name is distinct from old.full_name then
    perform audit_write('profile.name', 'profile', new.id::text, label,
      jsonb_build_object('nombre', old.full_name), jsonb_build_object('nombre', new.full_name));
  end if;
  return null;
end;
$$;

drop trigger if exists profiles_audit on profiles;
create trigger profiles_audit
  after update on profiles
  for each row execute function public.audit_profiles();

commit;

-- ------------------------------------------------------------
-- 7. Comprobación: debe decir true
-- ------------------------------------------------------------
select exists (select 1 from information_schema.tables where table_name = 'audit_log') as registro_creado;
