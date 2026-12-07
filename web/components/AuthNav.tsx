'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { supabase } from '@/lib/supabase';
import type { Profile } from '@/lib/types';
import tokens from '@/lib/tokens';
import Logo from './Logo';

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
        </div>

        {/* Derecha: Acciones de usuario */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '24px' }}>
          {loading ? null : profile ? (
            <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
              {profile.is_admin && (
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

              {profile.role === 'seller' ? (
                <Link
                  href="/panel-vendedor"
                  style={{
                    fontFamily: tokens.typography.sans,
                    fontSize: '14px',
                    fontWeight: 600,
                    color: tokens.colors.brandDark,
                    backgroundColor: tokens.colors.goldTint,
                    padding: '8px 16px',
                    borderRadius: '20px',
                    textDecoration: 'none',
                  }}
                >
                  💼 Panel Vendedor
                </Link>
              ) : (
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

              <span
                style={{
                  fontFamily: tokens.typography.sans,
                  fontSize: '14px',
                  fontWeight: 600,
                  color: tokens.colors.ink,
                }}
              >
                {profile.full_name.split(' ')[0]}
              </span>

              <button
                type="button"
                onClick={handleSignOut}
                style={{
                  background: 'none',
                  border: 'none',
                  color: tokens.colors.muted,
                  fontFamily: tokens.typography.sans,
                  fontSize: '14px',
                  fontWeight: 500,
                  cursor: 'pointer',
                  padding: '4px 8px',
                }}
              >
                Salir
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
