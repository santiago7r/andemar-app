import type { SupabaseClient } from '@supabase/supabase-js';
import { bestOffer, todayInColombia, type TourOffer } from './pricing';
import type { Tour } from './types';

// Ofertas vigentes hoy para mostrarlas en la app (tarjetas, ficha del tour y sección Ofertas del Inicio).
// Si la migración de ofertas aún no está aplicada, no hay ofertas y todo se ve como antes.

export async function loadLiveOffers(client: SupabaseClient): Promise<TourOffer[]> {
  const today = todayInColombia();
  const { data, error } = await client
    .from('tour_offers')
    .select('*')
    .eq('active', true)
    .lte('starts_on', today)
    .gte('ends_on', today);
  if (error) return [];
  return (data ?? []) as TourOffer[];
}

/** Le pone a cada tour su mejor oferta vigente (o null) */
export function attachOffers<T extends Tour>(tours: T[], offers: TourOffer[]): T[] {
  const today = todayInColombia();
  return tours.map((t) => ({ ...t, offer: bestOffer(offers, t.id, t.price_cop, today) }));
}
