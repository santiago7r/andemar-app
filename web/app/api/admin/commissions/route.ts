import { NextResponse } from 'next/server';
import { getSupabaseAdmin } from '@/lib/supabase-admin';
import { requireStaff } from '@/lib/require-staff';
import { bookingCommission } from '@/lib/commission';

// Comisiones por vendedor y pago de comisiones (Admin y God).
// La comisión de cada reserva la guarda la base al crearla (migración 20261212).

interface Row {
  id: string;
  referrer_id: string;
  status: 'pending' | 'confirmed' | 'cancelled';
  amount_cop: number | null;
  people_count: number;
  commission_cop: number | null;
  commission_paid_at: string | null;
  tour?: { price_cop: number; commission_pct: number } | null;
}

export interface SellerCommissionSummary {
  sellerId: string;
  name: string;
  code: string;
  confirmedCount: number;
  earnedCop: number;
  paidCop: number;
  dueCop: number;
  dueCount: number;
  pendingCount: number;
  lastPaidAt: string | null;
}

// Resumen por vendedor: ganado (reservas confirmadas), pagado y por pagar
export async function GET(request: Request) {
  try {
    const admin = getSupabaseAdmin();
    const check = await requireStaff(request, admin);
    if (!check.ok) return check.response;

    const { data, error } = await admin
      .from('bookings')
      .select('id, referrer_id, status, amount_cop, people_count, commission_cop, commission_paid_at, tour:tours(price_cop, commission_pct)')
      .not('referrer_id', 'is', null);
    if (error) {
      console.error('[admin:commissions:GET]', error);
      return NextResponse.json({ error: 'No se pudieron cargar las comisiones' }, { status: 500 });
    }

    const rows = (data ?? []) as unknown as Row[];
    const bySeller = new Map<string, SellerCommissionSummary>();
    for (const b of rows) {
      const s =
        bySeller.get(b.referrer_id) ??
        {
          sellerId: b.referrer_id,
          name: '',
          code: '',
          confirmedCount: 0,
          earnedCop: 0,
          paidCop: 0,
          dueCop: 0,
          dueCount: 0,
          pendingCount: 0,
          lastPaidAt: null,
        };
      if (b.status === 'pending') s.pendingCount += 1;
      if (b.status === 'confirmed') {
        const value = bookingCommission(b);
        s.confirmedCount += 1;
        s.earnedCop += value;
        if (b.commission_paid_at) {
          s.paidCop += value;
          if (!s.lastPaidAt || b.commission_paid_at > s.lastPaidAt) s.lastPaidAt = b.commission_paid_at;
        } else {
          s.dueCop += value;
          s.dueCount += 1;
        }
      }
      bySeller.set(b.referrer_id, s);
    }

    if (bySeller.size > 0) {
      const { data: profiles } = await admin
        .from('profiles')
        .select('id, full_name, referral_code')
        .in('id', [...bySeller.keys()]);
      profiles?.forEach((p) => {
        const s = bySeller.get(p.id);
        if (s) {
          s.name = p.full_name;
          s.code = p.referral_code;
        }
      });
    }

    const sellers = [...bySeller.values()].sort((a, b) => b.dueCop - a.dueCop || b.earnedCop - a.earnedCop);
    return NextResponse.json({ sellers });
  } catch (err: unknown) {
    console.error('[admin:commissions:GET:fatal]', err);
    return NextResponse.json({ error: 'Error al consultar comisiones' }, { status: 500 });
  }
}

// Marcar como pagadas todas las comisiones por pagar de un vendedor: { sellerId }
export async function POST(request: Request) {
  try {
    const admin = getSupabaseAdmin();
    const check = await requireStaff(request, admin);
    if (!check.ok) return check.response;
    // Los cambios se hacen a nombre de quien está en el panel (queda en el registro de acciones)
    const db = getSupabaseAdmin({ actorId: check.userId });

    const body = (await request.json().catch(() => null)) as { sellerId?: string } | null;
    if (!body?.sellerId || typeof body.sellerId !== 'string') {
      return NextResponse.json({ error: 'Vendedor requerido' }, { status: 400 });
    }

    const { data, error } = await db
      .from('bookings')
      .update({ commission_paid_at: new Date().toISOString(), commission_paid_by: check.userId })
      .eq('referrer_id', body.sellerId)
      .eq('status', 'confirmed')
      .is('commission_paid_at', null)
      .select('id, commission_cop');
    if (error) {
      console.error('[admin:commissions:POST]', error);
      return NextResponse.json({ error: 'No se pudo marcar el pago' }, { status: 500 });
    }
    if (!data || data.length === 0) {
      return NextResponse.json({ error: 'Este vendedor no tiene comisiones por pagar' }, { status: 409 });
    }

    const totalCop = data.reduce((acc, b) => acc + (b.commission_cop ?? 0), 0);
    return NextResponse.json({ success: true, count: data.length, totalCop });
  } catch (err: unknown) {
    console.error('[admin:commissions:POST:fatal]', err);
    return NextResponse.json({ error: 'Error al marcar el pago' }, { status: 500 });
  }
}

// Deshacer el pago de la comisión de una reserva: { bookingId }
export async function DELETE(request: Request) {
  try {
    const admin = getSupabaseAdmin();
    const check = await requireStaff(request, admin);
    if (!check.ok) return check.response;
    // Los cambios se hacen a nombre de quien está en el panel (queda en el registro de acciones)
    const db = getSupabaseAdmin({ actorId: check.userId });

    const body = (await request.json().catch(() => null)) as { bookingId?: string } | null;
    if (!body?.bookingId || typeof body.bookingId !== 'string') {
      return NextResponse.json({ error: 'Reserva requerida' }, { status: 400 });
    }

    const { data, error } = await db
      .from('bookings')
      .update({ commission_paid_at: null, commission_paid_by: null })
      .eq('id', body.bookingId)
      .not('commission_paid_at', 'is', null)
      .select('id')
      .maybeSingle();
    if (error) {
      console.error('[admin:commissions:DELETE]', error);
      return NextResponse.json({ error: 'No se pudo deshacer el pago' }, { status: 500 });
    }
    if (!data) {
      return NextResponse.json({ error: 'Esa reserva no tiene comisión pagada' }, { status: 404 });
    }
    return NextResponse.json({ success: true });
  } catch (err: unknown) {
    console.error('[admin:commissions:DELETE:fatal]', err);
    return NextResponse.json({ error: 'Error al deshacer el pago' }, { status: 500 });
  }
}
