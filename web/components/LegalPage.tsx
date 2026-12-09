import type { ReactNode } from 'react';
import Link from 'next/link';
import tokens from '@/lib/tokens';
import { LEGAL, isLegalDraft, missingLegalFields } from '@/lib/legal';
import Footer from './Footer';

export const LEGAL_DOCS = [
  { href: '/terminos', label: 'Términos y condiciones' },
  { href: '/privacidad', label: 'Tratamiento de datos' },
  { href: '/cancelaciones', label: 'Cancelaciones' },
] as const;

const c = tokens.colors;
const sans = tokens.typography.sans;
const display = tokens.typography.display;

// Documento legal: columna de lectura de 760 px con el índice de los tres documentos arriba
export default function LegalPage({ current, title, intro, children }: { current: string; title: string; intro: string; children: ReactNode }) {
  const missing = missingLegalFields();
  return (
    <>
      <main style={{ maxWidth: 808, margin: '0 auto', padding: '48px 24px 0' }}>
        <nav aria-label="Documentos legales" style={{ display: 'flex', flexWrap: 'wrap', gap: 8, marginBottom: 32 }}>
          {LEGAL_DOCS.map((d) => {
            const active = d.href === current;
            return (
              <Link
                key={d.href}
                href={d.href}
                aria-current={active ? 'page' : undefined}
                style={{
                  height: 36,
                  padding: '0 14px',
                  display: 'inline-flex',
                  alignItems: 'center',
                  borderRadius: 8,
                  fontFamily: sans,
                  fontSize: 13.5,
                  fontWeight: 600,
                  textDecoration: 'none',
                  backgroundColor: active ? c.brandDark : c.surface200,
                  color: active ? c.surface100 : c.ink,
                }}
              >
                {d.label}
              </Link>
            );
          })}
        </nav>

        {isLegalDraft() && (
          <div
            role="note"
            style={{ backgroundColor: c.goldTint, color: '#5C3F06', borderRadius: 16, padding: '16px', marginBottom: 32, fontFamily: sans, fontSize: 13, lineHeight: '18px' }}
          >
            <strong style={{ fontWeight: 600 }}>Borrador.</strong> Este documento aún no está vigente:{' '}
            {missing.length > 0 ? `faltan ${missing.join(', ')}.` : 'el NIT, el RNT y la dirección son datos de prueba.'}
          </div>
        )}

        <p style={{ fontFamily: sans, fontSize: 12, lineHeight: '16px', fontWeight: 700, letterSpacing: 1.6, textTransform: 'uppercase', color: c.coralInk, margin: '0 0 8px' }}>
          Legal
        </p>
        <h1 style={{ fontFamily: display, fontWeight: 600, fontSize: 40, lineHeight: '46px', color: c.brandDark, margin: '0 0 16px' }}>{title}</h1>
        <p style={{ fontFamily: sans, fontSize: 16, lineHeight: '24px', color: c.muted, margin: '0 0 8px' }}>{intro}</p>
        <p style={{ fontFamily: sans, fontSize: 13, lineHeight: '18px', color: c.faint, margin: '0 0 48px' }}>Vigente desde el {LEGAL.vigenteDesde}.</p>

        <div className="legal-doc">{children}</div>
      </main>
      <Footer />
    </>
  );
}

export function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section style={{ marginBottom: 32 }}>
      <h2 style={{ fontFamily: display, fontWeight: 600, fontSize: 24, lineHeight: '28px', color: c.brandDark, margin: '0 0 16px' }}>{title}</h2>
      {children}
    </section>
  );
}
