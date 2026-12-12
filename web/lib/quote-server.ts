import type { SupabaseClient } from '@supabase/supabase-js';
import { formatCOP } from './format';
import {
  bestOffer,
  normalizePromoCode,
  promoProblem,
  quotePrice,
  todayInColombia,
  type PriceQuote,
  type PromoCode,
  type TourOffer,
} from './pricing';

// Precio de una reserva calculado en el servidor con los datos de la base (ofertas, grupo, código).
// Lo usan /api/precio (vista previa) y /api/reservas (lo que se cobra).
// Si la migración de ofertas aún no está aplicada, cobra el precio normal sin descuentos.

export interface ServerQuote {
  tour: { id: string; title: string; price_cop: number };
  quote: PriceQuote;
  /** El código promocional no sirve (se cobra sin él) */
  promoError: string | null;
}

export async function quoteBooking(
  db: SupabaseClient,
  args: { tourId: string; people: number; promoCode?: string | null }
): Promise<ServerQuote | null> {
  const { data: tour } = await db
    .from('tours')
    .select('*')
    .eq('id', args.tourId)
    .eq('active', true)
    .maybeSingle();
  if (!tour) return null;

  const today = todayInColombia();

  const { data: offers } = await db.from('tour_offers').select('*').eq('tour_id', tour.id).eq('active', true);
  const offer = bestOffer((offers ?? []) as TourOffer[], tour.id, tour.price_cop, today);

  const group =
    tour.group_min_people && tour.group_discount_pct
      ? { minPeople: Number(tour.group_min_people), pct: Number(tour.group_discount_pct) }
      : null;

  let promo: PromoCode | null = null;
  let promoError: string | null = null;
  const code = normalizePromoCode(args.promoCode);
  if (code) {
    const { data: found } = await db.from('promo_codes').select('*').eq('code', code).maybeSingle();
    let used = 0;
    if (found) {
      // Cuenta como usado solo cuando la reserva quedó confirmada (pagada)
      const { count } = await db
        .from('bookings')
        .select('id', { count: 'exact', head: true })
        .eq('promo_code_id', found.id)
        .eq('status', 'confirmed');
      used = count ?? 0;
    }
    promoError = promoProblem((found as PromoCode | null) ?? null, tour.id, today, used);
    if (!promoError) promo = found as PromoCode;
  }

  const quote = quotePrice({ unitPrice: tour.price_cop, people: args.people, offer, group, promo, formatCOP });
  return { tour: { id: tour.id, title: tour.title, price_cop: tour.price_cop }, quote, promoError };
}
