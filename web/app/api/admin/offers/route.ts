import { NextResponse } from 'next/server';
import { getSupabaseAdmin } from '@/lib/supabase-admin';
import { requireStaff } from '@/lib/require-staff';
import { normalizePromoCode } from '@/lib/pricing';

// Ofertas por fechas y códigos promocionales (Admin y God). Todo pasa por aquí: la base no deja
// escribir estas tablas desde el navegador. Cada cambio queda en el registro de acciones.
//
// GET                          → { offers, codes } (los códigos con sus usos confirmados)
// POST   { kind: 'offer', ... } → crear o editar oferta (con id = editar)
// POST   { kind: 'code', ... }  → crear o editar código
// DELETE { kind, id }          → borrar

const isDay = (v: unknown): v is string => typeof v === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(v);
const isId = (v: unknown): v is string => typeof v === 'string' && /^[0-9a-f-]{36}$/.test(v);

function bad(error: string, status = 400) {
  return NextResponse.json({ error }, { status });
}

function missingMigration(err: { code?: string; message?: string } | null) {
  return Boolean(err && (err.code === '42P01' || /tour_offers|promo_codes/.test(err.message ?? '')));
}

export async function GET(request: Request) {
  try {
    const admin = getSupabaseAdmin();
    const check = await requireStaff(request, admin);
    if (!check.ok) return check.response;

    const [{ data: offers, error: offersError }, { data: codes, error: codesError }] = await Promise.all([
      admin.from('tour_offers').select('*').order('starts_on', { ascending: false }),
      admin.from('promo_codes').select('*').order('created_at', { ascending: false }),
    ]);
    if (offersError || codesError) {
      const err = offersError ?? codesError;
      console.error('[admin:offers:GET]', err);
      return bad(missingMigration(err) ? 'Falta aplicar la migración de ofertas en Supabase.' : 'No se pudieron cargar las ofertas', 500);
    }

    // Usos de cada código: reservas confirmadas que lo usaron
    const uses = new Map<string, number>();
    if (codes?.length) {
      const { data: used } = await admin
        .from('bookings')
        .select('promo_code_id')
        .eq('status', 'confirmed')
        .in('promo_code_id', codes.map((c) => c.id));
      used?.forEach((b) => uses.set(b.promo_code_id, (uses.get(b.promo_code_id) ?? 0) + 1));
    }

    return NextResponse.json({
      offers: offers ?? [],
      codes: (codes ?? []).map((c) => ({ ...c, uses: uses.get(c.id) ?? 0 })),
    });
  } catch (err: unknown) {
    console.error('[admin:offers:GET:fatal]', err);
    return bad('Error al consultar las ofertas', 500);
  }
}

export async function POST(request: Request) {
  try {
    const admin = getSupabaseAdmin();
    const check = await requireStaff(request, admin);
    if (!check.ok) return check.response;
    const db = getSupabaseAdmin({ actorId: check.userId });

    const body = (await request.json().catch(() => null)) as Record<string, unknown> | null;
    if (!body) return bad('Datos inválidos');
    const id = isId(body.id) ? body.id : null;

    const type = body.discount_type === 'amount' ? 'amount' : body.discount_type === 'percent' ? 'percent' : null;
    const value = Number(body.discount_value);
    if (!type) return bad('Elige si el descuento es en % o en pesos');
    if (!Number.isFinite(value) || value <= 0) return bad('El descuento debe ser mayor que 0');
    if (type === 'percent' && value > 90) return bad('El descuento no puede pasar del 90 %');

    if (body.kind === 'offer') {
      if (!isId(body.tour_id)) return bad('Elige el tour de la oferta');
      if (!isDay(body.starts_on) || !isDay(body.ends_on)) return bad('Elige las fechas de inicio y fin');
      if (body.ends_on < body.starts_on) return bad('La fecha de fin no puede ser antes de la de inicio');
      const title = typeof body.title === 'string' && body.title.trim() ? body.title.trim().slice(0, 60) : 'Oferta';

      const { data: tour } = await admin.from('tours').select('price_cop').eq('id', body.tour_id).maybeSingle();
      if (!tour) return bad('Ese tour no existe');
      if (type === 'amount' && value >= tour.price_cop) return bad('El descuento por persona debe ser menor que el precio del tour');

      const row = {
        tour_id: body.tour_id,
        title,
        discount_type: type,
        discount_value: value,
        starts_on: body.starts_on,
        ends_on: body.ends_on,
        featured: body.featured !== false,
        active: body.active !== false,
      };
      const { error } = id
        ? await db.from('tour_offers').update(row).eq('id', id)
        : await db.from('tour_offers').insert(row);
      if (error) {
        console.error('[admin:offers:POST:offer]', error);
        return bad(missingMigration(error) ? 'Falta aplicar la migración de ofertas en Supabase.' : 'No se pudo guardar la oferta', 500);
      }
      return NextResponse.json({ success: true });
    }

    if (body.kind === 'code') {
      const code = normalizePromoCode(typeof body.code === 'string' ? body.code : '');
      if (!/^[A-Z0-9]{3,20}$/.test(code)) return bad('El código debe tener de 3 a 20 letras o números, sin espacios');
      const maxUses = body.max_uses === null || body.max_uses === '' || body.max_uses === undefined ? null : Number(body.max_uses);
      if (maxUses !== null && (!Number.isInteger(maxUses) || maxUses < 1)) return bad('El límite de usos debe ser un número entero mayor que 0');
      const expires = body.expires_on ? body.expires_on : null;
      if (expires !== null && !isDay(expires)) return bad('Fecha de vencimiento inválida');
      const tourId = isId(body.tour_id) ? body.tour_id : null;

      const row = {
        code,
        discount_type: type,
        discount_value: value,
        tour_id: tourId,
        max_uses: maxUses,
        expires_on: expires,
        active: body.active !== false,
      };
      const { error } = id
        ? await db.from('promo_codes').update(row).eq('id', id)
        : await db.from('promo_codes').insert(row);
      if (error) {
        console.error('[admin:offers:POST:code]', error);
        if (error.code === '23505') return bad('Ya existe un código igual', 409);
        return bad(missingMigration(error) ? 'Falta aplicar la migración de ofertas en Supabase.' : 'No se pudo guardar el código', 500);
      }
      return NextResponse.json({ success: true });
    }

    return bad('Tipo inválido');
  } catch (err: unknown) {
    console.error('[admin:offers:POST:fatal]', err);
    return bad('Error al guardar', 500);
  }
}

export async function DELETE(request: Request) {
  try {
    const admin = getSupabaseAdmin();
    const check = await requireStaff(request, admin);
    if (!check.ok) return check.response;
    const db = getSupabaseAdmin({ actorId: check.userId });

    const body = (await request.json().catch(() => null)) as { kind?: string; id?: string } | null;
    if (!body || !isId(body.id) || (body.kind !== 'offer' && body.kind !== 'code')) return bad('Datos inválidos');
    const table = body.kind === 'offer' ? 'tour_offers' : 'promo_codes';
    const { error } = await db.from(table).delete().eq('id', body.id);
    if (error) {
      console.error('[admin:offers:DELETE]', error);
      return bad('No se pudo borrar', 500);
    }
    return NextResponse.json({ success: true });
  } catch (err: unknown) {
    console.error('[admin:offers:DELETE:fatal]', err);
    return bad('Error al borrar', 500);
  }
}
