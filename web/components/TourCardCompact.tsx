import React from 'react';
import Link from 'next/link';
import { MapPin, Star } from 'lucide-react';
import tokens from '@/lib/tokens';
import { offerUnitDiscount } from '@/lib/pricing';
import { formatCOP, categoryLabel } from '@/lib/format';
import type { Tour } from '@/lib/types';
import Badge from './Badge';
import Badge360 from './Badge360';
import TourCoverIllustration from './TourCoverIllustration';

/** Tarjeta horizontal de "También te puede gustar" (diseño W2): portada de 200×168 a la izquierda. */
export default function TourCardCompact({ tour }: { tour: Tour }) {
  return (
    <Link
      href={`/tours/${tour.slug}`}
      className="tour-card-compact"
      style={{
        backgroundColor: '#FFFFFF',
        border: `1px solid ${tokens.colors.sand}`,
        borderRadius: '24px',
        padding: '16px 24px 16px 16px',
        display: 'flex',
        gap: '24px',
        minHeight: '200px',
        textDecoration: 'none',
        color: 'inherit',
      }}
    >
      <div
        style={{
          position: 'relative',
          width: '200px',
          height: '168px',
          flexShrink: 0,
          borderRadius: '16px',
          overflow: 'hidden',
        }}
      >
        <TourCoverIllustration category={tour.category} width="100%" height="100%" />
        <div style={{ position: 'absolute', top: '12px', left: '12px' }}>
          <Badge360 />
        </div>
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', flex: 1, minWidth: 0, paddingTop: '6px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '12px' }}>
          <Badge variant="category">{categoryLabel(tour.category).toUpperCase()}</Badge>
          <span
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '4px',
              minWidth: 0,
              fontFamily: tokens.typography.sans,
              fontSize: '13px',
              color: tokens.colors.muted,
            }}
          >
            <MapPin size={15} strokeWidth={2} style={{ flexShrink: 0 }} />
            <span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{tour.location}</span>
          </span>
        </div>

        <h3
          style={{
            margin: 0,
            fontFamily: tokens.typography.display,
            fontSize: '22px',
            fontWeight: 600,
            lineHeight: '28px',
            color: tokens.colors.ink,
          }}
        >
          {tour.title}
        </h3>

        <div
          style={{
            marginTop: 'auto',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: '12px',
            fontFamily: tokens.typography.sans,
          }}
        >
          <span style={{ display: 'flex', alignItems: 'center', gap: '4px', fontSize: '13px', fontWeight: 600, color: tokens.colors.ink }}>
            <Star size={14} fill={tokens.colors.accentGold} color={tokens.colors.accentGold} />
            {tour.rating ? tour.rating.toFixed(1) : '4.9'}
          </span>
          <span style={{ display: 'flex', alignItems: 'baseline', gap: '8px' }}>
            {tour.offer ? (
              <>
                <s style={{ fontSize: '12px', color: tokens.colors.muted }}>{formatCOP(tour.price_cop)}</s>
                <span style={{ fontSize: '20px', fontWeight: 700, color: tokens.colors.coralInk }}>
                  {formatCOP(tour.price_cop - offerUnitDiscount(tour.offer, tour.price_cop))}
                </span>
              </>
            ) : (
              <>
                <span style={{ fontSize: '12px', color: tokens.colors.muted }}>Desde</span>
                <span style={{ fontSize: '20px', fontWeight: 700, color: tokens.colors.coralInk }}>{formatCOP(tour.price_cop)}</span>
              </>
            )}
          </span>
        </div>
      </div>
    </Link>
  );
}
