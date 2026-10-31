'use client';

import React from 'react';
import tokens from '@/lib/tokens';
import Badge360 from './Badge360';
import { Check, Star } from 'lucide-react';
import Link from 'next/link';

interface HomeHeroLandscapeProps {
  featuredTourPrice?: number;
  featuredTourTitle?: string;
  featuredTourSlug?: string;
}

export default function HomeHeroLandscape({
  featuredTourPrice = 450000,
  featuredTourTitle = 'Parque Tayrona · 3 días',
  featuredTourSlug = 'parque-tayrona',
}: HomeHeroLandscapeProps) {
  const formattedPrice = new Intl.NumberFormat('es-CO', {
    style: 'currency',
    currency: 'COP',
    maximumFractionDigits: 0,
  }).format(featuredTourPrice);

  return (
    <div
      style={{
        position: 'relative',
        width: '100%',
        maxWidth: '544px',
        height: '540px',
        borderRadius: '28px',
        overflow: 'hidden',
        backgroundColor: tokens.colors.brandDark,
        boxShadow: '0 20px 40px rgba(27, 77, 62, 0.15)',
      }}
    >
      {/* SVG Paisaje Hero */}
      <svg
        viewBox="776 124 544 540"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        style={{
          width: '100%',
          height: '100%',
          display: 'block',
        }}
        preserveAspectRatio="xMidYMid slice"
      >
        <rect x="776" y="124" width="544" height="540" fill="#1B4D3E" />
        <g id="Paisaje">
          <circle cx="1156.8" cy="316.2" r="68" fill="#D9A441" opacity="0.16" />
          <circle cx="1156.8" cy="316.2" r="40" fill="#D9A441" />
          <path
            d="M 776 541.8 C 819.52 457.2 863.04 382 922.88 410.2 C 977.28 438.4 999.04 335 1064.32 316.2 C 1129.6 297.4 1162.24 382 1216.64 400.8 C 1260.16 414.9 1292.8 382 1320 372.6 L 1320 560.6 L 776 560.6 Z"
            fill="#2F6F5B"
          />
          <path
            d="M 776 570 C 841.28 485.4 906.56 457.2 966.4 490.1 C 1031.68 523 1086.08 429 1151.36 447.8 C 1216.64 466.6 1271.04 504.2 1320 476 L 1320 570 L 776 570 Z"
            fill="#25604D"
          />
          <rect x="776" y="532.4" width="544" height="132.6" fill="#0E7C90" />
          <path
            d="M 776 466.6 C 814.08 452.5 863.04 476 912 508.9 C 933.76 523 950.08 532.4 960.96 537.1 L 776 537.1 Z"
            fill="#143F36"
          />
          <rect x="1113.28" y="551.2" width="87.04" height="3" rx="1.5" fill="#D9A441" opacity="0.55" />
          <rect x="1137.76" y="577.05" width="59.84" height="3" rx="1.5" fill="#D9A441" opacity="0.47" />
          <rect x="1096.96" y="602.9" width="108.8" height="3" rx="1.5" fill="#D9A441" opacity="0.39" />
          <rect x="1145.92" y="628.75" width="38.08" height="3" rx="1.5" fill="#D9A441" opacity="0.31" />
          <path
            d="M1048,570 q10.88,-8.46 21.76,0 t21.76,0"
            fill="none"
            stroke="#FBF8F3"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            opacity="0.4"
          />
          <path
            d="M939.2,617 q13.6,-8.46 27.2,0 t27.2,0"
            fill="none"
            stroke="#FBF8F3"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            opacity="0.4"
          />
          <path
            d="M1156.8,598.2 q10.88,-8.46 21.76,0 t21.76,0"
            fill="none"
            stroke="#FBF8F3"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            opacity="0.4"
          />
          <path
            d="M808.64,635.8 q12.24,-8.46 24.48,0 t24.48,0"
            fill="none"
            stroke="#FBF8F3"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            opacity="0.4"
          />
        </g>
      </svg>

      {/* Insignia 360° VR */}
      <div style={{ position: 'absolute', top: '24px', left: '24px' }}>
        <Badge360 />
      </div>

      {/* Etiqueta Sin pago anticipado */}
      <div
        style={{
          position: 'absolute',
          top: '22px',
          right: '24px',
          backgroundColor: tokens.colors.surface100,
          borderRadius: '16px',
          padding: '6px 14px 6px 8px',
          display: 'flex',
          alignItems: 'center',
          gap: '8px',
          boxShadow: '0 4px 12px rgba(0,0,0,0.1)',
        }}
      >
        <div
          style={{
            width: '18px',
            height: '18px',
            borderRadius: '50%',
            backgroundColor: tokens.colors.brand,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            color: tokens.colors.surface100,
          }}
        >
          <Check size={12} strokeWidth={3} />
        </div>
        <span
          style={{
            fontFamily: tokens.typography.sans,
            fontSize: '13px',
            fontWeight: 600,
            color: tokens.colors.ink,
          }}
        >
          Sin pago anticipado
        </span>
      </div>

      {/* Tarjeta flotante inferior */}
      <Link
        href={`/tours/${featuredTourSlug}`}
        style={{
          position: 'absolute',
          bottom: '24px',
          left: '24px',
          right: '24px',
          maxWidth: '320px',
          backgroundColor: '#FFFFFF',
          borderRadius: '20px',
          border: `1px solid ${tokens.colors.sand}`,
          padding: '12px 14px',
          display: 'flex',
          alignItems: 'center',
          gap: '14px',
          textDecoration: 'none',
          boxShadow: '0 8px 24px rgba(0,0,0,0.12)',
        }}
      >
        {/* Miniatura Ilustración */}
        <div
          style={{
            width: '64px',
            height: '64px',
            borderRadius: '14px',
            overflow: 'hidden',
            backgroundColor: '#D6ECEF',
            flexShrink: 0,
            position: 'relative',
          }}
        >
          <svg viewBox="818 546 76 76" fill="none" style={{ width: '100%', height: '100%' }}>
            <path d="M818 546 H894 V622 H818 Z" fill="#D6ECEF" />
            <circle cx="872.72" cy="568.8" r="15.2" fill="#D9A441" opacity="0.28" />
            <circle cx="872.72" cy="568.8" r="9.12" fill="#D9A441" />
            <path
              d="M 818 599.2 C 824.08 585.52 830.16 579.44 836.24 580.96 C 842.32 582.48 845.36 573.36 852.2 571.84 C 859.04 570.32 863.6 584 871.2 591.6 L 871.2 600.72 L 818 600.72 Z"
              fill="#1B4D3E"
            />
            <rect x="818" y="591.6" width="76" height="30.4" fill="#0E7C90" />
            <path
              d="M 818 614.4 C 833.2 609.84 845.36 616.68 860.56 612.88 C 875.76 609.08 886.4 614.4 894 611.36 L 894 622 L 818 622 Z"
              fill="#EAD5A2"
            />
          </svg>
        </div>

        <div style={{ flex: 1, minWidth: 0 }}>
          <div
            style={{
              fontFamily: tokens.typography.sans,
              fontSize: '14px',
              fontWeight: 600,
              color: tokens.colors.ink,
              overflow: 'hidden',
              textOverflow: 'ellipsis',
              whiteSpace: 'nowrap',
              marginBottom: '2px',
            }}
          >
            {featuredTourTitle}
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '4px', marginBottom: '4px' }}>
            <Star size={13} fill={tokens.colors.accentGold} color={tokens.colors.accentGold} />
            <span
              style={{
                fontSize: '12px',
                fontWeight: 600,
                color: tokens.colors.ink,
                fontFamily: tokens.typography.sans,
              }}
            >
              4.9
            </span>
          </div>

          <div style={{ display: 'flex', alignItems: 'baseline', gap: '4px' }}>
            <span style={{ fontSize: '11px', color: tokens.colors.muted, fontFamily: tokens.typography.sans }}>
              Desde
            </span>
            <span
              style={{
                fontSize: '14px',
                fontWeight: 700,
                color: tokens.colors.coralInk,
                fontFamily: tokens.typography.sans,
              }}
            >
              {formattedPrice}
            </span>
          </div>
        </div>
      </Link>
    </div>
  );
}
