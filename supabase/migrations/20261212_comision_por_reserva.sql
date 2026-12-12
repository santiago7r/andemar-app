-- ============================================================
-- Andemar — Comisión congelada en cada reserva y pago de comisiones (2026-12-12)
-- Plan: PLAN-PERMISOS.md, Fase B.
--
-- Pégalo completo en Supabase → SQL Editor y dale Run ANTES de unir el PR.
-- Se puede correr más de una vez sin romper nada. Si algo falla, no se aplica nada.
--
-- Qué hace:
--   1. Cada reserva con vendedor guarda su % de comisión y el valor en pesos.
--      El % se toma del tour al crear la reserva y ya no cambia aunque luego
--      se cambie la comisión del tour.
--   2. El valor se calcula sobre lo que se cobró (amount_cop) y lo calcula la
--      base: nadie puede escribir otro valor a mano.
--   3. commission_paid_at / commission_paid_by: cuándo y quién marcó la comisión
--      como pagada. Solo se puede en reservas confirmadas con vendedor, y una
--      reserva con comisión pagada no se puede cancelar sin deshacer el pago.
--   4. Rellena las reservas que ya existen con el % actual de su tour.
--   5. La vista seller_commissions suma lo guardado en cada reserva.
-- ============================================================

begin;

-- ------------------------------------------------------------
-- 1. Columnas nuevas
-- ------------------------------------------------------------
alter table bookings add column if not exists commission_pct numeric(4, 2);
alter table bookings add column if not exists commission_cop integer;
alter table bookings add column if not exists commission_paid_at timestamptz;
alter table bookings add column if not exists commission_paid_by uuid references profiles(id);

-- ------------------------------------------------------------
-- 2. La base calcula y congela la comisión
-- ------------------------------------------------------------
create or replace function public.set_booking_commission()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  tour_pct numeric(4, 2);
  tour_price integer;
  base_amount integer;
begin
  -- Comisión ya pagada: no cambia nada de la comisión
  if tg_op = 'UPDATE' and old.commission_paid_at is not null and new.commission_paid_at is not null then
    new.commission_pct := old.commission_pct;
    new.commission_cop := old.commission_cop;
    return new;
  end if;

  if new.referrer_id is null then
    new.commission_pct := null;
    new.commission_cop := null;
    return new;
  end if;

  select commission_pct, price_cop into tour_pct, tour_price from tours where id = new.tour_id;

  -- El % se toma del tour una sola vez (al crear la reserva o al asignarle vendedor)
  if tg_op = 'INSERT' or old.commission_pct is null or new.referrer_id is distinct from old.referrer_id then
    new.commission_pct := coalesce(tour_pct, 0);
  else
    new.commission_pct := old.commission_pct;
  end if;

  -- Sobre lo que se cobró; si una reserva vieja no tiene monto, precio del tour × personas
  base_amount := coalesce(nullif(new.amount_cop, 0), coalesce(tour_price, 0) * new.people_count);
  new.commission_cop := round(base_amount * new.commission_pct / 100.0);
  return new;
end;
$$;

drop trigger if exists bookings_set_commission on bookings;
create trigger bookings_set_commission
  before insert or update on bookings
  for each row execute function public.set_booking_commission();

-- ------------------------------------------------------------
-- 3. Reglas del pago de comisiones
-- ------------------------------------------------------------
alter table bookings drop constraint if exists bookings_commission_paid_check;
alter table bookings add constraint bookings_commission_paid_check
  check (commission_paid_at is null or (status = 'confirmed' and referrer_id is not null));

-- ------------------------------------------------------------
-- 4. Reservas que ya existen: el trigger las calcula con el % actual de su tour
-- ------------------------------------------------------------
update bookings set people_count = people_count
where referrer_id is not null and commission_cop is null;

-- ------------------------------------------------------------
-- 5. Vista de comisiones por vendedor y tour
-- ------------------------------------------------------------
drop view if exists seller_commissions;
create view seller_commissions
with (security_invoker = true) as
select
  b.referrer_id as seller_id,
  t.id as tour_id,
  t.title as tour_title,
  t.commission_pct,
  count(*) filter (where b.status = 'confirmed') as bookings_confirmed,
  coalesce(sum(b.commission_cop) filter (where b.status = 'confirmed'), 0) as commission_cop,
  coalesce(sum(b.commission_cop) filter (where b.status = 'confirmed' and b.commission_paid_at is not null), 0) as commission_paid_cop,
  coalesce(sum(b.commission_cop) filter (where b.status = 'confirmed' and b.commission_paid_at is null), 0) as commission_due_cop
from bookings b
join tours t on t.id = b.tour_id
where b.referrer_id is not null
group by b.referrer_id, t.id, t.title, t.commission_pct;

grant select on seller_commissions to authenticated;

commit;

-- ------------------------------------------------------------
-- 6. Comprobación: reservas con vendedor y su comisión
-- ------------------------------------------------------------
select b.created_at::date as fecha, t.title as tour, b.status, b.amount_cop,
       b.commission_pct, b.commission_cop, b.commission_paid_at
from bookings b
join tours t on t.id = b.tour_id
where b.referrer_id is not null
order by b.created_at desc
limit 20;
