import React from 'react';
import Link from 'next/link';
import { Compass, Percent, Check } from 'lucide-react';
import tokens from '@/lib/tokens';

export const metadata = {
  title: 'Elegir rol — Andemar',
  description: 'Elige cómo vas a usar Andemar: viajero o vendedor.',
};

export default function ElegirRolPage() {
  return (
    <div style={{ backgroundColor: tokens.colors.surface100, minHeight: 'calc(100vh - 76px)', display: 'flex', flexDirection: 'column' }}>
      <main
        style={{
          maxWidth: '1240px',
          margin: '0 auto',
          padding: '60px 24px 80px',
          flex: 1,
          width: '100%',
        }}
      >
        {/* Cabecera centrada */}
        <div style={{ textAlign: 'center', marginBottom: '56px' }}>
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
              color: tokens.colors.brandDark,
              margin: '0 0 16px 0',
            }}
          >
            Elige cómo vas a usar Andemar
          </h1>

          <p
            style={{
              fontFamily: tokens.typography.sans,
              fontSize: '17px',
              color: tokens.colors.muted,
              maxWidth: '640px',
              margin: '0 auto',
              lineHeight: 1.5,
            }}
          >
            Tu rol define lo que verás al entrar: tours para reservar o un panel para vender.
          </p>
        </div>

        {/* Dos tarjetas: Viajero y Vendedor */}
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(340px, 1fr))',
            gap: '32px',
            marginBottom: '56px',
          }}
        >
          {/* Tarjeta 1: Soy viajero */}
          <div
            style={{
              backgroundColor: '#FFFFFF',
              borderRadius: '28px',
              border: `1px solid ${tokens.colors.sand}`,
              overflow: 'hidden',
              display: 'flex',
              flexDirection: 'column',
              boxShadow: '0 8px 30px rgba(30, 42, 36, 0.05)',
              position: 'relative',
            }}
          >
            {/* Cabecera Ilustrada Playa */}
            <div style={{ position: 'relative', height: '170px', backgroundColor: '#D6ECEF', overflow: 'hidden' }}>
              <svg viewBox="121 309 586 168" fill="none" style={{ width: '100%', height: '100%' }} preserveAspectRatio="xMidYMid slice">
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

              {/* Icono flotante con aro blanco */}
              <div
                style={{
                  position: 'absolute',
                  bottom: '-28px',
                  left: '36px',
                  width: '56px',
                  height: '56px',
                  borderRadius: '50%',
                  backgroundColor: tokens.colors.brand,
                  border: '4px solid #FFFFFF',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  color: tokens.colors.surface100,
                  boxShadow: '0 4px 12px rgba(0,0,0,0.1)',
                }}
              >
                <Compass size={28} />
              </div>
            </div>

            {/* Contenido de la tarjeta */}
            <div style={{ padding: '44px 36px 36px', display: 'flex', flexDirection: 'column', flex: 1 }}>
              <h2
                style={{
                  fontFamily: tokens.typography.display,
                  fontSize: '32px',
                  fontWeight: 600,
                  color: tokens.colors.brandDark,
                  margin: '0 0 8px 0',
                }}
              >
                Soy viajero
              </h2>

              <p
                style={{
                  fontFamily: tokens.typography.sans,
                  fontSize: '16px',
                  color: tokens.colors.muted,
                  margin: '0 0 28px 0',
                  lineHeight: 1.5,
                }}
              >
                Explora tours, míralos en 360° y envía tu solicitud de reserva.
              </p>

              {/* Beneficios */}
              <div style={{ display: 'flex', flexDirection: 'column', gap: '16px', marginBottom: '36px', flex: 1 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                  <div
                    style={{
                      width: '22px',
                      height: '22px',
                      borderRadius: '50%',
                      backgroundColor: tokens.colors.brandTint,
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      color: tokens.colors.brand,
                    }}
                  >
                    <Check size={14} strokeWidth={2.8} />
                  </div>
                  <span style={{ fontFamily: tokens.typography.sans, fontSize: '15px', fontWeight: 500, color: tokens.colors.ink }}>
                    Video 360° de cada destino
                  </span>
                </div>

                <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                  <div
                    style={{
                      width: '22px',
                      height: '22px',
                      borderRadius: '50%',
                      backgroundColor: tokens.colors.brandTint,
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      color: tokens.colors.brand,
                    }}
                  >
                    <Check size={14} strokeWidth={2.8} />
                  </div>
                  <span style={{ fontFamily: tokens.typography.sans, fontSize: '15px', fontWeight: 500, color: tokens.colors.ink }}>
                    Reserva sin pago anticipado
                  </span>
                </div>

                <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                  <div
                    style={{
                      width: '22px',
                      height: '22px',
                      borderRadius: '50%',
                      backgroundColor: tokens.colors.brandTint,
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      color: tokens.colors.brand,
                    }}
                  >
                    <Check size={14} strokeWidth={2.8} />
                  </div>
                  <span style={{ fontFamily: tokens.typography.sans, fontSize: '15px', fontWeight: 500, color: tokens.colors.ink }}>
                    Sigue el estado de tus reservas
                  </span>
                </div>
              </div>

              {/* Botón Acción Viajero */}
              <Link
                href="/registro/viajero"
                style={{
                  backgroundColor: tokens.colors.brand,
                  color: tokens.colors.surface100,
                  fontFamily: tokens.typography.sans,
                  fontSize: '16px',
                  fontWeight: 600,
                  height: '56px',
                  borderRadius: '28px',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  textDecoration: 'none',
                  boxShadow: '0 4px 14px rgba(14, 124, 144, 0.25)',
                  transition: 'opacity 0.15s ease',
                }}
              >
                Crear cuenta de viajero
              </Link>
            </div>
          </div>

          {/* Tarjeta 2: Soy vendedor */}
          <div
            style={{
              backgroundColor: tokens.colors.brandDark,
              borderRadius: '28px',
              overflow: 'hidden',
              display: 'flex',
              flexDirection: 'column',
              boxShadow: '0 12px 36px rgba(27, 77, 62, 0.2)',
              position: 'relative',
            }}
          >
            {/* Cabecera Ilustrada Cordillera */}
            <div style={{ position: 'relative', height: '170px', backgroundColor: tokens.colors.brandDark, overflow: 'hidden' }}>
              <svg viewBox="732 308 588 168" fill="none" style={{ width: '100%', height: '100%' }} preserveAspectRatio="xMidYMid slice">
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

              {/* Icono flotante con aro oscuro */}
              <div
                style={{
                  position: 'absolute',
                  bottom: '-28px',
                  left: '36px',
                  width: '56px',
                  height: '56px',
                  borderRadius: '50%',
                  backgroundColor: tokens.colors.accent,
                  border: `4px solid ${tokens.colors.brandDark}`,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  color: tokens.colors.ink,
                  boxShadow: '0 4px 12px rgba(0,0,0,0.15)',
                }}
              >
                <Percent size={26} strokeWidth={2.4} />
              </div>
            </div>

            {/* Contenido de la tarjeta */}
            <div style={{ padding: '44px 36px 36px', display: 'flex', flexDirection: 'column', flex: 1 }}>
              <h2
                style={{
                  fontFamily: tokens.typography.display,
                  fontSize: '32px',
                  fontWeight: 600,
                  color: tokens.colors.surface100,
                  margin: '0 0 8px 0',
                }}
              >
                Soy vendedor
              </h2>

              <p
                style={{
                  fontFamily: tokens.typography.sans,
                  fontSize: '16px',
                  color: tokens.colors.mist,
                  margin: '0 0 28px 0',
                  lineHeight: 1.5,
                }}
              >
                Comparte tu código y gana comisión por cada reserva confirmada.
              </p>

              {/* Beneficios */}
              <div style={{ display: 'flex', flexDirection: 'column', gap: '16px', marginBottom: '36px', flex: 1 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                  <div
                    style={{
                      width: '22px',
                      height: '22px',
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
                  <span style={{ fontFamily: tokens.typography.sans, fontSize: '15px', fontWeight: 500, color: tokens.colors.surface100 }}>
                    Código y enlace propios
                  </span>
                </div>

                <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                  <div
                    style={{
                      width: '22px',
                      height: '22px',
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
                  <span style={{ fontFamily: tokens.typography.sans, fontSize: '15px', fontWeight: 500, color: tokens.colors.surface100 }}>
                    Hasta 15 % por reserva confirmada
                  </span>
                </div>

                <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                  <div
                    style={{
                      width: '22px',
                      height: '22px',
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
                  <span style={{ fontFamily: tokens.typography.sans, fontSize: '15px', fontWeight: 500, color: tokens.colors.surface100 }}>
                    Panel con tus ventas en vivo
                  </span>
                </div>
              </div>

              {/* Botón Acción Vendedor */}
              <Link
                href="/registro/vendedor"
                style={{
                  backgroundColor: tokens.colors.accent,
                  color: tokens.colors.ink,
                  fontFamily: tokens.typography.sans,
                  fontSize: '16px',
                  fontWeight: 600,
                  height: '56px',
                  borderRadius: '28px',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  textDecoration: 'none',
                  boxShadow: '0 4px 14px rgba(255, 107, 74, 0.3)',
                  transition: 'opacity 0.15s ease',
                }}
              >
                Crear cuenta de vendedor
              </Link>
            </div>
          </div>
        </div>

        {/* Enlace inferior de Iniciar sesión */}
        <div style={{ textAlign: 'center', fontFamily: tokens.typography.sans, fontSize: '15px' }}>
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

      {/* Pie simple */}
      <footer
        style={{
          borderTop: `1px solid ${tokens.colors.surface200}`,
          padding: '24px',
          maxWidth: '1240px',
          margin: '0 auto',
          width: '100%',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          flexWrap: 'wrap',
          gap: '12px',
          fontFamily: tokens.typography.sans,
          fontSize: '13px',
          color: tokens.colors.muted,
        }}
      >
        <span>© 2026 Andemar. Todos los derechos reservados.</span>
        <span>Términos y privacidad</span>
      </footer>
    </div>
  );
}
