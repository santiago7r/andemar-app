-- ============================================================
-- Andemar — Ofertas especiales (2026-12-13)
-- Plan: PLAN-PERMISOS.md, Fase E.
--
-- Pégalo completo en Supabase → SQL Editor y dale Run ANTES de unir el PR.
-- Se puede correr más de una vez sin romper nada. Si algo falla, no se aplica nada.
--
-- Qué hace:
--   1. tour_offers: descuento de un tour entre dos fechas (% o pesos por persona).
--      "featured" = aparece en la sección Ofertas del Inicio.
--   2. promo_codes: códigos que el viajero escribe al reservar (% o pesos sobre el total),
--      para un tour o para todos, con límite de usos y vencimiento opcionales.
--   3. tours.group_min_people / group_discount_pct: descuento automático desde N personas.
--   4. bookings guarda el desglose: precio sin descuento, descuento y de dónde salió.
--      amount_cop sigue siendo lo que se cobra, y la comisión se calcula sobre eso.
--   5. Solo Admin y God crean o cambian ofertas y códigos (desde la web, por el servidor).
--      Los códigos no son públicos: el servidor los revisa al reservar.
--   6. Los cambios quedan en el registro de acciones.
--
-- Solo se aplica un descuento por reserva: el mayor. Eso lo decide el servidor.
-- ============================================================

begin;

-- ------------------------------------------------------------
-- 1. Ofertas por fechas
-- ------------------------------------------------------------
create table if not exists tour_offers (
  id uuid primary key default gen_random_uuid(),
  tour_id uuid not null references tours(id) on delete cascade,
  title text not null default 'Oferta',
  discount_type text not null check (discount_type in ('percent', 'amount')),
  discount_value numeric(12, 2) not null check (discount_value > 0),
  starts_on date not null,
  ends_on date not null,
  featured boolean not null default true,
  active boolean not null default true,
  created_at timestamptz not null default now(),
  constraint tour_offers_dates_check check (ends_on >= starts_on),
  constraint tour_offers_percent_check check (discount_type <> 'percent' or discount_value <= 90)
);
create index if not exists tour_offers_tour_idx on tour_offers (tour_id, starts_on, ends_on);

-- ------------------------------------------------------------
-- 2. Códigos promocionales
-- ------------------------------------------------------------
create table if not exists promo_codes (
  id uuid primary key default gen_random_uuid(),
  code text not null unique check (code ~ '^[A-Z0-9]{3,20}$'),
  discount_type text not null check (discount_type in ('percent', 'amount')),
  discount_value numeric(12, 2) not null check (discount_value > 0),
  -- null = sirve para todos los tours
  tour_id uuid references tours(id) on delete cascade,
  -- null = sin límite. Cuenta solo reservas pagadas o confirmadas
  max_uses integer check (max_uses is null or max_uses > 0),
  -- null = no vence. Sirve hasta ese día inclusive (hora de Colombia)
  expires_on date,
  active boolean not null default true,
  created_at timestamptz not null default now(),
  constraint promo_codes_percent_check check (discount_type <> 'percent' or discount_value <= 90)
);

-- ------------------------------------------------------------
-- 3. Descuento por grupo en cada tour
-- ------------------------------------------------------------
alter table tours add column if not exists group_min_people integer;
alter table tours add column if not exists group_discount_pct numeric(4, 2);
alter table tours drop constraint if exists tours_group_discount_check;
alter table tours add constraint tours_group_discount_check check (
  (group_min_people is null and group_discount_pct is null)
  or (group_min_people >= 2 and group_discount_pct > 0 and group_discount_pct <= 90)
);

-- ------------------------------------------------------------
-- 4. Desglose del precio en cada reserva
-- ------------------------------------------------------------
alter table bookings add column if not exists base_amount_cop integer;
alter table bookings add column if not exists discount_cop integer not null default 0;
alter table bookings add column if not exists discount_kind text;
alter table bookings add column if not exists offer_id uuid references tour_offers(id) on delete set null;
alter table bookings add column if not exists promo_code_id uuid references promo_codes(id) on delete set null;
alter table bookings drop constraint if exists bookings_discount_kind_check;
alter table bookings add constraint bookings_discount_kind_check
  check (discount_kind is null or discount_kind in ('offer', 'group', 'promo'));
create index if not exists bookings_promo_code_idx on bookings (promo_code_id) where promo_code_id is not null;

-- ------------------------------------------------------------
-- 5. Permisos
-- ------------------------------------------------------------
alter table tour_offers enable row level security;
alter table promo_codes enable row level security;

-- Nadie escribe desde el navegador o la app: lo hace el servidor después de revisar que sea Admin o God
revoke insert, update, delete on tour_offers, promo_codes from anon, authenticated;
grant select on tour_offers to anon, authenticated;
grant select on promo_codes to authenticated;

drop policy if exists "tour_offers: lectura pública de ofertas activas" on tour_offers;
create policy "tour_offers: lectura pública de ofertas activas"
  on tour_offers for select using (active = true or public.is_staff());

-- Los códigos no se publican (alguien podría ver todos los descuentos)
drop policy if exists "promo_codes: solo admin y god" on promo_codes;
create policy "promo_codes: solo admin y god"
  on promo_codes for select using (public.is_staff());

-- ------------------------------------------------------------
-- 6. Registro de acciones
-- ------------------------------------------------------------
create or replace function public.audit_offers()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  d record;
  tour_title text := (select title from tours where id = coalesce(new.tour_id, old.tour_id));
  label text := coalesce(new.title, old.title) || coalesce(' · ' || tour_title, '');
begin
  if tg_op = 'INSERT' then
    perform audit_write('offer.create', 'offer', new.id::text, label, null, to_jsonb(new) - 'created_at' - 'id');
  elsif tg_op = 'DELETE' then
    perform audit_write('offer.delete', 'offer', old.id::text, label, to_jsonb(old) - 'created_at' - 'id', null);
  else
    select * into d from audit_diff(to_jsonb(old), to_jsonb(new), array['created_at']);
    if d.after <> '{}'::jsonb or d.before <> '{}'::jsonb then
      perform audit_write('offer.update', 'offer', new.id::text, label, d.before, d.after);
    end if;
  end if;
  return null;
end;
$$;

drop trigger if exists tour_offers_audit on tour_offers;
create trigger tour_offers_audit
  after insert or update or delete on tour_offers
  for each row execute function public.audit_offers();

create or replace function public.audit_promo_codes()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  d record;
begin
  if tg_op = 'INSERT' then
    perform audit_write('promo.create', 'promo', new.id::text, new.code, null, to_jsonb(new) - 'created_at' - 'id');
  elsif tg_op = 'DELETE' then
    perform audit_write('promo.delete', 'promo', old.id::text, old.code, to_jsonb(old) - 'created_at' - 'id', null);
  else
    select * into d from audit_diff(to_jsonb(old), to_jsonb(new), array['created_at']);
    if d.after <> '{}'::jsonb or d.before <> '{}'::jsonb then
      perform audit_write('promo.update', 'promo', new.id::text, new.code, d.before, d.after);
    end if;
  end if;
  return null;
end;
$$;

drop trigger if exists promo_codes_audit on promo_codes;
create trigger promo_codes_audit
  after insert or update or delete on promo_codes
  for each row execute function public.audit_promo_codes();

commit;

select
  exists (select 1 from information_schema.tables where table_name = 'tour_offers') as tiene_ofertas,
  exists (select 1 from information_schema.tables where table_name = 'promo_codes') as tiene_codigos,
  exists (select 1 from information_schema.columns where table_name = 'tours' and column_name = 'group_min_people') as tiene_grupos;
