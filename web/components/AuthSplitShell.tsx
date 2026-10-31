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
    <div
      style={{
        minHeight: '100vh',
        width: '100%',
        backgroundColor: tokens.colors.surface100,
        display: 'flex',
        flexWrap: 'wrap',
      }}
    >
      {/* 1. Columna Izquierda: Verde Oscuro con Ilustración */}
      <div
        style={{
          width: '100%',
          maxWidth: '560px',
          minHeight: '400px',
          backgroundColor: tokens.colors.brandDark,
          position: 'relative',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
          padding: '48px 48px 60px',
          overflow: 'hidden',
          flex: '1 1 400px',
        }}
      >
        {/* Logo superior */}
        <div style={{ position: 'relative', zIndex: 2 }}>
          <Logo onDark={true} size="normal" />
        </div>

        {/* Texto central */}
        <div style={{ position: 'relative', zIndex: 2, margin: '60px 0' }}>
          <h1
            style={{
              fontFamily: tokens.typography.display,
              fontSize: 'clamp(32px, 3.5vw, 42px)',
              fontWeight: 600,
              color: tokens.colors.surface100,
              lineHeight: 1.15,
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
              lineHeight: 1.6,
              margin: 0,
              maxWidth: '440px',
            }}
          >
            {subtitle}
          </p>
        </div>

        {/* Elemento visual inferior izquierdo */}
        <div style={{ position: 'relative', zIndex: 2 }}>
          {sideBadge === 'vr' && <Badge360 />}

          {sideBadge === 'seller' && (
            <div
              style={{
                backgroundColor: '#FFFFFF',
                borderRadius: '20px',
                padding: '20px 24px',
                maxWidth: '340px',
                boxShadow: '0 8px 24px rgba(0,0,0,0.18)',
              }}
            >
              <span
                style={{
                  fontFamily: tokens.typography.sans,
                  fontSize: '10.5px',
                  fontWeight: 700,
                  letterSpacing: '1.2px',
                  color: tokens.colors.muted,
                  display: 'block',
                  marginBottom: '4px',
                }}
              >
                COMISIÓN CONFIRMADA
              </span>
              <div
                style={{
                  fontFamily: tokens.typography.display,
                  fontSize: '32px',
                  fontWeight: 600,
                  color: tokens.colors.brandDark,
                  lineHeight: 1.1,
                  marginBottom: '12px',
                }}
              >
                $288.900
              </div>
              <div
                style={{
                  height: '1px',
                  backgroundColor: tokens.colors.surface200,
                  marginBottom: '12px',
                }}
              />
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                }}
              >
                <div>
                  <span
                    style={{
                      fontFamily: tokens.typography.sans,
                      fontSize: '10.5px',
                      fontWeight: 700,
                      letterSpacing: '1.2px',
                      color: tokens.colors.muted,
                      display: 'block',
                    }}
                  >
                    TU CÓDIGO
                  </span>
                  <span
                    style={{
                      fontFamily: tokens.typography.sans,
                      fontSize: '20px',
                      fontWeight: 700,
                      letterSpacing: '2px',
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
                    padding: '4px 10px',
                    borderRadius: '8px',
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
          style={{
            position: 'absolute',
            bottom: 0,
            left: 0,
            right: 0,
            height: '360px',
            pointerEvents: 'none',
            zIndex: 1,
            opacity: 0.85,
          }}
        >
          <svg
            viewBox="0 600 640 360"
            fill="none"
            style={{ width: '100%', height: '100%' }}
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
            <path d="M320,874 q12.8,-7.74 25.6,0 t25.6,0" fill="none" stroke="#FBF8F3" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" opacity="0.4" />
            <path d="M192,917 q16,-7.74 32,0 t32,0" fill="none" stroke="#FBF8F3" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" opacity="0.4" />
          </svg>
        </div>
      </div>

      {/* 2. Columna Derecha: Formulario de Autenticación */}
      <div
        style={{
          flex: '1 1 500px',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
          padding: '40px 48px 48px',
          maxWidth: '880px',
          width: '100%',
        }}
      >
        {/* Enlace superior derecho */}
        <div
          style={{
            display: 'flex',
            justifyContent: 'flex-end',
            alignItems: 'center',
            gap: '8px',
            fontFamily: tokens.typography.sans,
            fontSize: '14.5px',
            marginBottom: '40px',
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
            maxWidth: '460px',
            width: '100%',
            margin: '0 auto',
            flex: 1,
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'center',
          }}
        >
          {children}
        </div>

        <div style={{ height: '24px' }} />
      </div>
    </div>
  );
}
