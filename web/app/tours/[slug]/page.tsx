import React, { cache } from 'react';
import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ChevronRight, MapPin, Star, Check, Share, Heart } from 'lucide-react';
import tokens from '@/lib/tokens';
import { categoryLabel, formatCOP } from '@/lib/format';
import { supabase } from '@/lib/supabase';
import type { Tour } from '@/lib/types';
import Badge from '@/components/Badge';
import Badge360 from '@/components/Badge360';
import TourCoverIllustration from '@/components/TourCoverIllustration';
import Tour360Viewer from '@/components/Tour360Viewer';
import TourCardCompact from '@/components/TourCardCompact';
import BookingForm from './BookingForm';
import { attachOffers, loadLiveOffers } from '@/lib/offers-public';
import { isWompiConfigured } from '@/lib/wompi';
import Footer from '@/components/Footer';

export const revalidate = 0;

// Una sola consulta por visita: la comparten generateMetadata y la página
const getTour = cache(async (slug: string) => {
  const { data, error } = await supabase.from('tours').select('*').eq('slug', slug).maybeSingle();
  return { tour: (data as Tour | null) ?? null, error };
});

function shortText(text: string, max = 155) {
  const clean = text.replace(/\s+/g, ' ').trim();
  if (clean.length <= max) return clean;
  return clean.slice(0, clean.lastIndexOf(' ', max - 1)).replace(/[.,;:]$/, '') + '…';
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const { tour } = await getTour(slug);
  if (!tour) return { title: 'Tour no encontrado', robots: { index: false } };
  const title = `${tour.title} · ${tour.location}`;
  const description = shortText(
    tour.description ||
      `${categoryLabel(tour.category)} en ${tour.location}. Desde ${formatCOP(tour.price_cop)} por persona${tour.video_360_url ? '; míralo antes en video 360°' : ''}.`,
  );
  const url = `/tours/${tour.slug}`;
  return {
    title,
    description,
    alternates: { canonical: url },
    openGraph: { type: 'website', title, description, url },
    robots: tour.active ? undefined : { index: false },
  };
}

export default async function TourDetailPage({
  params,
  searchParams,
}: {
  params: Promise<{ slug: string }>;
  searchParams: Promise<{ ref?: string }>;
}) {
  const { slug } = await params;
  const { ref } = await searchParams;

  const { tour, error } = await getTour(slug);

  if (error || !tour) {
    notFound();
  }

  const offers = await loadLiveOffers(supabase);
  const [currentTour] = attachOffers([tour as Tour], offers);
  const payOnline = isWompiConfigured();

  // Cargar otros tours para la sección "También te puede gustar"
  const { data: otherToursData } = await supabase
    .from('tours')
    .select('*')
    .eq('active', true)
    .neq('id', currentTour.id)
    .limit(2);

  const relatedTours = attachOffers((otherToursData as Tour[] | null) ?? [], offers);

  return (
    <div style={{ backgroundColor: tokens.colors.surface100, minHeight: '100vh' }}>
      <div
        style={{
          maxWidth: '1248px',
          margin: '0 auto',
          padding: '24px 24px 0',
        }}
      >
        {/* Migas de pan */}
        <nav
          aria-label="Breadcrumb"
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '8px',
            fontFamily: tokens.typography.sans,
            fontSize: '14px',
            color: tokens.colors.muted,
            marginBottom: '22px',
          }}
        >
          <Link href="/" style={{ color: tokens.colors.muted, textDecoration: 'none' }}>
            Tours
          </Link>
          <ChevronRight size={15} color={tokens.colors.faint} />
          <Link
            href="/#tours"
            style={{
              color: tokens.colors.muted,
              textDecoration: 'none',
            }}
          >
            {categoryLabel(currentTour.category)}
          </Link>
          <ChevronRight size={15} color={tokens.colors.faint} />
          <span style={{ fontWeight: 600, color: tokens.colors.ink }}>
            {currentTour.title}
          </span>
        </nav>

        {/* Fila Principal: Contenido a la Izquierda y Tarjeta de Reserva a la Derecha */}
        <div className="detail-grid">
          {/* Columna Izquierda */}
          <div style={{ minWidth: 0 }}>
            {/* Portada con Ilustración y Botones Flotantes */}
            <div
              style={{
                position: 'relative',
                width: '100%',
                height: '440px',
                borderRadius: '28px',
                overflow: 'hidden',
                backgroundColor: tokens.colors.brandDark,
                marginBottom: '44px',
              }}
            >
              <TourCoverIllustration
                category={currentTour.category}
                width="100%"
                height="100%"
              />

              {/* Insignia 360° */}
              <div style={{ position: 'absolute', top: '24px', left: '24px' }}>
                <Badge360 />
              </div>

              {/* Acciones flotantes superior derecha */}
              <div
                style={{
                  position: 'absolute',
                  top: '24px',
                  right: '24px',
                  display: 'flex',
                  gap: '12px',
                }}
              >
                <button
                  type="button"
                  aria-label="Favorito"
                  style={{
                    width: '44px',
                    height: '44px',
                    borderRadius: '50%',
                    backgroundColor: tokens.colors.surface100,
                    border: 'none',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    cursor: 'pointer',
                  }}
                >
                  <Heart size={20} strokeWidth={2} color={tokens.colors.ink} />
                </button>
                <button
                  type="button"
                  aria-label="Compartir tour"
                  style={{
                    width: '44px',
                    height: '44px',
                    borderRadius: '50%',
                    backgroundColor: tokens.colors.surface100,
                    border: 'none',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    cursor: 'pointer',
                  }}
                >
                  <Share size={20} strokeWidth={2} color={tokens.colors.ink} />
                </button>
              </div>
            </div>

            {/* Título del Tour */}
            <h1
              style={{
                fontFamily: tokens.typography.display,
                fontSize: 'clamp(32px, 4vw, 46px)',
                fontWeight: 600,
                color: tokens.colors.brandDark,
                lineHeight: '54px',
                margin: '0 0 12px 0',
              }}
            >
              {currentTour.title}
            </h1>

            {/* Fila de Datos del Tour */}
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                flexWrap: 'wrap',
                gap: '11px',
                marginBottom: '24px',
              }}
            >
              <Badge variant="category">{categoryLabel(currentTour.category).toUpperCase()}</Badge>

              <div style={{ display: 'flex', alignItems: 'center', gap: '5px', color: tokens.colors.muted, marginLeft: '5px' }}>
                <MapPin size={17} strokeWidth={2} />
                <span style={{ fontFamily: tokens.typography.sans, fontSize: '14.5px' }}>
                  {currentTour.location}
                </span>
              </div>

              <div style={{ width: '1px', height: '16px', backgroundColor: tokens.colors.sand }} />

              <div style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                <Star size={16} fill={tokens.colors.accentGold} color={tokens.colors.accentGold} />
                <span
                  style={{
                    fontFamily: tokens.typography.sans,
                    fontSize: '14.5px',
                    fontWeight: 600,
                    color: tokens.colors.ink,
                  }}
                >
                  {currentTour.rating ? currentTour.rating.toFixed(1) : '4.9'}
                </span>
              </div>

              <div style={{ width: '1px', height: '16px', backgroundColor: tokens.colors.sand }} />

              <span
                style={{
                  fontFamily: tokens.typography.sans,
                  fontSize: '14.5px',
                  color: tokens.colors.muted,
                }}
              >
                {payOnline ? 'Pago seguro en línea' : 'Reserva ahora, paga después'}
              </span>
            </div>

            {/* Descripción */}
            <p
              style={{
                fontFamily: tokens.typography.sans,
                fontSize: '18px',
                fontWeight: 400,
                color: tokens.colors.ink,
                lineHeight: '29px',
                margin: '0 0 36px 0',
              }}
            >
              {currentTour.description ||
                'Tres días recorriendo playas vírgenes y senderos de selva dentro del Parque Tayrona, con noches de camping frente al mar.'}
            </p>

            {/* Sección Qué incluye */}
            <div>
              <h2
                style={{
                  fontFamily: tokens.typography.display,
                  fontSize: '26px',
                  fontWeight: 600,
                  color: tokens.colors.brandDark,
                  lineHeight: '32px',
                  margin: '0 0 20px 0',
                }}
              >
                Qué incluye
              </h2>

              <div
                className="grid-3"
                style={{ gap: '17px' }}
              >
                {(currentTour.includes && currentTour.includes.length > 0
                  ? currentTour.includes
                  : ['Transporte ida y vuelta', 'Alojamiento 2 noches', 'Guía local']
                ).map((item, index) => (
                  <div
                    key={index}
                    style={{
                      backgroundColor: '#FFFFFF',
                      border: `1px solid ${tokens.colors.sand}`,
                      borderRadius: '18px',
                      padding: '16px 18px 24px 14px',
                      display: 'flex',
                      flexDirection: 'column',
                      gap: '8px',
                    }}
                  >
                    <div
                      style={{
                        width: '28px',
                        height: '28px',
                        borderRadius: '50%',
                        backgroundColor: tokens.colors.brandTint,
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        color: tokens.colors.brand,
                      }}
                    >
                      <Check size={14} strokeWidth={2.5} />
                    </div>
                    <span
                      style={{
                        fontFamily: tokens.typography.sans,
                        fontSize: '15px',
                        fontWeight: 600,
                        lineHeight: '20px',
                        color: tokens.colors.ink,
                        paddingLeft: '4px',
                      }}
                    >
                      {item}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            {/* Sección Visor 360° */}
            <Tour360Viewer
              videoUrl={currentTour.video_360_url}
              tourTitle={currentTour.title}
              youtubeUrl={currentTour.youtube_url}
            />
          </div>

          {/* Columna Derecha: Tarjeta de Reserva */}
          <div
            style={{
              position: 'sticky',
              top: '96px',
              width: '100%',
            }}
          >
            <BookingForm
              tourId={currentTour.id}
              pricePerPerson={currentTour.price_cop}
              offer={currentTour.offer ?? null}
              group={
                currentTour.group_min_people && currentTour.group_discount_pct
                  ? { minPeople: Number(currentTour.group_min_people), pct: Number(currentTour.group_discount_pct) }
                  : null
              }
              initialReferralCode={ref ?? null}
              payOnline={payOnline}
            />
          </div>
        </div>

        {/* Sección Más para explorar */}
        {relatedTours.length > 0 && (
          <section style={{ marginTop: '72px' }}>
            <span
              style={{
                fontFamily: tokens.typography.sans,
                fontSize: '12px',
                fontWeight: 700,
                letterSpacing: '1.6px',
                color: tokens.colors.coralInk,
                textTransform: 'uppercase',
                display: 'block',
                marginBottom: '8px',
              }}
            >
              MÁS PARA EXPLORAR
            </span>

            <h2
              style={{
                fontFamily: tokens.typography.display,
                fontSize: '34px',
                fontWeight: 600,
                color: tokens.colors.brandDark,
                lineHeight: '40px',
                margin: '0 0 30px 0',
              }}
            >
              También te puede gustar
            </h2>

            <div className="grid-2" style={{ gap: '24px' }}>
              {relatedTours.map((relTour) => (
                <TourCardCompact key={relTour.id} tour={relTour} />
              ))}
            </div>
          </section>
        )}
      </div>

      <Footer />
    </div>
  );
}
