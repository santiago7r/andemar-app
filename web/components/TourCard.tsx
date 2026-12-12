'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { MapPin, Star, ArrowRight, Heart } from 'lucide-react';
import tokens from '@/lib/tokens';
import { formatCOP, categoryLabel } from '@/lib/format';
import { Tour } from '@/lib/types';
import Badge360 from './Badge360';
import Badge from './Badge';
import TourCoverIllustration from './TourCoverIllustration';
import OfferBadge from './OfferBadge';
import { offerUnitDiscount } from '@/lib/pricing';

interface TourCardProps {
  tour: Tour;
  style?: React.CSSProperties;
  /** Código de referido con el que llegó la persona (?ref=): se pasa al tour para que la reserva cuente para el vendedor */
  refCode?: string;
}

export function TourCard({ tour, style, refCode }: TourCardProps) {
  const tourHref = refCode ? `/tours/${tour.slug}?ref=${encodeURIComponent(refCode)}` : `/tours/${tour.slug}`;
  const [isFavorite, setIsFavorite] = useState(false);

  const offer = tour.offer ?? null;
  const unitPrice = offer ? tour.price_cop - offerUnitDiscount(offer, tour.price_cop) : tour.price_cop;
  const formattedPrice = formatCOP(unitPrice);

  const includesText =
    tour.includes && tour.includes.length > 0
      ? tour.includes.join(' · ')
      : 'Transporte ida y vuelta · Guía local';

  return (
    <div
      style={{
        backgroundColor: '#FFFFFF',
        borderRadius: '24px',
        border: `1px solid ${tokens.colors.sand}`,
        overflow: 'hidden',
        display: 'flex',
        flexDirection: 'column',
        position: 'relative',
        transition: 'transform 0.2s ease, box-shadow 0.2s ease',
        ...style,
      }}
    >
      {/* Portada */}
      <div style={{ position: 'relative', width: '100%', height: '208px', overflow: 'hidden' }}>
        <TourCoverIllustration category={tour.category} width="100%" height="100%" />

        {/* Insignia 360° */}
        <div style={{ position: 'absolute', top: '16px', left: '16px' }}>
          <Badge360 />
        </div>

        {offer && <OfferBadge offer={offer} style={{ position: 'absolute', left: '16px', bottom: '16px' }} />}

        {/* Botón Favorito */}
        <button
          type="button"
          onClick={(e) => {
            e.preventDefault();
            setIsFavorite(!isFavorite);
          }}
          aria-label="Guardar en favoritos"
          style={{
            position: 'absolute',
            top: '14px',
            right: '16px',
            width: '40px',
            height: '40px',
            borderRadius: '50%',
            backgroundColor: 'rgba(255, 255, 255, 0.94)',
            border: 'none',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            cursor: 'pointer',
          }}
        >
          <Heart
            size={20}
            strokeWidth={1.8}
            color={isFavorite ? tokens.colors.accent : tokens.colors.ink}
            fill={isFavorite ? tokens.colors.accent : 'none'}
          />
        </button>
      </div>

      {/* Contenido */}
      <div style={{ padding: '24px 24px 17px', display: 'flex', flexDirection: 'column', flex: 1 }}>
        {/* Fila categoría, ubicación y calificación */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '16px', height: '24px' }}>
          <Badge variant="category">{categoryLabel(tour.category).toUpperCase()}</Badge>

          <div style={{ display: 'flex', alignItems: 'center', gap: '4px', color: tokens.colors.muted, flex: 1, minWidth: 0 }}>
            <MapPin size={15} strokeWidth={1.8} style={{ flexShrink: 0 }} />
            <span
              style={{
                fontSize: '13px',
                fontFamily: tokens.typography.sans,
                overflow: 'hidden',
                textOverflow: 'ellipsis',
                whiteSpace: 'nowrap',
              }}
            >
              {tour.location}
            </span>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '4px', flexShrink: 0 }}>
            <Star size={15} fill={tokens.colors.accentGold} color={tokens.colors.accentGold} />
            <span style={{ fontSize: '13px', fontWeight: 600, color: tokens.colors.ink, fontFamily: tokens.typography.sans }}>
              {tour.rating ? tour.rating.toFixed(1) : '4.9'}
            </span>
          </div>
        </div>

        {/* Título */}
        <Link href={tourHref} style={{ textDecoration: 'none' }}>
          <h3
            style={{
              margin: '0 0 6px 0',
              fontFamily: tokens.typography.display,
              fontSize: '24px',
              fontWeight: 600,
              color: tokens.colors.ink,
              lineHeight: '30px',
            }}
          >
            {tour.title}
          </h3>
        </Link>

        {/* Incluye */}
        <p
          style={{
            margin: '0 0 16px 0',
            fontSize: '14px',
            color: tokens.colors.muted,
            lineHeight: '21px',
            fontFamily: tokens.typography.sans,
            flex: 1,
            display: '-webkit-box',
            WebkitLineClamp: 2,
            WebkitBoxOrient: 'vertical',
            overflow: 'hidden',
            alignSelf: 'stretch',
          }}
        >
          {includesText}
        </p>

        {/* Divisor */}
        <div style={{ height: '1px', backgroundColor: tokens.colors.surface200, margin: '0 0 17px 0' }} />

        {/* Footer: Precio y Botón */}
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <div>
            <span style={{ display: 'block', fontSize: '12px', color: tokens.colors.muted, fontFamily: tokens.typography.sans }}>
              {offer ? (
                <>
                  Antes <s>{formatCOP(tour.price_cop)}</s>
                </>
              ) : (
                'Desde'
              )}
            </span>
            <div style={{ display: 'flex', alignItems: 'baseline', gap: '6px' }}>
              <span
                style={{
                  fontSize: '24px',
                  fontWeight: 700,
                  color: tokens.colors.coralInk,
                  fontFamily: tokens.typography.sans,
                  lineHeight: '28px',
                }}
              >
                {formattedPrice}
              </span>
              <span style={{ fontSize: '12px', color: tokens.colors.muted, fontFamily: tokens.typography.sans }}>
                por persona
              </span>
            </div>
          </div>

          <Link
            href={tourHref}
            aria-label={`Ver tour ${tour.title}`}
            style={{
              width: '48px',
              height: '48px',
              borderRadius: '50%',
              backgroundColor: tokens.colors.brand,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: tokens.colors.surface100,
              textDecoration: 'none',
              transition: 'background-color 0.15s ease',
            }}
          >
            <ArrowRight size={22} strokeWidth={2.2} />
          </Link>
        </div>
      </div>
    </div>
  );
}

export default TourCard;
