'use client';

import React from 'react';
import Link from 'next/link';
import tokens from '@/lib/tokens';
import Logo from './Logo';
import { LEGAL } from '@/lib/legal';

const LEGAL_LINKS = [
  { href: '/terminos', label: 'Términos' },
  { href: '/privacidad', label: 'Tratamiento de datos' },
  { href: '/cancelaciones', label: 'Cancelaciones' },
];

export default function Footer() {
  return (
    <footer
      style={{
        width: '100%',
        backgroundColor: tokens.colors.brandDark,
        color: tokens.colors.surface100,
        paddingTop: '60px',
        paddingBottom: '24px',
        marginTop: '80px',
      }}
    >
      <div
        style={{
          maxWidth: '1248px',
          margin: '0 auto',
          padding: '0 24px',
        }}
      >
        {/* Fila principal con columnas */}
        <div className="footer-grid" style={{ marginBottom: '20px' }}>
          {/* Columna Marca */}
          <div style={{ maxWidth: '320px' }}>
            <Logo onDark={true} size="normal" />
            <p
              style={{
                marginTop: '16px',
                fontFamily: tokens.typography.sans,
                fontSize: '15px',
                color: tokens.colors.mist,
                lineHeight: '24px',
              }}
            >
              El Caribe y los Andes, en un mismo viaje.
            </p>
          </div>

          {/* Columna Explorar */}
          <div>
            <h4
              style={{
                fontFamily: tokens.typography.sans,
                fontSize: '11px',
                fontWeight: 700,
                letterSpacing: '1.4px',
                color: tokens.colors.goldLight,
                textTransform: 'uppercase',
                margin: '0 0 20px 0',
              }}
            >
              Explorar
            </h4>
            <ul style={{ listStyle: 'none', padding: 0, margin: 0, display: 'flex', flexDirection: 'column', gap: '12px' }}>
              <li>
                <Link href="/#tours" style={{ color: tokens.colors.surface100, textDecoration: 'none', fontSize: '14.5px', fontFamily: tokens.typography.sans }}>
                  Tours
                </Link>
              </li>
              <li>
                <Link href="/#tours" style={{ color: tokens.colors.surface100, textDecoration: 'none', fontSize: '14.5px', fontFamily: tokens.typography.sans }}>
                  Playa
                </Link>
              </li>
              <li>
                <Link href="/#tours" style={{ color: tokens.colors.surface100, textDecoration: 'none', fontSize: '14.5px', fontFamily: tokens.typography.sans }}>
                  Isla
                </Link>
              </li>
              <li>
                <Link href="/#tours" style={{ color: tokens.colors.surface100, textDecoration: 'none', fontSize: '14.5px', fontFamily: tokens.typography.sans }}>
                  Montaña
                </Link>
              </li>
            </ul>
          </div>

          {/* Columna Cuenta */}
          <div>
            <h4
              style={{
                fontFamily: tokens.typography.sans,
                fontSize: '11px',
                fontWeight: 700,
                letterSpacing: '1.4px',
                color: tokens.colors.goldLight,
                textTransform: 'uppercase',
                margin: '0 0 20px 0',
              }}
            >
              Cuenta
            </h4>
            <ul style={{ listStyle: 'none', padding: 0, margin: 0, display: 'flex', flexDirection: 'column', gap: '12px' }}>
              <li>
                <Link href="/registro" style={{ color: tokens.colors.surface100, textDecoration: 'none', fontSize: '14.5px', fontFamily: tokens.typography.sans }}>
                  Crear cuenta
                </Link>
              </li>
              <li>
                <Link href="/iniciar-sesion" style={{ color: tokens.colors.surface100, textDecoration: 'none', fontSize: '14.5px', fontFamily: tokens.typography.sans }}>
                  Iniciar sesión
                </Link>
              </li>
              <li>
                <Link href="/registro/vendedor" style={{ color: tokens.colors.surface100, textDecoration: 'none', fontSize: '14.5px', fontFamily: tokens.typography.sans }}>
                  Vender con Andemar
                </Link>
              </li>
            </ul>
          </div>

          {/* Columna Andemar */}
          <div>
            <h4
              style={{
                fontFamily: tokens.typography.sans,
                fontSize: '11px',
                fontWeight: 700,
                letterSpacing: '1.4px',
                color: tokens.colors.goldLight,
                textTransform: 'uppercase',
                margin: '0 0 20px 0',
              }}
            >
              Andemar
            </h4>
            <ul style={{ listStyle: 'none', padding: 0, margin: 0, display: 'flex', flexDirection: 'column', gap: '12px' }}>
              <li>
                <Link href="/#como-funciona" style={{ color: tokens.colors.surface100, textDecoration: 'none', fontSize: '14.5px', fontFamily: tokens.typography.sans }}>
                  Cómo funciona
                </Link>
              </li>
              <li>
                <a href={LEGAL.whatsapp ? `https://wa.me/${LEGAL.whatsapp.replace(/\D/g, '')}` : '/terminos'} target={LEGAL.whatsapp ? '_blank' : undefined} rel="noopener noreferrer" style={{ color: tokens.colors.surface100, textDecoration: 'none', fontSize: '14.5px', fontFamily: tokens.typography.sans }}>
                  Contacto
                </a>
              </li>
              <li>
                <Link href="/terminos" style={{ color: tokens.colors.surface100, textDecoration: 'none', fontSize: '14.5px', fontFamily: tokens.typography.sans }}>
                  Términos y privacidad
                </Link>
              </li>
            </ul>
          </div>
        </div>

        {/* Línea divisoria */}
        <div
          style={{
            height: '1px',
            backgroundColor: tokens.colors.surface100,
            opacity: 0.16,
            marginBottom: '24px',
          }}
        />

        {/* Fila copyright */}
        <div
          style={{
            display: 'flex',
            flexWrap: 'wrap',
            justifyContent: 'space-between',
            alignItems: 'center',
            gap: '12px',
            fontFamily: tokens.typography.sans,
            fontSize: '13px',
            color: tokens.colors.mist,
          }}
        >
          <span>© 2026 Andemar. Todos los derechos reservados.</span>
          <nav aria-label="Documentos legales" style={{ display: 'flex', flexWrap: 'wrap', gap: '8px 20px' }}>
            {LEGAL_LINKS.map((l) => (
              <Link key={l.href} href={l.href} style={{ color: tokens.colors.mist, textDecoration: 'none' }}>
                {l.label}
              </Link>
            ))}
          </nav>
          <span>Hecho en Colombia</span>
        </div>
      </div>
    </footer>
  );
}
