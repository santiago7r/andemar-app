-- ============================================================
-- Andemar — Verificación en 2 pasos para Admin y God (2026-12-12)
-- Plan: PLAN-PERMISOS.md, Fase D.
--
-- Córrelo DESPUÉS de unir el PR y de configurar tu código en /admin.
-- (Si lo corres antes, el panel viejo no podrá editar tours hasta que se publique el nuevo.)
-- Se puede correr más de una vez sin romper nada.
--
-- Qué hace:
--   1. is_staff() e is_god() solo dan permiso si la sesión pasó el segundo paso (aal2).
--      Así la base rechaza editar tours o leer el registro con solo la contraseña,
--      aunque alguien se salte la pantalla del código.
--   2. audit_mfa_reset(): anota en el registro cuando un God le quita el código a un Admin.
-- ============================================================

begin;

create or replace function public.is_staff()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select coalesce((select role in ('admin', 'god') from profiles where id = auth.uid()), false)
     and coalesce(auth.jwt() ->> 'aal', '') = 'aal2';
$$;

create or replace function public.is_god()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select coalesce((select role = 'god' from profiles where id = auth.uid()), false)
     and coalesce(auth.jwt() ->> 'aal', '') = 'aal2';
$$;

create or replace function public.audit_mfa_reset(p_user uuid)
returns void
language plpgsql
security definer
set search_path = public
as $$
begin
  perform audit_write(
    'profile.mfa_reset', 'profile', p_user::text,
    coalesce((select email from auth.users where id = p_user), p_user::text),
    null, null
  );
end;
$$;

revoke all on function public.audit_mfa_reset(uuid) from public, anon, authenticated;
grant execute on function public.audit_mfa_reset(uuid) to service_role;

commit;

-- ------------------------------------------------------------
-- Si un God pierde el celular, córrelo aquí cambiando el correo. La próxima vez
-- que entre a /admin se le pedirá configurar el código de nuevo:
--   delete from auth.mfa_factors
--   where user_id = (select id from auth.users where email = 'correo@ejemplo.com');
-- ------------------------------------------------------------
select 'listo' as verificacion_en_2_pasos;
