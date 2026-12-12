import { NextResponse } from 'next/server';
import { getSupabaseAdmin } from '@/lib/supabase-admin';
import { requireStaff } from '@/lib/require-staff';
import { bookingCommission } from '@/lib/commission';

type BookingStatus = 'pending' | 'confirmed' | 'cancelled';
const STATUSES: BookingStatus[] = ['pending', 'confirmed', 'cancelled'];

interface BookingRow {
  id: string;
  tour_id: string;
  traveler_id: string | null;
  referrer_id: string | null;
  customer_name: string;
  customer_phone: string;
  people_count: number;
  amount_cop: number | null;
  status: BookingStatus;
  created_at: string;
  wompi_status?: string | null;
  paid_at?: string | null;
  commission_cop?: number | null;
  commission_paid_at?: string | null;
  tour?: { title: string; price_cop: number; commission_pct: number } | null;
}

// Lista de reservas para /admin (las más recientes primero), con el tour, el vendedor y su comisión
export async function GET(request: Request) {
  try {
    const admin = getSupabaseAdmin();
    const check = await requireStaff(request, admin);
    if (!check.ok) return check.response;

    const { data, error } = await admin
      .from('bookings')
      .select('*, tour:tours(title, price_cop, commission_pct)')
      .order('created_at', { ascending: false })
      .limit(500);

    if (error) {
      console.error('[admin:bookings:GET]', error);
      return NextResponse.json({ error: 'No se pudieron cargar las reservas' }, { status: 500 });
    }

    const rows = (data ?? []) as BookingRow[];

    // Nombres y códigos de vendedores y viajeros con cuenta
    const profileIds = [...new Set(rows.flatMap((b) => [b.referrer_id, b.traveler_id]).filter(Boolean))] as string[];
    const profiles = new Map<string, { full_name: string; referral_code: string }>();
    if (profileIds.length > 0) {
      const { data: profileRows } = await admin
        .from('profiles')
        .select('id, full_name, referral_code')
        .in('id', profileIds);
      profileRows?.forEach((p) => profiles.set(p.id, { full_name: p.full_name, referral_code: p.referral_code }));
    }

    const bookings = rows.map((b) => {
      const amount = Number(b.amount_cop) || (b.tour ? b.tour.price_cop * b.people_count : 0);
      const seller = b.referrer_id ? profiles.get(b.referrer_id) : undefined;
      return {
        id: b.id,
        createdAt: b.created_at,
        status: b.status,
        customerName: b.customer_name,
        customerPhone: b.customer_phone,
        peopleCount: b.people_count,
        amountCop: amount,
        tourTitle: b.tour?.title ?? 'Tour eliminado',
        hasAccount: Boolean(b.traveler_id),
        seller: seller ? { name: seller.full_name, code: seller.referral_code } : null,
        commissionCop: b.referrer_id ? bookingCommission(b) : 0,
        commissionPaidAt: b.commission_paid_at ?? null,
        paidOnline: b.wompi_status === 'APPROVED' || Boolean(b.paid_at),
      };
    });

    return NextResponse.json({ bookings });
  } catch (err: unknown) {
    console.error('[admin:bookings:GET:fatal]', err);
    return NextResponse.json({ error: 'Error al consultar reservas' }, { status: 500 });
  }
}

// Cambiar el estado de una reserva (confirmar, cancelar o volver a pendiente)
export async function PATCH(request: Request) {
  try {
    const admin = getSupabaseAdmin();
    const check = await requireStaff(request, admin);
    if (!check.ok) return check.response;
    // Los cambios se hacen a nombre de quien está en el panel (queda en el registro de acciones)
    const db = getSupabaseAdmin({ actorId: check.userId });

    const body = (await request.json().catch(() => null)) as { bookingId?: string; status?: string } | null;
    const status = body?.status as BookingStatus | undefined;
    if (!body?.bookingId || typeof body.bookingId !== 'string' || !status || !STATUSES.includes(status)) {
      return NextResponse.json({ error: 'Reserva o estado inválido' }, { status: 400 });
    }

    // Una reserva con la comisión ya pagada no sale de "confirmada" sin deshacer antes el pago
    if (status !== 'confirmed') {
      const { data: current } = await admin
        .from('bookings')
        .select('commission_paid_at')
        .eq('id', body.bookingId)
        .maybeSingle();
      if (current?.commission_paid_at) {
        return NextResponse.json(
          { error: 'La comisión de esta reserva ya se pagó al vendedor. Usa "Deshacer pago de comisión" antes de cambiarla.' },
          { status: 409 }
        );
      }
    }

    const { data, error } = await db
      .from('bookings')
      .update({ status })
      .eq('id', body.bookingId)
      .select('id, status')
      .maybeSingle();

    if (error) {
      console.error('[admin:bookings:PATCH]', error);
      return NextResponse.json({ error: 'No se pudo actualizar la reserva' }, { status: 500 });
    }
    if (!data) {
      return NextResponse.json({ error: 'La reserva no existe' }, { status: 404 });
    }

    return NextResponse.json({ success: true, booking: data });
  } catch (err: unknown) {
    console.error('[admin:bookings:PATCH:fatal]', err);
    return NextResponse.json({ error: 'Error al actualizar la reserva' }, { status: 500 });
  }
}
