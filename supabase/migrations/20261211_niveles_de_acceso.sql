-- ============================================================
-- Andemar — Tipos de cuenta: viajero, vendedor, admin y god (2026-12-11)
-- Plan: PLAN-PERMISOS.md, Fase A.
--
-- Pégalo completo en Supabase → SQL Editor y dale Run ANTES de unir el PR.
-- Se puede correr más de una vez sin romper nada. Si algo falla, no se aplica nada.
--
-- Qué hace:
--   1. profiles.role pasa a aceptar 'traveler', 'seller', 'admin' y 'god'.
--   2. Las cuentas que hoy tienen is_admin = true pasan a ser 'admin'.
--   3. is_admin queda calculada a partir del rol (la web vieja la sigue leyendo).
--   4. Nadie puede volverse god ni dejar de serlo desde la web o la app:
--      solo desde este SQL Editor.
--   5. Funciones is_staff() e is_god() para las reglas de seguridad.
-- ============================================================

begin;

-- ------------------------------------------------------------
-- 1. Rol como texto con valores permitidos
-- ------------------------------------------------------------
-- (Un enum nuevo no se puede usar en el mismo script en que se agrega;
--  con texto + check se aplica todo de una vez.)
do $$
begin
  if (select data_type from information_schema.columns
      where table_schema = 'public' and table_name = 'profiles' and column_name = 'role') <> 'text' then
    alter table profiles alter column role drop default;
    alter table profiles alter column role type text using role::text;
  end if;
end $$;
alter table profiles alter column role set default 'traveler';
alter table profiles drop constraint if exists profiles_role_check;
alter table profiles add constraint profiles_role_check
  check (role in ('traveler', 'seller', 'admin', 'god'));

-- ------------------------------------------------------------
-- 2. Administradores actuales → 'admin'
-- ------------------------------------------------------------
do $$
begin
  if exists (
    select 1 from information_schema.columns
    where table_schema = 'public' and table_name = 'profiles'
      and column_name = 'is_admin' and is_generated = 'NEVER'
  ) then
    update profiles set role = 'admin' where is_admin = true and role in ('traveler', 'seller');
    alter table profiles drop column is_admin;
  end if;
end $$;

-- ------------------------------------------------------------
-- 3. is_admin calculada (solo lectura): true para admin y god
-- ------------------------------------------------------------
alter table profiles add column if not exists is_admin boolean
  generated always as (role in ('admin', 'god')) stored;

-- ------------------------------------------------------------
-- 4. Funciones para las reglas de seguridad
-- ------------------------------------------------------------
create or replace function public.is_staff()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select coalesce((select role in ('admin', 'god') from profiles where id = auth.uid()), false);
$$;

create or replace function public.is_god()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select coalesce((select role = 'god' from profiles where id = auth.uid()), false);
$$;

-- Las reglas existentes de tours y reservas usan is_admin(): ahora significa admin o god
create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select public.is_staff();
$$;

-- ------------------------------------------------------------
-- 5. Registro: solo viajero o vendedor (cualquier otro valor queda como viajero)
-- ------------------------------------------------------------
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles (id, full_name, role)
  values (
    new.id,
    coalesce(nullif(trim(new.raw_user_meta_data ->> 'full_name'), ''), split_part(new.email, '@', 1)),
    case when new.raw_user_meta_data ->> 'role' = 'seller' then 'seller' else 'traveler' end
  )
  on conflict (id) do nothing;
  return new;
end;
$$;

-- Los códigos de referido solo sirven si la cuenta es de vendedor
create or replace function public.seller_id_for_referral_code(code text)
returns uuid
language sql
stable
security definer
set search_path = public
as $$
  select id from profiles where referral_code = code and role = 'seller';
$$;

-- ------------------------------------------------------------
-- 6. God solo se asigna o se quita desde el SQL Editor
-- ------------------------------------------------------------
-- La web cambia perfiles con la llave de servicio (rol de base 'service_role') y la app
-- con la sesión del usuario ('authenticated'). El SQL Editor corre como 'postgres'.
create or replace function public.protect_god_role()
returns trigger
language plpgsql
as $$
begin
  if (new.role = 'god' or old.role = 'god')
     and new.role is distinct from old.role
     and current_user in ('service_role', 'authenticated', 'anon') then
    raise exception 'El rol god solo se asigna o se quita desde el SQL Editor de Supabase';
  end if;
  return new;
end;
$$;

drop trigger if exists profiles_protect_god on profiles;
create trigger profiles_protect_god
  before update of role on profiles
  for each row execute function public.protect_god_role();

-- Nadie crea un perfil god o admin directamente
create or replace function public.protect_staff_insert()
returns trigger
language plpgsql
as $$
begin
  if new.role in ('admin', 'god') and current_user in ('service_role', 'authenticated', 'anon') then
    raise exception 'Una cuenta nueva solo puede ser viajero o vendedor';
  end if;
  return new;
end;
$$;

drop trigger if exists profiles_protect_staff_insert on profiles;
create trigger profiles_protect_staff_insert
  before insert on profiles
  for each row execute function public.protect_staff_insert();

commit;

-- ------------------------------------------------------------
-- 7. Comprobación: lista las cuentas de administración
-- ------------------------------------------------------------
select p.id, u.email, p.full_name, p.role
from profiles p
join auth.users u on u.id = p.id
where p.role in ('admin', 'god')
order by p.role desc, u.email;

-- ------------------------------------------------------------
-- Para volver God una cuenta (córrelo aparte, cambiando el correo):
--   update profiles set role = 'god'
--   where id = (select id from auth.users where email = 'correo@ejemplo.com');
-- Para quitarle God:
--   update profiles set role = 'admin' where id = (select id from auth.users where email = 'correo@ejemplo.com');
-- ------------------------------------------------------------
