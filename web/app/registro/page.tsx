import type { Metadata } from 'next';
import React from 'react';
import Link from 'next/link';
import { Compass, Percent, Check } from 'lucide-react';
import tokens from '@/lib/tokens';

export const metadata: Metadata = {
  title: 'Crear cuenta',
  description: 'Elige cómo vas a usar Andemar: como viajero para reservar tours o como vendedor para ganar comisión.',
  alternates: { canonical: '/registro' },
};

interface RoleCardProps {
  dark?: boolean;
  illustration: React.ReactNode;
  icon: React.ReactNode;
  title: string;
  description: string;
  benefits: string[];
  ctaHref: string;
  ctaLabel: string;
}

/** Tarjeta de rol (diseño W3): ilustración de 168 px, icono de 60 px montado en el borde y lista de beneficios. */
function RoleCard({ dark = false, illustration, icon, title, description, benefits, ctaHref, ctaLabel }: RoleCardProps) {
  return (
    <div
      style={{
        position: 'relative',
        backgroundColor: dark ? tokens.colors.brandDark : '#FFFFFF',
        border: dark ? 'none' : `1px solid ${tokens.colors.sand}`,
        borderRadius: '28px',
        overflow: 'hidden',
        display: 'flex',
        flexDirection: 'column',
      }}
    >
      <div style={{ height: '168px', flexShrink: 0 }}>{illustration}</div>

      {/* Icono montado entre la ilustración y el texto (fuera del recorte de la ilustración) */}
      <div
        style={{
          position: 'absolute',
          top: '138px',
          left: '26px',
          width: '60px',
          height: '60px',
          borderRadius: '50%',
          backgroundColor: dark ? tokens.colors.accent : tokens.colors.brand,
          border: `4px solid ${dark ? tokens.colors.brandDark : '#FFFFFF'}`,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          color: dark ? tokens.colors.ink : tokens.colors.surface100,
        }}
      >
        {icon}
      </div>

      <div style={{ padding: '44px 40px 40px', display: 'flex', flexDirection: 'column', flex: 1 }}>
        <h2
          style={{
            fontFamily: tokens.typography.display,
            fontSize: '32px',
            fontWeight: 600,
            lineHeight: '38px',
            color: dark ? tokens.colors.surface100 : tokens.colors.brandDark,
            margin: '0 0 9px 0',
          }}
        >
          {title}
        </h2>

        <p
          style={{
            fontFamily: tokens.typography.sans,
            fontSize: '16px',
            lineHeight: '24px',
            color: dark ? tokens.colors.mist : tokens.colors.muted,
            margin: '0 0 50px 0',
          }}
        >
          {description}
        </p>

        <ul
          style={{
            listStyle: 'none',
            padding: 0,
            margin: '0 0 34px 0',
            display: 'flex',
            flexDirection: 'column',
            gap: '10px',
            flex: 1,
          }}
        >
          {benefits.map((benefit) => (
            <li key={benefit} style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
              <span
                style={{
                  width: '22px',
                  height: '22px',
                  flexShrink: 0,
                  borderRadius: '50%',
                  backgroundColor: dark ? tokens.colors.accentGold : tokens.colors.brandTint,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  color: dark ? tokens.colors.ink : tokens.colors.brand,
                }}
              >
                <Check size={13} strokeWidth={2.5} />
              </span>
              <span
                style={{
                  fontFamily: tokens.typography.sans,
                  fontSize: '15px',
                  lineHeight: '22px',
                  fontWeight: 500,
                  color: dark ? tokens.colors.surface100 : tokens.colors.ink,
                }}
              >
                {benefit}
              </span>
            </li>
          ))}
        </ul>

        <Link
          href={ctaHref}
          style={{
            backgroundColor: dark ? tokens.colors.accent : tokens.colors.brand,
            color: dark ? tokens.colors.ink : tokens.colors.surface100,
            fontFamily: tokens.typography.sans,
            fontSize: '16px',
            fontWeight: 600,
            height: '56px',
            borderRadius: '28px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            textDecoration: 'none',
            transition: 'opacity 0.15s ease',
          }}
        >
          {ctaLabel}
        </Link>
      </div>
    </div>
  );
}

export default function ElegirRolPage() {
  return (
    <div style={{ backgroundColor: tokens.colors.surface100, minHeight: 'calc(100vh - 76px)', display: 'flex', flexDirection: 'column' }}>
      <main
        style={{
          maxWidth: '1248px',
          margin: '0 auto',
          padding: '60px 24px 76px',
          flex: 1,
          width: '100%',
        }}
      >
        {/* Cabecera centrada */}
        <div style={{ textAlign: 'center', marginBottom: '38px' }}>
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
            CREAR CUENTA
          </span>

          <h1
            style={{
              fontFamily: tokens.typography.display,
              fontSize: 'clamp(32px, 5vw, 48px)',
              fontWeight: 600,
              lineHeight: '56px',
              color: tokens.colors.brandDark,
              margin: '0 0 24px 0',
            }}
          >
            Elige cómo vas a usar Andemar
          </h1>

          <p
            style={{
              fontFamily: tokens.typography.sans,
              fontSize: '17px',
              lineHeight: '26px',
              color: tokens.colors.muted,
              maxWidth: '640px',
              margin: '0 auto',
            }}
          >
            Tu rol define lo que verás al entrar: tours para reservar o un panel para vender.
          </p>
        </div>

        {/* Dos tarjetas: Viajero y Vendedor */}
        <div className="grid-2" style={{ gap: '24px', marginBottom: '32px' }}>
          <RoleCard
            illustration={
              <svg viewBox="121 309 586 168" fill="none" style={{ width: '100%', height: '100%', display: 'block' }} preserveAspectRatio="xMidYMid slice">
                <rect x="121" y="309" width="586" height="168" fill="#D6ECEF" />
                <circle cx="589.8" cy="376.2" r="33.6" fill="#D9A441" opacity="0.28" />
                <circle cx="589.8" cy="376.2" r="20.16" fill="#D9A441" />
                <path
                  d="M 121 426.6 C 167.88 396.36 214.76 382.92 261.64 386.28 C 308.52 389.64 331.96 369.48 384.7 366.12 C 437.44 362.76 472.6 393 531.2 409.8 L 531.2 429.96 L 121 429.96 Z"
                  fill="#1B4D3E"
                />
                <rect x="121" y="409.8" width="586" height="67.2" fill="#0E7C90" />
                <path d="M179.6,429.96 q23.44,-5.04 46.88,0 t46.88,0" fill="none" stroke="#FBF8F3" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" opacity="0.5" />
                <path d="M367.12,440.04 q29.3,-5.04 58.6,0 t58.6,0" fill="none" stroke="#FBF8F3" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" opacity="0.5" />
                <path d="M531.2,424.92 q20.51,-5.04 41.02,0 t41.02,0" fill="none" stroke="#FBF8F3" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" opacity="0.5" />
                <path d="M 121 460.2 C 238.2 450.12 331.96 465.24 449.16 456.84 C 566.36 448.44 648.4 460.2 707 453.48 L 707 477 L 121 477 Z" fill="#EAD5A2" />
              </svg>
            }
            icon={<Compass size={26} strokeWidth={2} />}
            title="Soy viajero"
            description="Explora tours, míralos en 360° y envía tu solicitud de reserva."
            benefits={['Video 360° de cada destino', 'Reserva sin pago anticipado', 'Sigue el estado de tus reservas']}
            ctaHref="/registro/viajero"
            ctaLabel="Crear cuenta de viajero"
          />

          <RoleCard
            dark
            illustration={
              <svg viewBox="732 308 588 168" fill="none" style={{ width: '100%', height: '100%', display: 'block' }} preserveAspectRatio="xMidYMid slice">
                <rect x="732" y="308" width="588" height="168" fill="#1B4D3E" />
                <circle cx="1225.92" cy="341.6" r="37.4" fill="#D9A441" opacity="0.16" />
                <circle cx="1225.92" cy="341.6" r="22" fill="#D9A441" />
                <path
                  d="M 732 432.32 C 779.04 402.08 826.08 375.2 890.76 385.28 C 949.56 395.36 973.08 358.4 1043.64 351.68 C 1114.2 344.96 1149.48 375.2 1208.28 381.92 C 1255.32 386.96 1290.6 375.2 1320 371.84 L 1320 439.04 L 732 439.04 Z"
                  fill="#2F6F5B"
                />
                <path
                  d="M 732 442.4 C 802.56 412.16 873.12 402.08 937.8 413.84 C 1008.36 425.6 1067.16 392 1137.72 398.72 C 1208.28 405.44 1267.08 418.88 1320 408.8 L 1320 442.4 L 732 442.4 Z"
                  fill="#25604D"
                />
                <rect x="732" y="428.96" width="588" height="48.04" fill="#0E7C90" />
                <path d="M 732 405.44 C 773.16 400.4 826.08 408.8 879 420.56 C 902.52 425.6 920.16 428.96 931.92 430.64 L 732 430.64 Z" fill="#143F36" />
                <rect x="1178.88" y="435.68" width="94.08" height="3" rx="1.5" fill="#D9A441" opacity="0.55" />
                <rect x="1205.34" y="444.92" width="64.68" height="3" rx="1.5" fill="#D9A441" opacity="0.47" />
                <rect x="1161.24" y="454.16" width="117.6" height="3" rx="1.5" fill="#D9A441" opacity="0.39" />
                <rect x="1214.16" y="463.4" width="41.16" height="3" rx="1.5" fill="#D9A441" opacity="0.31" />
                <path d="M1026,442.4 q11.76,-3.02 23.52,0 t23.52,0" fill="none" stroke="#FBF8F3" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" opacity="0.4" />
                <path d="M908.4,459.2 q14.7,-3.02 29.4,0 t29.4,0" fill="none" stroke="#FBF8F3" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" opacity="0.4" />
                <path d="M1143.6,452.48 q11.76,-3.02 23.52,0 t23.52,0" fill="none" stroke="#FBF8F3" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" opacity="0.4" />
              </svg>
            }
            icon={<Percent size={26} strokeWidth={2} />}
            title="Soy vendedor"
            description="Comparte tu código y gana comisión por cada reserva confirmada."
            benefits={['Código y enlace propios', 'Hasta 15 % por reserva confirmada', 'Panel con tus ventas en vivo']}
            ctaHref="/registro/vendedor"
            ctaLabel="Crear cuenta de vendedor"
          />
        </div>

        {/* Enlace inferior de Iniciar sesión */}
        <div style={{ textAlign: 'center', fontFamily: tokens.typography.sans, fontSize: '15px', lineHeight: '22px' }}>
          <span style={{ color: tokens.colors.muted }}>¿Ya tienes cuenta? </span>
          <Link
            href="/iniciar-sesion"
            style={{
              color: tokens.colors.brand,
              fontWeight: 600,
              textDecoration: 'none',
            }}
          >
            Inicia sesión
          </Link>
        </div>
      </main>

      {/* Pie simple, alineado al contenido de 1200 px */}
      <footer style={{ padding: '0 24px' }}>
        <div
          style={{
            maxWidth: '1200px',
            margin: '0 auto',
            borderTop: `1px solid ${tokens.colors.surface200}`,
            padding: '22px 0 28px',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            flexWrap: 'wrap',
            gap: '12px',
            fontFamily: tokens.typography.sans,
            fontSize: '13px',
            lineHeight: '18px',
            color: tokens.colors.muted,
          }}
        >
          <span>© 2026 Andemar. Todos los derechos reservados.</span>
          <Link href="/terminos" style={{ fontWeight: 500, color: 'inherit', textDecoration: 'none' }}>Términos y privacidad</Link>
        </div>
      </footer>
    </div>
  );
}
