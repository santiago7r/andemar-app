'use client';

import React, { useState } from 'react';
import tokens from '@/lib/tokens';
import Button from '@/components/Button';
import Input from '@/components/Input';
import Chip from '@/components/Chip';
import Badge360 from '@/components/Badge360';
import Badge from '@/components/Badge';
import TourCard from '@/components/TourCard';
import TourCoverIllustration from '@/components/TourCoverIllustration';
import Logo from '@/components/Logo';
import { Tour } from '@/lib/types';
import {
  User,
  Mail,
  Lock,
  Search,
  Eye,
  Check,
  Shield,
  Copy,
  Heart,
  Star,
  MapPin,
  ArrowRight,
  Compass,
} from 'lucide-react';

const sampleTours: Tour[] = [
  {
    id: 'tour-1',
    slug: 'parque-tayrona',
    title: 'Parque Tayrona · 3 días',
    category: 'playa',
    location: 'Playa y selva, Magdalena',
    price_cop: 450000,
    rating: 4.9,
    cover_color: '#0E7C90',
    video_360_url: 'https://example.com/tayrona-360.mp4',
    includes: ['Transporte ida y vuelta', 'Alojamiento 2 noches', 'Guía local'],
    description: 'Recorre senderos entre selva y mar, acampa bajo las palmeras.',
    commission_pct: 10,
    active: true,
    created_at: new Date().toISOString(),
  },
  {
    id: 'tour-2',
    slug: 'valle-del-cocora',
    title: 'Valle de Cocora · trekking',
    category: 'montana',
    location: 'Montaña, Eje Cafetero',
    price_cop: 95000,
    rating: 4.8,
    cover_color: '#1B4D3E',
    video_360_url: 'https://example.com/cocora-360.mp4',
    includes: ['Caminata ecológica', 'Almuerzo típico', 'Seguro de asistencia'],
    description: 'Camina entre las palmas de cera más altas del mundo.',
    commission_pct: 10,
    active: true,
    created_at: new Date().toISOString(),
  },
  {
    id: 'tour-3',
    slug: 'islas-del-rosario',
    title: 'Islas del Rosario · día completo',
    category: 'isla',
    location: 'Isla, Cartagena',
    price_cop: 180000,
    rating: 4.8,
    cover_color: '#0E7C90',
    video_360_url: 'https://example.com/rosario-360.mp4',
    includes: ['Lancha rápida ida y vuelta', 'Snorkel guiado', 'Almuerzo caribeño'],
    description: 'Aguas cristalinas y corales a 45 minutos de Cartagena.',
    commission_pct: 12,
    active: true,
    created_at: new Date().toISOString(),
  },
];

export default function DevComponentsPage() {
  const [activeCategory, setActiveCategory] = useState<'todos' | 'playa' | 'isla' | 'montana'>('todos');
  const [textValue, setTextValue] = useState('camila@correo.com');
  const [passwordValue, setPasswordValue] = useState('password123');

  return (
    <div style={{ backgroundColor: tokens.colors.surface100, minHeight: '100vh', padding: '60px 24px' }}>
      <div style={{ maxWidth: '1200px', margin: '0 auto' }}>
        {/* Cabecera Guía de Estilo */}
        <div style={{ marginBottom: '40px' }}>
          <Logo size="lg" asLink={false} />
          <h1
            style={{
              fontFamily: tokens.typography.display,
              fontSize: '56px',
              lineHeight: '58px',
              color: tokens.colors.brandDark,
              marginTop: '24px',
              marginBottom: '16px',
            }}
          >
            Guía de estilo
          </h1>
          <p style={{ fontSize: '17px', color: tokens.colors.muted, maxWidth: '800px', lineHeight: '26px' }}>
            Colores, tipografía y componentes de la app y la web de Andemar. Los valores base vienen de{' '}
            <code style={{ background: tokens.colors.surface200, padding: '2px 6px', borderRadius: 4 }}>
              tokens.json
            </code>
            ; los derivados salen de ellos y se usan en toda la interfaz.
          </p>
        </div>

        <hr style={{ border: 'none', borderTop: `1px solid ${tokens.colors.sand}`, margin: '48px 0' }} />

        {/* 1. SECCIÓN COLOR */}
        <section style={{ marginBottom: '64px' }}>
          <span style={{ fontSize: '12px', fontWeight: 700, letterSpacing: '1.6px', color: tokens.colors.coralInk }}>
            COLOR
          </span>
          <h2 style={{ fontFamily: tokens.typography.display, fontSize: '30px', color: tokens.colors.brandDark, margin: '8px 0 12px 0' }}>
            Paleta de marca y derivados
          </h2>
          <p style={{ fontSize: '14.5px', color: tokens.colors.muted, marginBottom: '32px' }}>
            Ocho colores de marca y nueve derivados para interfaz. Verde montaña y mar Caribe llevan la marca; coral y dorado acentúan.
          </p>

          <h3 style={{ fontSize: '13px', fontWeight: 700, letterSpacing: '1px', color: tokens.colors.muted, marginBottom: '16px' }}>
            COLORES DE MARCA
          </h3>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(130px, 1fr))', gap: '16px', marginBottom: '32px' }}>
            {[
              { name: 'surface-100', hex: '#FBF8F3', usage: 'Fondo de pantallas', border: true },
              { name: 'surface-200', hex: '#F1E9D8', usage: 'Tarjetas y paneles', border: true },
              { name: 'ink', hex: '#1E2A24', usage: 'Texto principal' },
              { name: 'muted', hex: '#4A5A52', usage: 'Texto secundario' },
              { name: 'brand', hex: '#0E7C90', usage: 'Botón principal y enlaces' },
              { name: 'brand-dark', hex: '#1B4D3E', usage: 'Títulos y fondos oscuros' },
              { name: 'accent', hex: '#FF6B4A', usage: 'Botón secundario (fondo)' },
              { name: 'accent-gold', hex: '#D9A441', usage: 'Calificación e insignia 360°' },
            ].map((c) => (
              <div key={c.name}>
                <div
                  style={{
                    backgroundColor: c.hex,
                    height: '80px',
                    borderRadius: '16px',
                    border: c.border ? `1px solid ${tokens.colors.sand}` : 'none',
                    marginBottom: '10px',
                  }}
                />
                <div style={{ fontSize: '13.5px', fontWeight: 600, color: tokens.colors.ink }}>{c.name}</div>
                <div style={{ fontSize: '12px', color: tokens.colors.muted }}>{c.hex}</div>
                <div style={{ fontSize: '11.5px', color: tokens.colors.muted, marginTop: '2px' }}>{c.usage}</div>
              </div>
            ))}
          </div>

          <h3 style={{ fontSize: '13px', fontWeight: 700, letterSpacing: '1px', color: tokens.colors.muted, marginBottom: '16px' }}>
            DERIVADOS PARA INTERFAZ
          </h3>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(120px, 1fr))', gap: '16px', marginBottom: '32px' }}>
            {[
              { name: 'sand', hex: '#E3D7BE', usage: 'Bordes de tarjetas' },
              { name: 'faint', hex: '#6B7872', usage: 'Placeholders e íconos' },
              { name: 'brand-tint', hex: '#E3F1F3', usage: 'Fondo suave marca' },
              { name: 'gold-tint', hex: '#F7EBCD', usage: 'Estado pendiente' },
              { name: 'coral-tint', hex: '#FFE8E0', usage: 'Estado cancelada' },
              { name: 'coral-ink', hex: '#C73E1D', usage: 'Precios y texto coral' },
              { name: 'coral-deep', hex: '#A8330F', usage: 'Texto sobre coral-tint' },
              { name: 'gold-light', hex: '#E8C57F', usage: 'Dorado sobre verde' },
              { name: 'mist', hex: '#BFD3CB', usage: 'Texto claro sobre verde' },
            ].map((c) => (
              <div key={c.name}>
                <div
                  style={{
                    backgroundColor: c.hex,
                    height: '80px',
                    borderRadius: '16px',
                    border: `1px solid ${tokens.colors.sand}`,
                    marginBottom: '10px',
                  }}
                />
                <div style={{ fontSize: '13.5px', fontWeight: 600, color: tokens.colors.ink }}>{c.name}</div>
                <div style={{ fontSize: '12px', color: tokens.colors.muted }}>{c.hex}</div>
                <div style={{ fontSize: '11.5px', color: tokens.colors.muted, marginTop: '2px' }}>{c.usage}</div>
              </div>
            ))}
          </div>

          {/* Nota de Contraste AA */}
          <div
            style={{
              backgroundColor: tokens.colors.brandTint,
              borderRadius: '16px',
              padding: '20px 24px',
              display: 'flex',
              gap: '16px',
              alignItems: 'flex-start',
            }}
          >
            <Shield size={24} color={tokens.colors.brandDark} strokeWidth={2} style={{ flexShrink: 0, marginTop: '2px' }} />
            <div>
              <div style={{ fontSize: '15px', fontWeight: 600, color: tokens.colors.brandDark, marginBottom: '4px' }}>
                Contraste AA verificado
              </div>
              <div style={{ fontSize: '13px', color: tokens.colors.ink, lineHeight: '20px' }}>
                coral-ink sobre crema 4,8:1 · crema sobre brand 4,6:1 · ink sobre coral 5,3:1 · mist sobre verde 6,2:1. El coral #FF6B4A solo va como fondo (con texto ink) o como adorno, nunca como texto sobre crema.
              </div>
            </div>
          </div>
        </section>

        <hr style={{ border: 'none', borderTop: `1px solid ${tokens.colors.sand}`, margin: '48px 0' }} />

        {/* 2. SECCIÓN TIPOGRAFÍA */}
        <section style={{ marginBottom: '64px' }}>
          <span style={{ fontSize: '12px', fontWeight: 700, letterSpacing: '1.6px', color: tokens.colors.coralInk }}>
            TIPOGRAFÍA
          </span>
          <h2 style={{ fontFamily: tokens.typography.display, fontSize: '30px', color: tokens.colors.brandDark, margin: '8px 0 12px 0' }}>
            Fraunces y Inter
          </h2>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: '40px', marginTop: '24px' }}>
            <div>
              <h4 style={{ fontSize: '12px', fontWeight: 700, letterSpacing: '1px', color: tokens.colors.muted, marginBottom: '16px' }}>
                FRAUNCES · SEMIBOLD 600 · DISPLAY
              </h4>
              <div style={{ marginBottom: '24px' }}>
                <div style={{ fontFamily: tokens.typography.display, fontSize: '56px', lineHeight: '58px', color: tokens.colors.brandDark }}>
                  El Caribe y los Andes
                </div>
                <div style={{ fontSize: '12px', color: tokens.colors.muted, marginTop: '4px' }}>hero · 56 / 58 px</div>
              </div>
              <div style={{ marginBottom: '24px' }}>
                <div style={{ fontFamily: tokens.typography.display, fontSize: '40px', lineHeight: '46px', color: tokens.colors.brandDark }}>
                  El Caribe y los Andes
                </div>
                <div style={{ fontSize: '12px', color: tokens.colors.muted, marginTop: '4px' }}>h1 · 40 / 46 px</div>
              </div>
              <div>
                <div style={{ fontFamily: tokens.typography.display, fontSize: '28px', lineHeight: '34px', color: tokens.colors.brandDark }}>
                  El Caribe y los Andes
                </div>
                <div style={{ fontSize: '12px', color: tokens.colors.muted, marginTop: '4px' }}>h2 · 28 / 34 px</div>
              </div>
            </div>

            <div>
              <h4 style={{ fontSize: '12px', fontWeight: 700, letterSpacing: '1px', color: tokens.colors.muted, marginBottom: '16px' }}>
                INTER · TEXTO E INTERFAZ
              </h4>
              <div style={{ marginBottom: '16px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span style={{ fontSize: '16px', color: tokens.colors.ink }}>Reserva tours con video en 360°.</span>
                <span style={{ fontSize: '12px', color: tokens.colors.muted }}>body · 16 / 24 · Regular</span>
              </div>
              <div style={{ marginBottom: '16px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span style={{ fontSize: '13px', color: tokens.colors.muted }}>Playa y selva, Magdalena</span>
                <span style={{ fontSize: '12px', color: tokens.colors.muted }}>small · 13 / 18 · Regular</span>
              </div>
              <div style={{ marginBottom: '16px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span style={{ fontSize: '12px', fontWeight: 600, color: tokens.colors.ink }}>Nombre completo</span>
                <span style={{ fontSize: '12px', color: tokens.colors.muted }}>label · 12 / 16 · SemiBold</span>
              </div>
              <div style={{ marginBottom: '16px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span style={{ fontSize: '16px', fontWeight: 600, color: tokens.colors.ink }}>Reservar ahora</span>
                <span style={{ fontSize: '12px', color: tokens.colors.muted }}>botón · 16 · SemiBold</span>
              </div>
              <div style={{ marginBottom: '16px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span style={{ fontSize: '12px', fontWeight: 700, letterSpacing: '1.6px', color: tokens.colors.coralInk }}>
                  TOURS DISPONIBLES
                </span>
                <span style={{ fontSize: '12px', color: tokens.colors.muted }}>antetítulo · 12 · Bold · +1,6</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span style={{ fontSize: '24px', fontWeight: 700, color: tokens.colors.coralInk }}>$450.000</span>
                <span style={{ fontSize: '12px', color: tokens.colors.muted }}>precio · 24 · Bold · coral-ink</span>
              </div>
            </div>
          </div>
        </section>

        <hr style={{ border: 'none', borderTop: `1px solid ${tokens.colors.sand}`, margin: '48px 0' }} />

        {/* 3. SECCIÓN BOTONES */}
        <section style={{ marginBottom: '64px' }}>
          <span style={{ fontSize: '12px', fontWeight: 700, letterSpacing: '1.6px', color: tokens.colors.coralInk }}>
            COMPONENTES
          </span>
          <h2 style={{ fontFamily: tokens.typography.display, fontSize: '30px', color: tokens.colors.brandDark, margin: '8px 0 12px 0' }}>
            Botones
          </h2>
          <p style={{ fontSize: '14.5px', color: tokens.colors.muted, marginBottom: '24px' }}>
            Pastilla completa (radius-lg 28). Alto 56 en web, 54 en app y 44 en barras de navegación.
          </p>

          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '16px', alignItems: 'center', marginBottom: '24px' }}>
            <div>
              <Button variant="primary">Reservar ahora</Button>
              <div style={{ fontSize: '12px', color: tokens.colors.muted, marginTop: '6px', textAlign: 'center' }}>Primario</div>
            </div>

            <div>
              <Button variant="secondary" icon={<Compass size={20} strokeWidth={2} />}>
                Ver en 360°
              </Button>
              <div style={{ fontSize: '12px', color: tokens.colors.muted, marginTop: '6px', textAlign: 'center' }}>Secundario (coral)</div>
            </div>

            <div>
              <Button variant="outline">Crear cuenta</Button>
              <div style={{ fontSize: '12px', color: tokens.colors.muted, marginTop: '6px', textAlign: 'center' }}>Contorno</div>
            </div>

            <div>
              <Button variant="soft" icon={<Copy size={18} strokeWidth={2} />}>
                Copiar
              </Button>
              <div style={{ fontSize: '12px', color: tokens.colors.muted, marginTop: '6px', textAlign: 'center' }}>Suave</div>
            </div>

            <div>
              <Button variant="dark">Ir al panel</Button>
              <div style={{ fontSize: '12px', color: tokens.colors.muted, marginTop: '6px', textAlign: 'center' }}>Oscuro</div>
            </div>

            <div>
              <Button variant="primary" size="sm">
                Crear cuenta (44px)
              </Button>
              <div style={{ fontSize: '12px', color: tokens.colors.muted, marginTop: '6px', textAlign: 'center' }}>Nav / Pequeño</div>
            </div>
          </div>

          {/* Botones sobre verde oscuro */}
          <div
            style={{
              backgroundColor: tokens.colors.brandDark,
              borderRadius: '24px',
              padding: '24px 32px',
              display: 'flex',
              flexWrap: 'wrap',
              gap: '20px',
              alignItems: 'center',
              justifyContent: 'space-between',
            }}
          >
            <div style={{ display: 'flex', gap: '16px', flexWrap: 'wrap' }}>
              <Button variant="light">Soy viajero</Button>
              <Button variant="outline-light">Iniciar sesión</Button>
              <Button variant="secondary">Quiero ser vendedor</Button>
            </div>
            <span style={{ fontSize: '11px', fontWeight: 700, letterSpacing: '1.4px', color: tokens.colors.mist }}>
              SOBRE VERDE MONTAÑA
            </span>
          </div>
        </section>

        <hr style={{ border: 'none', borderTop: `1px solid ${tokens.colors.sand}`, margin: '48px 0' }} />

        {/* 4. CHIPS E INSIGNIAS */}
        <section style={{ marginBottom: '64px' }}>
          <span style={{ fontSize: '12px', fontWeight: 700, letterSpacing: '1.6px', color: tokens.colors.coralInk }}>
            COMPONENTES
          </span>
          <h2 style={{ fontFamily: tokens.typography.display, fontSize: '30px', color: tokens.colors.brandDark, margin: '8px 0 12px 0' }}>
            Chips e insignias
          </h2>
          <p style={{ fontSize: '14.5px', color: tokens.colors.muted, marginBottom: '24px' }}>
            Chips para filtros (radius-sm 8). Insignias para categoría, estado y el sello 360°.
          </p>

          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '32px', alignItems: 'center' }}>
            <div>
              <div style={{ display: 'flex', gap: '8px' }}>
                <Chip active={activeCategory === 'todos'} onClick={() => setActiveCategory('todos')}>
                  Todos
                </Chip>
                <Chip active={activeCategory === 'playa'} onClick={() => setActiveCategory('playa')}>
                  Playa
                </Chip>
                <Chip active={activeCategory === 'isla'} onClick={() => setActiveCategory('isla')}>
                  Isla
                </Chip>
                <Chip active={activeCategory === 'montana'} onClick={() => setActiveCategory('montana')}>
                  Montaña
                </Chip>
              </div>
              <div style={{ fontSize: '12px', color: tokens.colors.muted, marginTop: '8px' }}>
                Chips activos e inactivos (click para probar)
              </div>
            </div>

            <div>
              <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
                <Badge360 />
                <Badge variant="category">PLAYA</Badge>
                <Badge variant="confirmed">Confirmada</Badge>
                <Badge variant="pending">Pendiente</Badge>
                <Badge variant="cancelled">Cancelada</Badge>
                <Badge variant="seller">VENDEDOR</Badge>
              </div>
              <div style={{ fontSize: '12px', color: tokens.colors.muted, marginTop: '8px' }}>
                Sello 360° · categoría · estados de reserva · rol
              </div>
            </div>
          </div>
        </section>

        <hr style={{ border: 'none', borderTop: `1px solid ${tokens.colors.sand}`, margin: '48px 0' }} />

        {/* 5. CAMPOS DE FORMULARIO */}
        <section style={{ marginBottom: '64px' }}>
          <span style={{ fontSize: '12px', fontWeight: 700, letterSpacing: '1.6px', color: tokens.colors.coralInk }}>
            COMPONENTES
          </span>
          <h2 style={{ fontFamily: tokens.typography.display, fontSize: '30px', color: tokens.colors.brandDark, margin: '8px 0 12px 0' }}>
            Campos de formulario
          </h2>
          <p style={{ fontSize: '14.5px', color: tokens.colors.muted, marginBottom: '24px' }}>
            Caja blanca con borde sand, radius-md 16. El estado enfocado usa brand a 2 px.
          </p>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: '20px' }}>
            <div>
              <Input label="Predeterminado" placeholder="Ej. Camila Rojas" icon={<User size={18} strokeWidth={1.8} />} />
            </div>

            <div>
              <Input
                label="Con valor"
                value={textValue}
                onChange={(e) => setTextValue(e.target.value)}
                icon={<Mail size={18} strokeWidth={1.8} />}
              />
            </div>

            <div>
              <Input
                label="Contraseña"
                type="password"
                value={passwordValue}
                onChange={(e) => setPasswordValue(e.target.value)}
                icon={<Lock size={18} strokeWidth={1.8} />}
              />
            </div>

            <div>
              <Input
                label="Con error"
                value="código-inválido"
                error="El código de referido no existe"
                icon={<Shield size={18} strokeWidth={1.8} />}
              />
            </div>
          </div>
        </section>

        <hr style={{ border: 'none', borderTop: `1px solid ${tokens.colors.sand}`, margin: '48px 0' }} />

        {/* 6. PORTADAS Y TOURCARD */}
        <section style={{ marginBottom: '64px' }}>
          <span style={{ fontSize: '12px', fontWeight: 700, letterSpacing: '1.6px', color: tokens.colors.coralInk }}>
            COMPONENTES Y TARJETAS
          </span>
          <h2 style={{ fontFamily: tokens.typography.display, fontSize: '30px', color: tokens.colors.brandDark, margin: '8px 0 12px 0' }}>
            TourCards (Playa, Montaña, Isla)
          </h2>
          <p style={{ fontSize: '14.5px', color: tokens.colors.muted, marginBottom: '28px' }}>
            Tarjetas con portada vectorial según categoría (o foto si existe), precio formateado en pesos colombianos e interacciones.
          </p>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(340px, 1fr))', gap: '28px' }}>
            {sampleTours.map((tour) => (
              <TourCard key={tour.id} tour={tour} />
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}
