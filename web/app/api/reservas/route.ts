import { NextResponse } from 'next/server';
import { getSupabaseAdmin } from '@/lib/supabase-admin';
import { isAccountActive, isBanned } from '@/lib/account-status';
import { buildCheckoutUrl, isWompiConfigured } from '@/lib/wompi';
import { isStaff } from '@/lib/roles';

// La app pregunta si el pago en línea está activo para mostrar los textos correctos
export function GET() {
  return NextResponse.json({ pagoEnLinea: isWompiConfigured() });
}

export async function POST(request: Request) {
  try {
    const body = (await request.json().catch(() => null)) as {
      tourId?: string;
      name?: string;
      phone?: string;
      people?: number;
      ref?: string | null;
    } | null;

    const name = body?.name?.trim();
    const phone = body?.phone?.trim();
    const people = Number(body?.people);
    if (
      !body?.tourId ||
      !name ||
      !phone ||
      name.length > 120 ||
      phone.length > 30 ||
      !Number.isInteger(people) ||
      people < 1 ||
      people > 20
    ) {
      return NextResponse.json({ error: 'Datos de reserva inválidos.' }, { status: 400 });
    }

    const supabase = getSupabaseAdmin();

    const { data: tour } = await supabase
      .from('tours')
      .select('id, title, price_cop, commission_pct')
      .eq('id', body.tourId)
      .eq('active', true)
      .maybeSingle();

    if (!tour) {
      return NextResponse.json({ error: 'Tour no disponible o inactivo.' }, { status: 404 });
    }

    // Buscar al vendedor por código de referido (si viene ?ref=CODIGO)
    let referrerId: string | null = null;
    const refCode = typeof body.ref === 'string' ? body.ref.trim().slice(0, 32) : '';
    if (refCode) {
      // Acepta el código en mayúsculas o minúsculas (los perfiles viejos pueden tener cualquiera)
      const { data: sellerProfile } = await supabase
        .from('profiles')
        .select('id')
        .in('referral_code', [...new Set([refCode, refCode.toUpperCase(), refCode.toLowerCase()])])
        .eq('role', 'seller')
        .limit(1)
        .maybeSingle();

      // Un vendedor desactivado no gana comisión: la reserva sigue, pero sin vendedor asociado
      referrerId = sellerProfile?.id && (await isAccountActive(supabase, sellerProfile.id)) ? sellerProfile.id : null;
    }

    // Si el viajero tiene sesión activa, asociar la reserva a su cuenta
    let travelerId: string | null = null;
    const authHeader = request.headers.get('authorization');
    const token = authHeader?.replace(/^Bearer /, '');
    if (token) {
      const { data } = await supabase.auth.getUser(token);
      if (data.user && isBanned(data.user)) {
        return NextResponse.json({ error: 'Tu cuenta está desactivada. No puedes hacer reservas.' }, { status: 403 });
      }
      travelerId = data.user?.id ?? null;
    }

    // Las cuentas de administración (Admin y God) no reservan ni ganan comisiones
    if (travelerId) {
      const { data: travelerProfile } = await supabase.from('profiles').select('role').eq('id', travelerId).maybeSingle();
      if (isStaff(travelerProfile?.role)) {
        return NextResponse.json(
          { error: 'Las cuentas de administración no pueden reservar. Usa una cuenta de viajero.' },
          { status: 403 }
        );
      }
    }

    // Un vendedor no gana comisión reservando con su propio código
    if (referrerId && travelerId === referrerId) {
      referrerId = null;
    }

    const amountCop = tour.price_cop * people;

    // Verificar si Wompi está configurado
    const hasWompi = isWompiConfigured();

    // Sin Wompi la reserva queda 'pending' (solicitud) hasta que alguien la confirme. Solo en
    // desarrollo se confirma sola, para probar el panel del vendedor. En producción confirmarla
    // sola dejaría a cualquiera inflar las comisiones de un vendedor con reservas falsas.
    const autoConfirm = !hasWompi && process.env.NODE_ENV !== 'production';
    const initialStatus = autoConfirm ? 'confirmed' : 'pending';

    const insertPayload: Record<string, unknown> = {
      tour_id: tour.id,
      traveler_id: travelerId,
      referrer_id: referrerId,
      customer_name: name,
      customer_phone: phone,
      people_count: people,
      status: initialStatus,
    };

    // Intentar primero con amount_cop (si se corrió setup_completo.sql)
    let { data: booking, error } = await supabase
      .from('bookings')
      .insert({ ...insertPayload, amount_cop: amountCop })
      .select('id')
      .single();

    // Si la columna amount_cop aún no existe en Supabase, insertar sin ella
    if (error && (error.message?.includes('amount_cop') || error.code === '42703')) {
      const retry = await supabase
        .from('bookings')
        .insert(insertPayload)
        .select('id')
        .single();
      booking = retry.data;
      error = retry.error;
    }

    if (error || !booking) {
      console.error('[reservas:error]', error);
      return NextResponse.json({ error: 'No se pudo crear la reserva en la base de datos.' }, { status: 500 });
    }

    const origin = new URL(request.url).origin;
    const redirectUrl = `${origin}/reserva/resultado?reserva_id=${booking.id}`;

    if (hasWompi) {
      try {
        const checkoutUrl = buildCheckoutUrl(booking.id, amountCop, redirectUrl);
        return NextResponse.json({ checkoutUrl, bookingId: booking.id });
      } catch (e) {
        console.warn('[reservas] Error generando Wompi checkout, redirigiendo a confirmación directa:', e);
      }
    }

    // Sin pago en línea: se muestra el resultado de la solicitud
    return NextResponse.json({
      checkoutUrl: redirectUrl,
      bookingId: booking.id,
      directConfirmed: initialStatus === 'confirmed',
    });
  } catch (err: unknown) {
    // El detalle va al registro del servidor; al cliente no (puede revelar configuración)
    console.error('[reservas:fatal]', err);
    return NextResponse.json({ error: 'Error interno al procesar la reserva.' }, { status: 500 });
  }
}
