import { NextResponse } from 'next/server';
import { getSupabaseAdmin } from '@/lib/supabase-admin';
import { quoteBooking } from '@/lib/quote-server';

// Vista previa del precio antes de reservar (web y app): { tourId, people, promoCode? }
// Es el mismo cálculo que usa /api/reservas para cobrar.
export async function POST(request: Request) {
  try {
    const body = (await request.json().catch(() => null)) as {
      tourId?: string;
      people?: number;
      promoCode?: string | null;
    } | null;
    const people = Number(body?.people);
    if (!body?.tourId || typeof body.tourId !== 'string' || !Number.isInteger(people) || people < 1 || people > 20) {
      return NextResponse.json({ error: 'Datos inválidos.' }, { status: 400 });
    }
    const result = await quoteBooking(getSupabaseAdmin(), {
      tourId: body.tourId,
      people,
      promoCode: typeof body.promoCode === 'string' ? body.promoCode : null,
    });
    if (!result) return NextResponse.json({ error: 'Tour no disponible.' }, { status: 404 });
    return NextResponse.json({ quote: result.quote, promoError: result.promoError });
  } catch (err: unknown) {
    console.error('[precio:fatal]', err);
    return NextResponse.json({ error: 'No se pudo calcular el precio.' }, { status: 500 });
  }
}
