import { notFound } from 'next/navigation';
import SellerPanelView, { type SaleItem } from '@/components/SellerPanelView';
import type { Profile, Tour } from '@/lib/types';

// Vista previa del panel de vendedor (W7) con datos de ejemplo, solo en desarrollo.
// Sirve para compararlo con design/preview/web-07-panel-vendedor.png sin iniciar sesión ni tocar Supabase.

const profile: Profile = {
  id: 'demo-seller',
  full_name: 'Andrés Mora',
  role: 'seller',
  referral_code: 'K7M2X9QA',
  is_admin: false,
  created_at: '2026-11-01T00:00:00Z',
};

function tour(id: string, slug: string, title: string, category: Tour['category'], location: string, price: number, pct: number): Tour {
  return {
    id, slug, title, category, location,
    price_cop: price, rating: 4.8, cover_color: '#0E7C90', video_360_url: null,
    includes: [], description: null, commission_pct: pct, active: true, created_at: '2026-11-01T00:00:00Z',
  };
}

const tours: Tour[] = [
  tour('t1', 'islas-del-rosario', 'Islas del Rosario', 'isla', 'Cartagena, Bolívar', 450000, 15),
  tour('t2', 'playa-blanca-baru', 'Playa Blanca, Barú', 'playa', 'Barú, Bolívar', 280000, 12),
  tour('t3', 'sierra-nevada', 'Sierra Nevada', 'montana', 'Santa Marta, Magdalena', 620000, 10),
];

function sale(id: string, t: Tour, name: string, people: number, status: SaleItem['status'], date: string): SaleItem {
  return {
    id, tour_id: t.id, traveler_id: null, referrer_id: 'demo-seller', customer_name: name, customer_phone: '3000000000',
    people_count: people, amount_cop: t.price_cop * people, status, created_at: date, tour: t,
  };
}

const sales: SaleItem[] = [
  sale('s1', tours[0], 'Camila Rojas', 2, 'confirmed', '2026-12-05T10:00:00Z'),
  sale('s2', tours[1], 'Juan Pérez', 3, 'pending', '2026-12-04T10:00:00Z'),
  sale('s3', tours[2], 'Laura Gómez', 1, 'confirmed', '2026-12-02T10:00:00Z'),
  sale('s4', tours[0], 'Diego Torres', 2, 'cancelled', '2026-11-29T10:00:00Z'),
  sale('s5', tours[1], 'María López', 2, 'confirmed', '2026-11-27T10:00:00Z'),
];

// ?pagadas=1 muestra dos comisiones ya pagadas al vendedor
export default async function PanelVendedorPreviewPage({ searchParams }: { searchParams: Promise<{ pagadas?: string }> }) {
  if (process.env.NODE_ENV === 'production') notFound();
  const { pagadas } = await searchParams;
  const shown = pagadas
    ? sales.map((s) => (s.id === 's3' || s.id === 's5' ? { ...s, commission_paid_at: '2026-12-10T15:00:00Z' } : s))
    : sales;
  return <SellerPanelView profile={profile} sales={shown} tours={tours} />;
}
