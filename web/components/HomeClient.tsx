'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { Compass, MessageCircle, Ticket, RectangleGoggles, ShieldCheck, Check, Copy, CheckCheck, Link2 } from 'lucide-react';
import tokens from '@/lib/tokens';
import type { Tour } from '@/lib/types';
import TourCard from './TourCard';
import { offerUnitDiscount } from '@/lib/pricing';
import Chip from './Chip';
import HomeHeroLandscape from './HomeHeroLandscape';
import Footer from './Footer';

interface HomeClientProps {
  initialTours: Tour[];
  refCode?: string;
}

export default function HomeClient({ initialTours, refCode }: HomeClientProps) {
  const [selectedCategory, setSelectedCategory] = useState<'todos' | 'playa' | 'isla' | 'montana'>('todos');
  const [copied, setCopied] = useState(false);

  const filteredTours = initialTours.filter((tour) => {
    if (selectedCategory === 'todos') return true;
    return tour.category === selectedCategory;
  });

  const firstTour = initialTours[0];
  // Tours con una oferta vigente marcada para el Inicio
  const offerTours = initialTours.filter((t) => t.offer?.featured);

  const handleCopyDemoCode = () => {
    navigator.clipboard.writeText('K7M2X9QA');
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div style={{ backgroundColor: tokens.colors.surface100, minHeight: '100vh' }}>
      {/* 1. SECCIÓN HERO */}
      <section
        className="home-hero"
        style={{
          maxWidth: '1248px',
          margin: '0 auto',
          padding: '48px 24px 80px',
        }}
      >
        {/* Columna Izquierda Texto y Acciones */}
        <div>
          <span
            style={{
              fontFamily: tokens.typography.sans,
              fontSize: '12px',
              fontWeight: 700,
              letterSpacing: '1.6px',
              color: tokens.colors.coralInk,
              textTransform: 'uppercase',
              display: 'block',
              marginBottom: '16px',
            }}
          >
            AGENCIA DE TURISMO · COLOMBIA
          </span>

          <h1
            style={{
              fontFamily: tokens.typography.display,
              fontSize: 'clamp(36px, 5vw, 56px)',
              fontWeight: 600,
              color: tokens.colors.brandDark,
              lineHeight: '58px',
              margin: '0 0 16px 0',
            }}
          >
            El Caribe y los Andes,
            <br />
            en un mismo viaje.
          </h1>

          <p
            style={{
              fontFamily: tokens.typography.sans,
              fontSize: '20px',
              fontWeight: 400,
              color: tokens.colors.muted,
              lineHeight: '32px',
              margin: '0 0 32px 0',
              maxWidth: '500px',
            }}
          >
            Reserva tours de playa, isla y montaña con video en 360° para conocer cada destino antes de viajar.
          </p>

          {/* Botones de acción */}
          <div
            style={{
              display: 'flex',
              flexWrap: 'wrap',
              gap: '16px',
              marginBottom: '24px',
            }}
          >
            <a
              href="#tours"
              style={{
                backgroundColor: tokens.colors.brand,
                color: tokens.colors.surface100,
                fontFamily: tokens.typography.sans,
                fontSize: '16px',
                fontWeight: 600,
                height: '56px',
                width: '200px',
                borderRadius: '28px',
                textDecoration: 'none',
                display: 'inline-flex',
                alignItems: 'center',
                justifyContent: 'center',
                transition: 'opacity 0.15s ease',
              }}
            >
              Explorar tours
            </a>

            <Link
              href={
                firstTour
                  ? `/tours/${firstTour.slug}${refCode ? `?ref=${encodeURIComponent(refCode)}` : ''}`
                  : '#tours'
              }
              style={{
                backgroundColor: 'transparent',
                color: tokens.colors.brandDark,
                border: `1.5px solid ${tokens.colors.brandDark}`,
                fontFamily: tokens.typography.sans,
                fontSize: '16px',
                fontWeight: 600,
                height: '56px',
                padding: '0 28px',
                borderRadius: '28px',
                textDecoration: 'none',
                display: 'inline-flex',
                alignItems: 'center',
                gap: '8px',
                transition: 'background-color 0.15s ease',
              }}
            >
              <RectangleGoggles size={20} color={tokens.colors.brandDark} />
              Ver un tour en 360°
            </Link>
          </div>

          {/* Datos de confianza */}
          <div
            className="home-trust"
            style={{
              display: 'flex',
              columnGap: '32px',
              rowGap: '12px',
              fontFamily: tokens.typography.sans,
              fontSize: '14px',
              fontWeight: 500,
              lineHeight: '20px',
              color: tokens.colors.ink,
              whiteSpace: 'nowrap',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <RectangleGoggles size={18} color={tokens.colors.brand} />
              <span>Video 360° de cada tour</span>
            </div>

            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <ShieldCheck size={18} color={tokens.colors.brand} />
              <span>Reserva sin pago anticipado</span>
            </div>

            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <MessageCircle size={18} color={tokens.colors.brand} />
              <span>Atención por WhatsApp</span>
            </div>
          </div>
        </div>

        {/* Columna Derecha Ilustración Hero con Tarjeta Flotante */}
        <div style={{ display: 'flex', justifyContent: 'center' }}>
          <HomeHeroLandscape
            featuredTourTitle={firstTour ? firstTour.title : 'Parque Tayrona · 3 días'}
            featuredTourPrice={
              firstTour
                ? firstTour.price_cop - (firstTour.offer ? offerUnitDiscount(firstTour.offer, firstTour.price_cop) : 0)
                : 450000
            }
            featuredTourSlug={firstTour ? firstTour.slug : 'parque-tayrona'}
            refCode={refCode}
          />
        </div>
      </section>

      {/* SECCIÓN OFERTAS (solo si hay ofertas vigentes para el Inicio) */}
      {offerTours.length > 0 && (
        <section id="ofertas" style={{ maxWidth: '1248px', margin: '0 auto', padding: '0 24px 80px' }}>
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
            OFERTAS
          </span>
          <h2
            style={{
              fontFamily: tokens.typography.display,
              fontSize: 'clamp(28px, 4vw, 40px)',
              fontWeight: 600,
              color: tokens.colors.brandDark,
              lineHeight: '46px',
              margin: '0 0 24px 0',
            }}
          >
            Precios especiales por tiempo limitado
          </h2>
          <div className="grid-3" style={{ gap: '24px' }}>
            {offerTours.map((tour) => (
              <TourCard key={tour.id} tour={tour} refCode={refCode} />
            ))}
          </div>
        </section>
      )}

      {/* 2. SECCIÓN TOURS DISPONIBLES */}
      <section
        id="tours"
        style={{
          maxWidth: '1248px',
          margin: '0 auto',
          padding: '0 24px 80px',
        }}
      >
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
          TOURS DISPONIBLES
        </span>

        <h2
          style={{
            fontFamily: tokens.typography.display,
            fontSize: 'clamp(28px, 4vw, 40px)',
            fontWeight: 600,
            color: tokens.colors.brandDark,
            lineHeight: '46px',
            margin: '0 0 24px 0',
          }}
        >
          Elige tu próximo destino
        </h2>

        {/* Chips de filtro */}
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '10px',
            flexWrap: 'wrap',
            marginBottom: '24px',
          }}
        >
          <Chip
            active={selectedCategory === 'todos'}
            onClick={() => setSelectedCategory('todos')}
          >
            Todos
          </Chip>
          <Chip
            active={selectedCategory === 'playa'}
            onClick={() => setSelectedCategory('playa')}
          >
            Playa
          </Chip>
          <Chip
            active={selectedCategory === 'isla'}
            onClick={() => setSelectedCategory('isla')}
          >
            Isla
          </Chip>
          <Chip
            active={selectedCategory === 'montana'}
            onClick={() => setSelectedCategory('montana')}
          >
            Montaña
          </Chip>
        </div>

        {/* Cuadrícula de tours */}
        {filteredTours.length > 0 ? (
          <div className="grid-3" style={{ gap: '24px' }}>
            {filteredTours.map((tour) => (
              <TourCard key={tour.id} tour={tour} refCode={refCode} />
            ))}
          </div>
        ) : (
          <div
            style={{
              backgroundColor: '#FFFFFF',
              borderRadius: '24px',
              border: `1px solid ${tokens.colors.sand}`,
              padding: '60px 24px',
              textAlign: 'center',
            }}
          >
            <p
              style={{
                fontFamily: tokens.typography.sans,
                fontSize: '16px',
                color: tokens.colors.muted,
                margin: 0,
              }}
            >
              No hay tours disponibles en esta categoría por el momento.
            </p>
          </div>
        )}
      </section>

      {/* 3. SECCIÓN CÓMO FUNCIONA */}
      <section
        id="como-funciona"
        style={{
          width: '100%',
          backgroundColor: tokens.colors.surface200,
          padding: '56px 24px 96px',
        }}
      >
        <div
          style={{
            maxWidth: '1200px',
            margin: '0 auto',
            textAlign: 'center',
          }}
        >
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
            CÓMO FUNCIONA
          </span>

          <h2
            style={{
              fontFamily: tokens.typography.display,
              fontSize: 'clamp(28px, 4vw, 40px)',
              fontWeight: 600,
              color: tokens.colors.brandDark,
              lineHeight: '46px',
              margin: '0 0 40px 0',
            }}
          >
            Reservar es así de simple
          </h2>

          {/* 3 Pasos */}
          <div className="grid-3" style={{ columnGap: '0', rowGap: '40px', textAlign: 'left' }}>
            {/* Paso 1 */}
            <div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '16px', marginBottom: '24px' }}>
                <div
                  style={{
                    width: '64px',
                    height: '64px',
                    flexShrink: 0,
                    borderRadius: '50%',
                    backgroundColor: '#FFFFFF',
                    border: `1px solid ${tokens.colors.sand}`,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                  }}
                >
                  <Compass size={28} strokeWidth={2} color={tokens.colors.brand} />
                </div>
                <div>
                  <span
                    style={{
                      fontFamily: tokens.typography.sans,
                      fontSize: '13px',
                      fontWeight: 700,
                      letterSpacing: '1.4px',
                      color: tokens.colors.coralInk,
                    }}
                  >
                    01
                  </span>
                  <h3
                    style={{
                      fontFamily: tokens.typography.sans,
                      fontSize: '20px',
                      fontWeight: 600,
                      color: tokens.colors.ink,
                      lineHeight: '26px',
                      margin: '0',
                    }}
                  >
                    Explora y mira en 360°
                  </h3>
                </div>
              </div>
              <p
                style={{
                  fontFamily: tokens.typography.sans,
                  fontSize: '15px',
                  color: tokens.colors.muted,
                  lineHeight: '23px',
                  margin: 0,
                  maxWidth: '340px',
                }}
              >
                Elige un tour y recórrelo en video 360° desde tu celular, tu computador o con gafas VR.
              </p>
            </div>

            {/* Paso 2 */}
            <div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '16px', marginBottom: '24px' }}>
                <div
                  style={{
                    width: '64px',
                    height: '64px',
                    flexShrink: 0,
                    borderRadius: '50%',
                    backgroundColor: '#FFFFFF',
                    border: `1px solid ${tokens.colors.sand}`,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                  }}
                >
                  <MessageCircle size={28} strokeWidth={2} color={tokens.colors.brand} />
                </div>
                <div>
                  <span
                    style={{
                      fontFamily: tokens.typography.sans,
                      fontSize: '13px',
                      fontWeight: 700,
                      letterSpacing: '1.4px',
                      color: tokens.colors.coralInk,
                    }}
                  >
                    02
                  </span>
                  <h3
                    style={{
                      fontFamily: tokens.typography.sans,
                      fontSize: '20px',
                      fontWeight: 600,
                      color: tokens.colors.ink,
                      lineHeight: '26px',
                      margin: '0',
                    }}
                  >
                    Envía tu solicitud
                  </h3>
                </div>
              </div>
              <p
                style={{
                  fontFamily: tokens.typography.sans,
                  fontSize: '15px',
                  color: tokens.colors.muted,
                  lineHeight: '23px',
                  margin: 0,
                  maxWidth: '340px',
                }}
              >
                Déjanos tu nombre, WhatsApp y cuántas personas viajan. No pagas nada todavía.
              </p>
            </div>

            {/* Paso 3 */}
            <div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '16px', marginBottom: '24px' }}>
                <div
                  style={{
                    width: '64px',
                    height: '64px',
                    flexShrink: 0,
                    borderRadius: '50%',
                    backgroundColor: '#FFFFFF',
                    border: `1px solid ${tokens.colors.sand}`,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                  }}
                >
                  <Ticket size={28} strokeWidth={2} color={tokens.colors.brand} />
                </div>
                <div>
                  <span
                    style={{
                      fontFamily: tokens.typography.sans,
                      fontSize: '13px',
                      fontWeight: 700,
                      letterSpacing: '1.4px',
                      color: tokens.colors.coralInk,
                    }}
                  >
                    03
                  </span>
                  <h3
                    style={{
                      fontFamily: tokens.typography.sans,
                      fontSize: '20px',
                      fontWeight: 600,
                      color: tokens.colors.ink,
                      lineHeight: '26px',
                      margin: '0',
                    }}
                  >
                    Confirmamos contigo
                  </h3>
                </div>
              </div>
              <p
                style={{
                  fontFamily: tokens.typography.sans,
                  fontSize: '15px',
                  color: tokens.colors.muted,
                  lineHeight: '23px',
                  margin: 0,
                  maxWidth: '340px',
                }}
              >
                Te escribimos por WhatsApp para acordar fecha y pago. Y a empacar maleta.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* 4. SECCIÓN PROGRAMA DE VENDEDORES */}
      <section
        id="vendedores"
        style={{
          maxWidth: '1248px',
          margin: '0 auto',
          padding: '80px 24px 0',
        }}
      >
        <div
          className="home-seller-band"
          style={{
            backgroundColor: tokens.colors.brandDark,
            borderRadius: '32px',
            padding: '64px 60px 28px 56px',
            position: 'relative',
            overflow: 'hidden',
            display: 'grid',
            gridTemplateColumns: 'minmax(0, 1fr) 400px',
            gap: '48px',
            alignItems: 'start',
          }}
        >
          {/* Sol decorativo de fondo */}
          <div
            style={{
              position: 'absolute',
              right: '-60px',
              top: '50%',
              transform: 'translateY(-50%)',
              width: '340px',
              height: '340px',
              borderRadius: '50%',
              backgroundColor: tokens.colors.accentGold,
              opacity: 0.1,
              pointerEvents: 'none',
            }}
          />

          {/* Lado izquierdo texto y CTA */}
          <div style={{ position: 'relative', zIndex: 1 }}>
            <span
              style={{
                fontFamily: tokens.typography.sans,
                fontSize: '12px',
                fontWeight: 700,
                letterSpacing: '1.6px',
                color: tokens.colors.goldLight,
                textTransform: 'uppercase',
                display: 'block',
                marginBottom: '12px',
              }}
            >
              PROGRAMA DE VENDEDORES
            </span>

            <h2
              style={{
                fontFamily: tokens.typography.display,
                fontSize: 'clamp(28px, 4vw, 40px)',
                fontWeight: 600,
                color: tokens.colors.surface100,
                lineHeight: '46px',
                margin: '0 0 8px 0',
                maxWidth: '560px',
              }}
            >
              Recomienda tours y gana comisión
            </h2>

            <p
              style={{
                fontFamily: tokens.typography.sans,
                fontSize: '17px',
                color: tokens.colors.mist,
                lineHeight: '26px',
                margin: '0 0 12px 0',
                maxWidth: '560px',
              }}
            >
              Comparte tu código o tu enlace y recibe hasta 15 % de cada reserva confirmada.
            </p>

            {/* Lista de beneficios */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', marginBottom: '28px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '10px', lineHeight: '22px' }}>
                <div
                  style={{
                    width: '22px',
                    height: '22px',
                    flexShrink: 0,
                    borderRadius: '50%',
                    backgroundColor: tokens.colors.accentGold,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    color: tokens.colors.ink,
                  }}
                >
                  <Check size={14} strokeWidth={2.8} />
                </div>
                <span
                  style={{
                    fontFamily: tokens.typography.sans,
                    fontSize: '15px',
                    fontWeight: 500,
                    color: tokens.colors.surface100,
                  }}
                >
                  Código único de 8 caracteres
                </span>
              </div>

              <div style={{ display: 'flex', alignItems: 'center', gap: '10px', lineHeight: '22px' }}>
                <div
                  style={{
                    width: '22px',
                    height: '22px',
                    flexShrink: 0,
                    borderRadius: '50%',
                    backgroundColor: tokens.colors.accentGold,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    color: tokens.colors.ink,
                  }}
                >
                  <Check size={14} strokeWidth={2.8} />
                </div>
                <span
                  style={{
                    fontFamily: tokens.typography.sans,
                    fontSize: '15px',
                    fontWeight: 500,
                    color: tokens.colors.surface100,
                  }}
                >
                  Panel con reservas y comisiones
                </span>
              </div>

              <div style={{ display: 'flex', alignItems: 'center', gap: '10px', lineHeight: '22px' }}>
                <div
                  style={{
                    width: '22px',
                    height: '22px',
                    flexShrink: 0,
                    borderRadius: '50%',
                    backgroundColor: tokens.colors.accentGold,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    color: tokens.colors.ink,
                  }}
                >
                  <Check size={14} strokeWidth={2.8} />
                </div>
                <span
                  style={{
                    fontFamily: tokens.typography.sans,
                    fontSize: '15px',
                    fontWeight: 500,
                    color: tokens.colors.surface100,
                  }}
                >
                  Hasta 15 % por reserva confirmada
                </span>
              </div>
            </div>

            {/* Botón Quiero ser vendedor */}
            <Link
              href="/registro/vendedor"
              style={{
                backgroundColor: tokens.colors.accent,
                color: tokens.colors.ink,
                fontFamily: tokens.typography.sans,
                fontSize: '16px',
                fontWeight: 600,
                height: '56px',
                width: '236px',
                borderRadius: '28px',
                textDecoration: 'none',
                display: 'inline-flex',
                alignItems: 'center',
                justifyContent: 'center',
                transition: 'opacity 0.15s ease',
              }}
            >
              Quiero ser vendedor
            </Link>
          </div>

          {/* Lado derecho Vista previa del panel */}
          <div
            style={{
              backgroundColor: '#FFFFFF',
              borderRadius: '24px',
              padding: '28px',
              position: 'relative',
              zIndex: 1,
              alignSelf: 'center',
              marginTop: '-36px',
            }}
          >
            <span
              style={{
                fontFamily: tokens.typography.sans,
                fontSize: '11px',
                fontWeight: 700,
                letterSpacing: '1.2px',
                color: tokens.colors.muted,
                display: 'block',
                textTransform: 'uppercase',
                marginBottom: '8px',
              }}
            >
              COMISIÓN CONFIRMADA
            </span>

            <div
              style={{
                fontFamily: tokens.typography.display,
                fontSize: '46px',
                fontWeight: 600,
                color: tokens.colors.brandDark,
                lineHeight: '52px',
                marginBottom: '8px',
              }}
            >
              $288.900
            </div>

            <div
              style={{
                display: 'inline-block',
                backgroundColor: tokens.colors.goldTint,
                color: '#5C3F06',
                fontFamily: tokens.typography.sans,
                fontSize: '12px',
                fontWeight: 600,
                padding: '0 10px',
                lineHeight: '26px',
                borderRadius: '8px',
                marginBottom: '25px',
              }}
            >
              + $28.500 por confirmar
            </div>

            <div
              style={{
                height: '1px',
                backgroundColor: tokens.colors.surface200,
                marginBottom: '24px',
              }}
            />

            <span
              style={{
                fontFamily: tokens.typography.sans,
                fontSize: '11px',
                fontWeight: 700,
                letterSpacing: '1.2px',
                color: tokens.colors.muted,
                display: 'block',
                textTransform: 'uppercase',
                marginBottom: '8px',
              }}
            >
              TU CÓDIGO DE VENDEDOR
            </span>

            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                marginBottom: '16px',
              }}
            >
              <span
                style={{
                  fontFamily: tokens.typography.sans,
                  fontSize: '30px',
                  fontWeight: 700,
                  letterSpacing: '3.5px',
                  color: tokens.colors.brandDark,
                }}
              >
                K7M2X9QA
              </span>

              <button
                type="button"
                onClick={handleCopyDemoCode}
                style={{
                  backgroundColor: tokens.colors.surface200,
                  border: 'none',
                  borderRadius: '22px',
                  height: '44px',
                  width: '104px',
                  justifyContent: 'center',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '6px',
                  cursor: 'pointer',
                  fontFamily: tokens.typography.sans,
                  fontSize: '14px',
                  fontWeight: 600,
                  color: tokens.colors.ink,
                }}
              >
                {copied ? <CheckCheck size={16} color={tokens.colors.brand} /> : <Copy size={16} />}
                <span>{copied ? 'Copiado' : 'Copiar'}</span>
              </button>
            </div>

            <div
              style={{
                fontFamily: tokens.typography.sans,
                fontSize: '13.5px',
                fontWeight: 500,
                color: tokens.colors.ink,
                display: 'flex',
                alignItems: 'center',
                gap: '8px',
              }}
            >
              <Link2 size={16} strokeWidth={2} color={tokens.colors.brand} />
              <span>andemar.co/?ref=K7M2X9QA</span>
            </div>
          </div>
        </div>
      </section>

      {/* 5. PIE DE PÁGINA */}
      <Footer />
    </div>
  );
}
