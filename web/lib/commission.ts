import type { Booking } from './types';

// Comisión del vendedor por una reserva. La calcula y la guarda la base al crear la reserva
// (migración 20261212): ya no cambia aunque luego se cambie la comisión del tour.
// Las reservas anteriores a esa migración se calculan aquí con el % actual del tour.
const FALLBACK_COMMISSION_PCT = 15;

interface CommissionSource {
  amount_cop?: number | null;
  people_count: number;
  commission_cop?: number | null;
  tour?: { price_cop: number; commission_pct: number } | null;
}

export function bookingCommission(b: CommissionSource): number {
  if (typeof b.commission_cop === 'number') return b.commission_cop;
  const amount = Number(b.amount_cop) || (b.tour ? b.tour.price_cop * b.people_count : 0);
  const pct = b.tour?.commission_pct ?? FALLBACK_COMMISSION_PCT;
  return Math.round((amount * pct) / 100);
}

export function isCommissionPaid(b: Pick<Booking, 'commission_paid_at'>): boolean {
  return Boolean(b.commission_paid_at);
}
