'use client';

import React from 'react';
import Link from 'next/link';
import tokens from '@/lib/tokens';
import Logo from './Logo';
import Badge360 from './Badge360';

interface AuthSplitShellProps {
  headline: React.ReactNode;
  subtitle: string;
  sideBadge?: 'vr' | 'seller';
  topRightPrompt: string;
  topRightAction: string;
  topRightHref: string;
  children: React.ReactNode;
}

export default function AuthSplitShell({
  headline,
  subtitle,
  sideBadge = 'vr',
  topRightPrompt,
  topRightAction,
  topRightHref,
  children,
}: AuthSplitShellProps) {
  return (
    <div className="auth-split" style={{ backgroundColor: tokens.colors.surface100 }}>
      {/* 1. Columna Izquierda: Verde Oscuro con Ilustración */}
      <div
        className="auth-left"
        style={{
          backgroundColor: tokens.colors.brandDark,
          position: 'relative',
          display: 'flex',
          flexDirection: 'column',
          overflow: 'hidden',
        }}
      >
        {/* Logo superior */}
        <div style={{ position: 'relative', zIndex: 2 }}>
          <Logo onDark={true} size="normal" />
        </div>

        {/* Texto central */}
        <div style={{ position: 'relative', zIndex: 2, marginTop: '66px' }}>
          <h1
            style={{
              fontFamily: tokens.typography.display,
              fontSize: 'clamp(32px, 3.5vw, 42px)',
              fontWeight: 600,
              color: tokens.colors.surface100,
              lineHeight: '48px',
              margin: '0 0 16px 0',
            }}
          >
            {headline}
          </h1>
          <p
            style={{
              fontFamily: tokens.typography.sans,
              fontSize: '17px',
              color: tokens.colors.mist,
              lineHeight: '26px',
              margin: 0,
              maxWidth: '440px',
            }}
          >
            {subtitle}
          </p>
        </div>

        {/* Elemento visual inferior izquierdo */}
        <div className="auth-badge" style={{ position: 'relative', zIndex: 2, marginTop: 'auto', paddingTop: '48px' }}>
          {sideBadge === 'vr' && <Badge360 />}

          {sideBadge === 'seller' && (
            <div
              style={{
                backgroundColor: '#FFFFFF',
                borderRadius: '22px',
                padding: '24px 24px 21px',
                maxWidth: '340px',
                marginBottom: '52px',
              }}
            >
              <span
                style={{
                  fontFamily: tokens.typography.sans,
                  fontSize: '10.5px',
                  fontWeight: 700,
                  letterSpacing: '1.2px',
                  lineHeight: '16px',
                  color: tokens.colors.muted,
                  display: 'block',
                  marginBottom: '8px',
                }}
              >
                COMISIÓN CONFIRMADA
              </span>
              <div
                style={{
                  fontFamily: tokens.typography.display,
                  fontSize: '38px',
                  fontWeight: 600,
                  color: tokens.colors.brandDark,
                  lineHeight: '44px',
                  marginBottom: '10px',
                }}
              >
                $288.900
              </div>
              <div
                style={{
                  height: '1px',
                  backgroundColor: tokens.colors.surface200,
                  marginBottom: '20px',
                }}
              />
              <div
                style={{
                  display: 'flex',
                  alignItems: 'flex-end',
                  gap: '20px',
                }}
              >
                <div>
                  <span
                    style={{
                      fontFamily: tokens.typography.sans,
                      fontSize: '10.5px',
                      fontWeight: 700,
                      letterSpacing: '1.2px',
                      lineHeight: '16px',
                      color: tokens.colors.muted,
                      display: 'block',
                      marginBottom: '6px',
                    }}
                  >
                    TU CÓDIGO
                  </span>
                  <span
                    style={{
                      fontFamily: tokens.typography.sans,
                      fontSize: '24px',
                      fontWeight: 700,
                      lineHeight: '30px',
                      letterSpacing: '3px',
                      color: tokens.colors.brandDark,
                    }}
                  >
                    K7M2X9QA
                  </span>
                </div>
                <span
                  style={{
                    backgroundColor: tokens.colors.brandTint,
                    color: tokens.colors.brandDark,
                    fontFamily: tokens.typography.sans,
                    fontSize: '11px',
                    fontWeight: 600,
                    lineHeight: '18px',
                    padding: '4px 10px',
                    borderRadius: '8px',
                    marginBottom: '6px',
                    whiteSpace: 'nowrap',
                  }}
                >
                  3 confirmadas
                </span>
              </div>
            </div>
          )}
        </div>

        {/* Paisaje SVG decorativo en la base */}
        <div
          className="auth-illustration"
          style={{
            position: 'absolute',
            bottom: 0,
            left: 0,
            right: 0,
            height: '420px',
            pointerEvents: 'none',
            zIndex: 1,
          }}
        >
          <svg
            viewBox="0 540 640 420"
            fill="none"
            style={{ width: '100%', height: '100%', display: 'block' }}
            preserveAspectRatio="xMidYMid slice"
          >
            <circle cx="473.6" cy="616" r="61.2" fill="#D9A441" opacity="0.16" />
            <circle cx="473.6" cy="616" r="36" fill="#D9A441" />
            <path
              d="M 0 848.2 C 51.2 770.8 102.4 702 172.8 727.8 C 236.8 753.6 262.4 659 339.2 641.8 C 416 624.6 454.4 702 518.4 719.2 C 569.6 732.1 608 702 640 693.4 L 640 865.4 L 0 865.4 Z"
              fill="#2F6F5B"
            />
            <path
              d="M 0 874 C 76.8 796.6 153.6 770.8 224 800.9 C 300.8 831 364.8 745 441.6 762.2 C 518.4 779.4 582.4 813.8 640 788 L 640 874 L 0 874 Z"
              fill="#25604D"
            />
            <rect x="0" y="839.6" width="640" height="121.4" fill="#0E7C90" />
            <path
              d="M 0 779.4 C 44.8 766.5 102.4 788 160 818.1 C 185.6 831 204.8 839.6 217.6 843.9 L 0 843.9 Z"
              fill="#143F36"
            />
            <rect x="422.4" y="856.8" width="102.4" height="3" rx="1.5" fill="#D9A441" opacity="0.55" />
            <rect x="451.2" y="880.45" width="70.4" height="3" rx="1.5" fill="#D9A441" opacity="0.47" />
            <rect x="403.2" y="904.1" width="128" height="3" rx="1.5" fill="#D9A441" opacity="0.39" />
            <rect x="460.8" y="927.75" width="44.8" height="3" rx="1.5" fill="#D9A441" opacity="0.31" />
            <path d="M320,874 q12.8,-7.74 25.6,0 t25.6,0" fill="none" stroke="#FBF8F3" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" opacity="0.4" />
            <path d="M192,917 q16,-7.74 32,0 t32,0" fill="none" stroke="#FBF8F3" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" opacity="0.4" />
            <path d="M448,899.8 q12.8,-7.74 25.6,0 t25.6,0" fill="none" stroke="#FBF8F3" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" opacity="0.4" />
            <path d="M38.4,934.2 q14.4,-7.74 28.8,0 t28.8,0" fill="none" stroke="#FBF8F3" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" opacity="0.4" />
          </svg>
        </div>
      </div>

      {/* 2. Columna Derecha: Formulario de Autenticación */}
      <div className="auth-right" style={{ display: 'flex', flexDirection: 'column' }}>
        {/* Enlace superior derecho */}
        <div
          style={{
            display: 'flex',
            justifyContent: 'flex-end',
            alignItems: 'center',
            gap: '8px',
            fontFamily: tokens.typography.sans,
            fontSize: '14.5px',
            lineHeight: '20px',
            marginBottom: '62px',
          }}
        >
          <span style={{ color: tokens.colors.muted }}>{topRightPrompt}</span>
          <Link
            href={topRightHref}
            style={{
              color: tokens.colors.brand,
              fontWeight: 600,
              textDecoration: 'none',
            }}
          >
            {topRightAction}
          </Link>
        </div>

        {/* Contenido centrado del formulario */}
        <div
          style={{
            maxWidth: '440px',
            width: '100%',
            margin: '0 auto',
            display: 'flex',
            flexDirection: 'column',
          }}
        >
          {children}
        </div>
      </div>
    </div>
  );
}
