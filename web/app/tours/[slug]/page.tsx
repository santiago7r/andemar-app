import React from 'react';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ChevronRight, MapPin, Star, Check, Share2, Heart } from 'lucide-react';
import tokens from '@/lib/tokens';
import { categoryLabel } from '@/lib/format';
import { supabase } from '@/lib/supabase';
import type { Tour } from '@/lib/types';
import Badge from '@/components/Badge';
import Badge360 from '@/components/Badge360';
import TourCoverIllustration from '@/components/TourCoverIllustration';
import Tour360Viewer from '@/components/Tour360Viewer';
import TourCard from '@/components/TourCard';
import BookingForm from './BookingForm';
import Footer from '@/components/Footer';

export const revalidate = 0;

export default async function TourDetailPage({
  params,
  searchParams,
}: {
  params: Promise<{ slug: string }>;
  searchParams: Promise<{ ref?: string }>;
}) {
  const { slug } = await params;
  const { ref } = await searchParams;

  const { data: tour, error } = await supabase
    .from('tours')
    .select('*')
    .eq('slug', slug)
    .maybeSingle();

  if (error || !tour) {
    notFound();
  }

  const currentTour = tour as Tour;

  // Cargar otros tours para la sección "También te puede gustar"
  const { data: otherToursData } = await supabase
    .from('tours')
    .select('*')
    .eq('active', true)
    .neq('id', currentTour.id)
    .limit(2);

  const relatedTours = (otherToursData as Tour[] | null) ?? [];

  return (
    <div style={{ backgroundColor: tokens.colors.surface100, minHeight: '100vh' }}>
      <div
        style={{
          maxWidth: '1240px',
          margin: '0 auto',
          padding: '24px 24px 80px',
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
            marginBottom: '28px',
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
              textTransform: 'capitalize',
            }}
          >
            {currentTour.category}
          </Link>
          <ChevronRight size={15} color={tokens.colors.faint} />
          <span style={{ fontWeight: 600, color: tokens.colors.ink }}>
            {currentTour.title}
          </span>
        </nav>

        {/* Fila Principal: Contenido a la Izquierda y Tarjeta de Reserva a la Derecha */}
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(360px, 1fr))',
            gap: '48px',
            alignItems: 'start',
          }}
        >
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
                marginBottom: '32px',
                boxShadow: '0 8px 30px rgba(30, 42, 36, 0.08)',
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
                  aria-label="Compartir tour"
                  style={{
                    width: '44px',
                    height: '44px',
                    borderRadius: '50%',
                    backgroundColor: 'rgba(255, 255, 255, 0.94)',
                    border: 'none',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    cursor: 'pointer',
                    boxShadow: '0 2px 8px rgba(0,0,0,0.1)',
                  }}
                >
                  <Share2 size={19} color={tokens.colors.ink} />
                </button>
                <button
                  type="button"
                  aria-label="Favorito"
                  style={{
                    width: '44px',
                    height: '44px',
                    borderRadius: '50%',
                    backgroundColor: 'rgba(255, 255, 255, 0.94)',
                    border: 'none',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    cursor: 'pointer',
                    boxShadow: '0 2px 8px rgba(0,0,0,0.1)',
                  }}
                >
                  <Heart size={19} color={tokens.colors.ink} />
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
                lineHeight: 1.15,
                margin: '0 0 16px 0',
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
                gap: '16px',
                marginBottom: '24px',
              }}
            >
              <Badge variant="category">{categoryLabel(currentTour.category).toUpperCase()}</Badge>

              <div style={{ display: 'flex', alignItems: 'center', gap: '6px', color: tokens.colors.muted }}>
                <MapPin size={16} />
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
                Reserva ahora, paga después
              </span>
            </div>

            {/* Descripción */}
            <p
              style={{
                fontFamily: tokens.typography.sans,
                fontSize: '18px',
                fontWeight: 400,
                color: tokens.colors.ink,
                lineHeight: 1.6,
                margin: '0 0 40px 0',
              }}
            >
              {currentTour.description ||
                'Tres días recorriendo playas vírgenes y senderos de selva dentro del Parque Tayrona, con noches de camping frente al mar.'}
            </p>

            {/* Sección Qué incluye */}
            <div style={{ marginBottom: '40px' }}>
              <h2
                style={{
                  fontFamily: tokens.typography.display,
                  fontSize: '26px',
                  fontWeight: 600,
                  color: tokens.colors.brandDark,
                  margin: '0 0 20px 0',
                }}
              >
                Qué incluye
              </h2>

              <div
                style={{
                  display: 'grid',
                  gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
                  gap: '16px',
                }}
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
                      padding: '20px',
                      display: 'flex',
                      flexDirection: 'column',
                      gap: '12px',
                    }}
                  >
                    <div
                      style={{
                        width: '32px',
                        height: '32px',
                        borderRadius: '50%',
                        backgroundColor: tokens.colors.brandTint,
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        color: tokens.colors.brand,
                      }}
                    >
                      <Check size={18} strokeWidth={2.8} />
                    </div>
                    <span
                      style={{
                        fontFamily: tokens.typography.sans,
                        fontSize: '15px',
                        fontWeight: 600,
                        color: tokens.colors.ink,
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
            />
          </div>

          {/* Columna Derecha: Tarjeta de Reserva */}
          <div
            style={{
              position: 'sticky',
              top: '96px',
              maxWidth: '440px',
              width: '100%',
              margin: '0 auto',
            }}
          >
            <BookingForm
              tourId={currentTour.id}
              pricePerPerson={currentTour.price_cop}
              initialReferralCode={ref ?? null}
            />
          </div>
        </div>

        {/* Sección Más para explorar */}
        {relatedTours.length > 0 && (
          <section style={{ marginTop: '96px' }}>
            <span
              style={{
                fontFamily: tokens.typography.sans,
                fontSize: '12px',
                fontWeight: 700,
                letterSpacing: '1.6px',
                color: tokens.colors.coralInk,
                textTransform: 'uppercase',
                display: 'block',
                marginBottom: '12px',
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
                margin: '0 0 32px 0',
              }}
            >
              También te puede gustar
            </h2>

            <div
              style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))',
                gap: '28px',
              }}
            >
              {relatedTours.map((relTour) => (
                <TourCard key={relTour.id} tour={relTour} />
              ))}
            </div>
          </section>
        )}
      </div>

      <Footer />
    </div>
  );
}
