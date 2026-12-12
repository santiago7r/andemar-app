import type { TourOffer } from './pricing';

export type TourCategory = 'playa' | 'isla' | 'montana';
/** Tipo de cuenta. Cada cuenta tiene uno solo; admin y god no reservan ni venden. */
export type UserRole = 'traveler' | 'seller' | 'admin' | 'god';
/** Tipos que se pueden elegir al registrarse */
export type SignupRole = 'traveler' | 'seller';

export interface Tour {
  id: string;
  slug: string;
  title: string;
  category: TourCategory;
  location: string;
  price_cop: number;
  rating: number;
  cover_color: string;
  video_360_url: string | null;
  /** Video largo en YouTube (no listado). Opcional: la columna llega con la migración 20261210 */
  youtube_url?: string | null;
  includes: string[];
  description: string | null;
  commission_pct: number;
  /** Descuento por grupo: desde cuántas personas y qué % (migración 20261213_ofertas). Ambos o ninguno. */
  group_min_people?: number | null;
  group_discount_pct?: number | null;
  /** Mejor oferta vigente hoy (la agrega el servidor con attachOffers; no es columna de la tabla) */
  offer?: TourOffer | null;
  active: boolean;
  created_at: string;
}

export interface Profile {
  id: string;
  full_name: string;
  role: UserRole;
  referral_code: string;
  /** Calculada en la base: true si role es admin o god. Usa isStaff(role) en el código. */
  is_admin: boolean;
  created_at: string;
}

// Fila de la vista seller_commissions (supabase/schema.sql)
export interface SellerCommission {
  seller_id: string;
  tour_id: string;
  tour_title: string;
  commission_pct: number;
  bookings_confirmed: number;
  commission_cop: number;
}

export interface Booking {
  id: string;
  tour_id: string;
  traveler_id: string | null;
  referrer_id: string | null;
  customer_name: string;
  customer_phone: string;
  people_count: number;
  amount_cop: number;
  status: 'pending' | 'confirmed' | 'cancelled';
  created_at: string;
  /** % y valor de la comisión, congelados al crear la reserva (migración 20261212) */
  commission_pct?: number | null;
  commission_cop?: number | null;
  /** Cuándo se le pagó la comisión al vendedor */
  commission_paid_at?: string | null;
  tour?: Tour;
}

