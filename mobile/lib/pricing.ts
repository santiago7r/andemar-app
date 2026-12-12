// Precio de una reserva con ofertas (PLAN-PERMISOS.md, Fase E).
// Regla: se aplica un solo descuento, el mayor, entre la oferta por fechas, el precio por grupo
// y el código promocional. Lo que se cobra lo calcula siempre el servidor con esta función;
// la web y la app solo lo muestran.

export type DiscountType = 'percent' | 'amount';
export type DiscountKind = 'offer' | 'group' | 'promo';

export interface TourOffer {
  id: string;
  tour_id: string;
  title: string;
  discount_type: DiscountType;
  /** % (máximo 90) o pesos de descuento por persona */
  discount_value: number;
  /** AAAA-MM-DD, inclusive, hora de Colombia */
  starts_on: string;
  ends_on: string;
  featured: boolean;
  active: boolean;
}

export interface PromoCode {
  id: string;
  code: string;
  discount_type: DiscountType;
  /** % (máximo 90) o pesos de descuento sobre el total */
  discount_value: number;
  tour_id: string | null;
  max_uses: number | null;
  expires_on: string | null;
  active: boolean;
}

export interface GroupDiscount {
  minPeople: number;
  pct: number;
}

export interface PriceQuote {
  people: number;
  unitPrice: number;
  /** Precio sin descuento */
  baseAmount: number;
  discount: number;
  /** Lo que se cobra */
  total: number;
  kind: DiscountKind | null;
  offerId: string | null;
  promoCodeId: string | null;
  /** Texto para mostrar, p. ej. "Oferta Temporada baja (−15 %)" */
  label: string | null;
}

/** Nunca se descuenta más del 90 % del total */
const MAX_DISCOUNT_SHARE = 0.9;

/** Fecha de hoy en Colombia (UTC−5, sin horario de verano), AAAA-MM-DD */
export function todayInColombia(now: Date = new Date()): string {
  return new Date(now.getTime() - 5 * 60 * 60 * 1000).toISOString().slice(0, 10);
}

export function isOfferLive(offer: TourOffer, today: string): boolean {
  return offer.active && offer.starts_on <= today && today <= offer.ends_on;
}

/** Descuento por persona de una oferta, en pesos */
export function offerUnitDiscount(offer: Pick<TourOffer, 'discount_type' | 'discount_value'>, unitPrice: number): number {
  const raw =
    offer.discount_type === 'percent'
      ? Math.round((unitPrice * Number(offer.discount_value)) / 100)
      : Math.round(Number(offer.discount_value));
  return Math.max(0, Math.min(raw, Math.floor(unitPrice * MAX_DISCOUNT_SHARE)));
}

/** La oferta vigente que más descuenta para un tour (o null) */
export function bestOffer(offers: TourOffer[], tourId: string, unitPrice: number, today: string): TourOffer | null {
  let best: TourOffer | null = null;
  for (const o of offers) {
    if (o.tour_id !== tourId || !isOfferLive(o, today)) continue;
    if (!best || offerUnitDiscount(o, unitPrice) > offerUnitDiscount(best, unitPrice)) best = o;
  }
  return best;
}

/** Texto corto del descuento: "−15 %" o "−$50.000" */
export function discountBadge(type: DiscountType, value: number, formatCOP: (n: number) => string): string {
  return type === 'percent' ? `−${Number(value)} %` : `−${formatCOP(Number(value))}`;
}

/** Si el código no sirve, el motivo para el viajero; si sirve, null */
export function promoProblem(promo: PromoCode | null, tourId: string, today: string, usedCount: number): string | null {
  if (!promo || !promo.active) return 'Ese código no existe o ya no está activo.';
  if (promo.expires_on && today > promo.expires_on) return 'Ese código ya venció.';
  if (promo.tour_id && promo.tour_id !== tourId) return 'Ese código no aplica para este tour.';
  if (promo.max_uses !== null && usedCount >= promo.max_uses) return 'Ese código ya se usó el máximo de veces.';
  return null;
}

/** Normaliza lo que escribe el viajero: sin espacios y en mayúsculas */
export function normalizePromoCode(input: string | null | undefined): string {
  return (input ?? '').replace(/\s+/g, '').toUpperCase().slice(0, 20);
}

export function quotePrice(args: {
  unitPrice: number;
  people: number;
  offer?: TourOffer | null;
  group?: GroupDiscount | null;
  /** Solo un código ya validado con promoProblem */
  promo?: PromoCode | null;
  formatCOP: (n: number) => string;
}): PriceQuote {
  const { unitPrice, people, offer, group, promo, formatCOP } = args;
  const baseAmount = unitPrice * people;
  const cap = Math.floor(baseAmount * MAX_DISCOUNT_SHARE);

  type Candidate = { kind: DiscountKind; amount: number; label: string; offerId?: string; promoCodeId?: string };
  const candidates: Candidate[] = [];

  if (offer) {
    candidates.push({
      kind: 'offer',
      amount: offerUnitDiscount(offer, unitPrice) * people,
      label: `Oferta ${offer.title} (${discountBadge(offer.discount_type, offer.discount_value, formatCOP)}${
        offer.discount_type === 'amount' ? ' por persona' : ''
      })`,
      offerId: offer.id,
    });
  }
  if (group && people >= group.minPeople) {
    candidates.push({
      kind: 'group',
      amount: Math.round((baseAmount * Number(group.pct)) / 100),
      label: `Descuento por grupo (${group.minPeople} o más personas, −${Number(group.pct)} %)`,
    });
  }
  if (promo) {
    candidates.push({
      kind: 'promo',
      amount:
        promo.discount_type === 'percent'
          ? Math.round((baseAmount * Number(promo.discount_value)) / 100)
          : Math.round(Number(promo.discount_value)),
      label: `Código ${promo.code} (${discountBadge(promo.discount_type, promo.discount_value, formatCOP)})`,
      promoCodeId: promo.id,
    });
  }

  // Solo el mayor. Si empatan, gana el primero (oferta, luego grupo, luego código)
  let best: Candidate | null = null;
  for (const c of candidates) if (c.amount > 0 && (!best || c.amount > best.amount)) best = c;

  const discount = best ? Math.min(best.amount, cap) : 0;
  return {
    people,
    unitPrice,
    baseAmount,
    discount,
    total: baseAmount - discount,
    kind: best ? best.kind : null,
    offerId: best?.offerId ?? null,
    promoCodeId: best?.promoCodeId ?? null,
    label: best ? best.label : null,
  };
}
