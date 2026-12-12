import { notFound } from 'next/navigation';
import { TourCard } from '@/components/TourCard';
import AdminOffersTab from '@/components/admin/AdminOffersTab';
import BookingForm from '@/app/tours/[slug]/BookingForm';
import type { Tour } from '@/lib/types';
import type { PromoCode, TourOffer } from '@/lib/pricing';

// Vista previa de las ofertas (Fase E) con datos de ejemplo, solo en desarrollo:
// tarjetas con y sin oferta, formulario de reserva con oferta y descuento por grupo, y la pestaña del panel.

const offer: TourOffer = {
  id: 'o1', tour_id: 't1', title: 'Temporada baja', discount_type: 'percent', discount_value: 15,
  starts_on: '2026-12-01', ends_on: '2026-12-31', featured: true, active: true,
};

function tour(id: string, slug: string, title: string, category: Tour['category'], location: string, price: number, extra: Partial<Tour> = {}): Tour {
  return {
    id, slug, title, category, location,
    price_cop: price, rating: 4.8, cover_color: '#0E7C90', video_360_url: null,
    includes: ['Transporte ida y vuelta', 'Guía local', 'Almuerzo típico'], description: null, commission_pct: 10,
    active: true, created_at: '2026-11-01T00:00:00Z', ...extra,
  };
}

const tours: Tour[] = [
  tour('t1', 'islas-del-rosario', 'Islas del Rosario', 'isla', 'Cartagena, Bolívar', 450000, { offer, group_min_people: 6, group_discount_pct: 10 }),
  tour('t2', 'playa-blanca-baru', 'Playa Blanca, Barú', 'playa', 'Barú, Bolívar', 280000),
  tour('t3', 'sierra-nevada', 'Sierra Nevada', 'montana', 'Santa Marta, Magdalena', 620000),
];

const offers: TourOffer[] = [
  offer,
  { ...offer, id: 'o2', tour_id: 't3', title: 'Puente festivo', discount_type: 'amount', discount_value: 80000, starts_on: '2027-01-05', ends_on: '2027-01-12', featured: false },
  { ...offer, id: 'o3', tour_id: 't2', title: 'Black Friday', starts_on: '2026-11-24', ends_on: '2026-11-30' },
];

const codes: (PromoCode & { uses: number })[] = [
  { id: 'c1', code: 'VERANO10', discount_type: 'percent', discount_value: 10, tour_id: null, max_uses: 50, expires_on: '2027-01-31', active: true, uses: 12 },
  { id: 'c2', code: 'ROSARIO50', discount_type: 'amount', discount_value: 50000, tour_id: 't1', max_uses: 5, expires_on: null, active: true, uses: 5 },
];

export default async function OfertasPreviewPage({ searchParams }: { searchParams: Promise<{ vista?: string }> }) {
  if (process.env.NODE_ENV === 'production') notFound();
  const { vista } = await searchParams;

  if (vista === 'panel') {
    return (
      <main style={{ maxWidth: 1040, margin: '0 auto', padding: '32px 24px' }}>
        <AdminOffersTab tours={tours} preview={{ offers, codes }} />
      </main>
    );
  }

  if (vista === 'reserva') {
    return (
      <main style={{ maxWidth: 480, margin: '0 auto', padding: '32px 24px' }}>
        <BookingForm
          tourId="t1"
          pricePerPerson={450000}
          offer={offer}
          group={{ minPeople: 6, pct: 10 }}
          payOnline
        />
      </main>
    );
  }

  return (
    <main style={{ maxWidth: 1248, margin: '0 auto', padding: '32px 24px' }}>
      <div className="grid-3" style={{ gap: '24px' }}>
        {tours.map((t) => (
          <TourCard key={t.id} tour={t} />
        ))}
      </div>
    </main>
  );
}
