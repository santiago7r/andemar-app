'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { supabase } from '@/lib/supabase';
import type { Profile } from '@/lib/types';
import tokens from '@/lib/tokens';
import { LogOut } from 'lucide-react';
import Logo from './Logo';
import { isStaff } from '@/lib/roles';

// Perfil de ejemplo para /dev/panel-vendedor (solo desarrollo): permite ver la barra de vendedor sin iniciar sesión.
const DEV_PREVIEW_SELLER: Profile = {
  id: 'demo-seller',
  full_name: 'Andrés Mora',
  role: 'seller',
  referral_code: 'K7M2X9QA',
  is_admin: false,
  created_at: '2026-11-01T00:00:00Z',
};

function NavLink({ href, label, active }: { href: string; label: string; active: boolean }) {
  return (
    <div style={{ position: 'relative', display: 'inline-flex', flexDirection: 'column' }}>
      <Link
        href={href}
        style={{
          fontFamily: tokens.typography.sans,
          fontSize: '15px',
          lineHeight: '20px',
          fontWeight: active ? 600 : 500,
          color: active ? tokens.colors.brandDark : tokens.colors.muted,
          textDecoration: 'none',
          padding: '6px 0',
        }}
      >
        {label}
      </Link>
      {active && (
        <div
          style={{
            position: 'absolute',
            bottom: '-11px',
            left: 0,
            width: '100%',
            height: '3px',
            backgroundColor: tokens.colors.accent,
            borderRadius: '1.5px',
          }}
        />
      )}
    </div>
  );
}

function initialsOf(fullName: string): string {
  return fullName
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? '')
    .join('');
}

export default function AuthNav() {
  const router = useRouter();
  const pathname = usePathname();
  const [profile, setProfile] = useState<Profile | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadUser(userId: string | undefined) {
      if (!userId) {
        setProfile(null);
        setLoading(false);
        return;
      }
      const { data } = await supabase
        .from('profiles')
        .select('*')
        .eq('id', userId)
        .maybeSingle();

      setProfile((data as Profile | null) ?? null);
      setLoading(false);
    }

    supabase.auth.getSession().then(({ data }) => {
      loadUser(data.session?.user.id);
    });

    const { data: sub } = supabase.auth.onAuthStateChange((_event, session) => {
      loadUser(session?.user?.id);
    });

    return () => sub.subscription.unsubscribe();
  }, []);

  async function handleSignOut() {
    await supabase.auth.signOut();
    setProfile(null);
    router.replace('/');
  }

  // Registro e inicio de sesión (W4–W6): pantalla dividida a todo lo alto, sin barra; el logo va en el panel verde.
  // El visor 360° de la app (/visor/[id]) ocupa toda la pantalla, sin barra de navegación
  if (pathname?.startsWith('/visor/')) {
    return null;
  }

  if (pathname === '/registro/viajero' || pathname === '/registro/vendedor' || pathname === '/iniciar-sesion') {
    return null;
  }

  // Elegir rol (W3): barra simplificada, solo logo e "Iniciar sesión" (no tiene sentido "Crear cuenta").
  if (pathname === '/registro' || pathname === '/elegir-rol') {
    return (
      <header
        style={{
          width: '100%',
          backgroundColor: tokens.colors.surface100,
          borderBottom: `1px solid ${tokens.colors.surface200}`,
        }}
      >
        <div
          style={{
            maxWidth: '1248px',
            margin: '0 auto',
            padding: '0 24px',
            height: '76px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: '16px',
          }}
        >
          <Logo />
          <div style={{ display: 'flex', alignItems: 'center', gap: '20px' }}>
            <span
              className="nav-login"
              style={{ fontFamily: tokens.typography.sans, fontSize: '14px', color: tokens.colors.muted }}
            >
              ¿Ya tienes cuenta?
            </span>
            <Link
              href="/iniciar-sesion"
              style={{
                height: '44px',
                padding: '0 34px',
                borderRadius: '22px',
                border: `1.5px solid ${tokens.colors.brandDark}`,
                display: 'inline-flex',
                alignItems: 'center',
                fontFamily: tokens.typography.sans,
                fontSize: '15px',
                fontWeight: 600,
                color: tokens.colors.brandDark,
                textDecoration: 'none',
                whiteSpace: 'nowrap',
              }}
            >
              Iniciar sesión
            </Link>
          </div>
        </div>
      </header>
    );
  }

  const isHome = pathname === '/';
  const isTours = isHome || pathname?.startsWith('/tours');
  const isSellerPreview = process.env.NODE_ENV !== 'production' && pathname === '/dev/panel-vendedor';
  const viewer = isSellerPreview ? DEV_PREVIEW_SELLER : profile;
  const viewerLoading = isSellerPreview ? false : loading;
  const isSeller = viewer?.role === 'seller';
  // Admin y God solo administran: no ven "Mis reservas" ni el panel de vendedor
  const viewerIsStaff = isStaff(viewer?.role);
  const isPanel = pathname === '/panel-vendedor' || isSellerPreview;

  return (
    <header
      style={{
        width: '100%',
        backgroundColor: tokens.colors.surface100,
        borderBottom: `1px solid ${tokens.colors.surface200}`,
        position: 'sticky',
        top: 0,
        zIndex: 50,
      }}
    >
      <div
        style={{
          maxWidth: '1248px',
          margin: '0 auto',
          padding: '0 24px',
          height: '76px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
        }}
      >
        {/* Izquierda: Logo y Enlaces */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '48px' }}>
          <div className="nav-logo" style={{ flexShrink: 0 }}>
            <Logo />
          </div>

          {isSeller ? (
            <nav className="nav-links" style={{ alignItems: 'center', gap: '36px' }}>
              <NavLink href="/panel-vendedor" label="Panel" active={isPanel} />
              <NavLink href="/" label="Tours" active={!isPanel && Boolean(isTours)} />
            </nav>
          ) : (
            <nav
              className="nav-links"
              style={{
                alignItems: 'center',
                gap: '36px',
              }}
            >
              <div style={{ position: 'relative', display: 'inline-flex', flexDirection: 'column' }}>
                <Link
                  href="/"
                  style={{
                    fontFamily: tokens.typography.sans,
                    fontSize: '15px',
                    fontWeight: 600,
                    color: tokens.colors.brandDark,
                    textDecoration: 'none',
                    padding: '6px 0',
                  }}
                >
                  Tours
                </Link>
                {isTours && (
                  <div
                    style={{
                      position: 'absolute',
                      bottom: '-12px',
                      left: 0,
                      width: '100%',
                      height: '3px',
                      backgroundColor: tokens.colors.accent,
                      borderRadius: '1.5px',
                    }}
                  />
                )}
              </div>

              <Link
                href="/#como-funciona"
                style={{
                  fontFamily: tokens.typography.sans,
                  fontSize: '15px',
                  fontWeight: 500,
                  color: tokens.colors.muted,
                  textDecoration: 'none',
                }}
              >
                Cómo funciona
              </Link>

              <Link
                href="/#vendedores"
                style={{
                  fontFamily: tokens.typography.sans,
                  fontSize: '15px',
                  fontWeight: 500,
                  color: tokens.colors.muted,
                  textDecoration: 'none',
                }}
              >
                Vender con Andemar
              </Link>
            </nav>
          )}
        </div>

        {/* Derecha: Acciones de usuario */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '24px' }}>
          {viewerLoading ? null : viewer ? (
            <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
              {viewerIsStaff && (
                <Link
                  href="/admin"
                  style={{
                    fontFamily: tokens.typography.sans,
                    fontSize: '14px',
                    fontWeight: 600,
                    color: tokens.colors.brandDark,
                    textDecoration: 'none',
                  }}
                >
                  Admin
                </Link>
              )}

              {isSeller || viewerIsStaff ? null : (
                <Link
                  href="/mis-reservas"
                  style={{
                    fontFamily: tokens.typography.sans,
                    fontSize: '14px',
                    fontWeight: 600,
                    color: tokens.colors.brand,
                    backgroundColor: tokens.colors.brandTint,
                    padding: '8px 16px',
                    borderRadius: '20px',
                    textDecoration: 'none',
                  }}
                >
                  🎒 Mis Reservas
                </Link>
              )}

              <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                <span
                  aria-hidden="true"
                  style={{
                    width: '36px',
                    height: '36px',
                    borderRadius: '50%',
                    backgroundColor: tokens.colors.brand,
                    color: tokens.colors.surface100,
                    display: 'inline-flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    fontFamily: tokens.typography.sans,
                    fontSize: '15px',
                    fontWeight: 700,
                  }}
                >
                  {initialsOf(viewer.full_name)}
                </span>
                <span
                  className="nav-login"
                  style={{
                    fontFamily: tokens.typography.sans,
                    fontSize: '15px',
                    fontWeight: 600,
                    color: tokens.colors.ink,
                  }}
                >
                  {viewer.full_name.split(' ')[0]}
                </span>
              </div>

              <span aria-hidden="true" style={{ width: '1px', height: '24px', backgroundColor: tokens.colors.sand, margin: '0 4px' }} />

              <button
                type="button"
                onClick={handleSignOut}
                style={{
                  background: 'none',
                  border: 'none',
                  color: tokens.colors.muted,
                  fontFamily: tokens.typography.sans,
                  fontSize: '14px',
                  fontWeight: 600,
                  cursor: 'pointer',
                  padding: 0,
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '8px',
                }}
              >
                Salir
                <LogOut size={18} strokeWidth={2} />
              </button>
            </div>
          ) : (
            <div style={{ display: 'flex', alignItems: 'center', gap: '20px' }}>
              <Link
                href="/iniciar-sesion"
                className="nav-login"
                style={{
                  fontFamily: tokens.typography.sans,
                  fontSize: '15px',
                  fontWeight: 600,
                  color: tokens.colors.brandDark,
                  textDecoration: 'none',
                }}
              >
                Iniciar sesión
              </Link>

              <Link
                href="/registro"
                style={{
                  fontFamily: tokens.typography.sans,
                  fontSize: '15px',
                  fontWeight: 600,
                  color: tokens.colors.surface100,
                  backgroundColor: tokens.colors.brand,
                  padding: '11px 24px',
                  borderRadius: '22px',
                  textDecoration: 'none',
                  display: 'inline-flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  transition: 'opacity 0.15s ease',
                }}
              >
                Crear cuenta
              </Link>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
