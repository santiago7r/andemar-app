'use client';

import React, { useState, type FormEvent } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { User, Mail, Lock, Eye, EyeOff, Compass, Percent, Link2, TrendingUp } from 'lucide-react';
import tokens from '@/lib/tokens';
import { supabase } from '@/lib/supabase';
import AuthSplitShell from '@/components/AuthSplitShell';

export default function RegistroVendedorPage() {
  const router = useRouter();
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    if (!fullName.trim() || !email.trim() || !password) {
      setError('Por favor completa todos los campos.');
      return;
    }
    if (password.length < 6) {
      setError('La contraseña debe tener al menos 6 caracteres.');
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const res = await fetch('/api/auth/registro', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          fullName: fullName.trim(),
          email: email.trim().toLowerCase(),
          password,
          role: 'seller',
        }),
      });

      const data = await res.json().catch(() => ({}));

      if (!res.ok || data.error) {
        setError(data.error ?? 'Hubo un error al crear la cuenta. Intenta nuevamente.');
        setLoading(false);
        return;
      }

      const { error: signInError } = await supabase.auth.signInWithPassword({
        email: email.trim().toLowerCase(),
        password,
      });

      if (signInError) {
        router.replace('/iniciar-sesion');
        return;
      }

      router.replace('/panel-vendedor');
    } catch (err: unknown) {
      console.error(err);
      setError('Error de conexión. Intenta de nuevo.');
      setLoading(false);
    }
  }

  return (
    <AuthSplitShell
      headline={
        <>
          Convierte tus
          {' '}<br />
          recomendaciones en
          {' '}<br />
          comisión.
        </>
      }
      subtitle="Comparte tu código y sigue cada reserva y cada comisión desde tu panel."
      sideBadge="seller"
      topRightPrompt="¿Ya tienes cuenta?"
      topRightAction="Inicia sesión"
      topRightHref="/iniciar-sesion"
    >
      {/* Selector de rol (Vendedor activo) */}
      <div
        style={{
          width: '100%',
          height: '48px',
          borderRadius: '24px',
          backgroundColor: tokens.colors.surface200,
          display: 'flex',
          padding: '4px',
          marginBottom: '35px',
        }}
      >
        <Link
          href="/registro/viajero"
          style={{
            flex: 1,
            borderRadius: '20px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: '8px',
            color: tokens.colors.muted,
            fontFamily: tokens.typography.sans,
            fontSize: '14px',
            fontWeight: 500,
            textDecoration: 'none',
          }}
        >
          <Compass size={18} />
          <span>Viajero</span>
        </Link>

        <div
          style={{
            flex: 1,
            borderRadius: '20px',
            backgroundColor: tokens.colors.brandDark,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: '8px',
            color: tokens.colors.surface100,
            fontFamily: tokens.typography.sans,
            fontSize: '14px',
            fontWeight: 600,
          }}
        >
          <Percent size={18} />
          <span>Vendedor</span>
        </div>
      </div>

      {/* Título de la pantalla */}
      <h2
        style={{
          fontFamily: tokens.typography.display,
          fontSize: '34px',
          fontWeight: 600,
          color: tokens.colors.brandDark,
          lineHeight: '40px',
          margin: '0 0 6px 0',
        }}
      >
        Vende y gana comisión
      </h2>

      <p
        style={{
          fontFamily: tokens.typography.sans,
          fontSize: '15px',
          color: tokens.colors.muted,
          margin: '0 0 18px 0',
          lineHeight: '23px',
        }}
      >
        Comparte tu código y recibe un porcentaje de cada reserva confirmada.
      </p>

      {/* Formulario */}
      <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
        {/* Campo Nombre completo */}
        <div>
          <label
            htmlFor="seller_fullname"
            style={{
              display: 'block',
              fontFamily: tokens.typography.sans,
              fontSize: '13px',
              fontWeight: 600,
              color: tokens.colors.brand,
              lineHeight: '18px',
              marginBottom: '8px',
            }}
          >
            Nombre completo
          </label>
          <div style={{ position: 'relative', display: 'flex', alignItems: 'center' }}>
            <User
              size={18}
              color={tokens.colors.brand}
              style={{ position: 'absolute', left: '16px', pointerEvents: 'none' }}
            />
            <input
              id="seller_fullname"
              required
              type="text"
              placeholder="Andrés Mora"
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              style={{
                width: '100%',
                height: '56px',
                borderRadius: '16px',
                border: `2px solid ${tokens.colors.brand}`,
                padding: '0 16px 0 46px',
                fontFamily: tokens.typography.sans,
                fontSize: '16px',
                color: tokens.colors.ink,
                outline: 'none',
                backgroundColor: '#FFFFFF',
              }}
            />
          </div>
        </div>

        {/* Campo Correo electrónico */}
        <div>
          <label
            htmlFor="seller_email"
            style={{
              display: 'block',
              fontFamily: tokens.typography.sans,
              fontSize: '13px',
              fontWeight: 600,
              color: tokens.colors.ink,
              lineHeight: '18px',
              marginBottom: '8px',
            }}
          >
            Correo electrónico
          </label>
          <div style={{ position: 'relative', display: 'flex', alignItems: 'center' }}>
            <Mail
              size={18}
              color={tokens.colors.faint}
              style={{ position: 'absolute', left: '16px', pointerEvents: 'none' }}
            />
            <input
              id="seller_email"
              required
              type="email"
              placeholder="andres@correo.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              style={{
                width: '100%',
                height: '56px',
                borderRadius: '16px',
                border: `1px solid ${tokens.colors.sand}`,
                padding: '0 16px 0 46px',
                fontFamily: tokens.typography.sans,
                fontSize: '16px',
                color: tokens.colors.ink,
                outline: 'none',
                backgroundColor: '#FFFFFF',
              }}
            />
          </div>
        </div>

        {/* Campo Contraseña */}
        <div>
          <label
            htmlFor="seller_password"
            style={{
              display: 'block',
              fontFamily: tokens.typography.sans,
              fontSize: '13px',
              fontWeight: 600,
              color: tokens.colors.ink,
              lineHeight: '18px',
              marginBottom: '8px',
            }}
          >
            Contraseña
          </label>
          <div style={{ position: 'relative', display: 'flex', alignItems: 'center' }}>
            <Lock
              size={18}
              color={tokens.colors.faint}
              style={{ position: 'absolute', left: '16px', pointerEvents: 'none' }}
            />
            <input
              id="seller_password"
              required
              type={showPassword ? 'text' : 'password'}
              minLength={6}
              placeholder="••••••••••"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              style={{
                width: '100%',
                height: '56px',
                borderRadius: '16px',
                border: `1px solid ${tokens.colors.sand}`,
                padding: '0 48px 0 46px',
                fontFamily: tokens.typography.sans,
                fontSize: '16px',
                color: tokens.colors.ink,
                outline: 'none',
                backgroundColor: '#FFFFFF',
              }}
            />
            <button
              type="button"
              onClick={() => setShowPassword(!showPassword)}
              style={{
                position: 'absolute',
                right: '16px',
                background: 'none',
                border: 'none',
                cursor: 'pointer',
                color: tokens.colors.faint,
                padding: 0,
                display: 'flex',
                alignItems: 'center',
              }}
              aria-label={showPassword ? 'Ocultar contraseña' : 'Ver contraseña'}
            >
              {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
            </button>
          </div>
        </div>

        {/* Tarjeta de beneficios para vendedor */}
        <div
          style={{
            backgroundColor: tokens.colors.brandDark,
            borderRadius: '18px',
            padding: '12px 22px 4px',
            marginTop: '12px',
            display: 'flex',
            flexDirection: 'column',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px', height: '32px' }}>
            <div
              style={{
                width: '24px',
                height: '24px',
                borderRadius: '50%',
                backgroundColor: tokens.colors.accentGold,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                color: tokens.colors.ink,
                flexShrink: 0,
              }}
            >
              <Percent size={13} strokeWidth={2.4} />
            </div>
            <span
              style={{
                fontFamily: tokens.typography.sans,
                fontSize: '14.5px',
                fontWeight: 500,
                color: tokens.colors.surface100,
              }}
            >
              Hasta 15 % de comisión por reserva
            </span>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '12px', height: '32px' }}>
            <div
              style={{
                width: '24px',
                height: '24px',
                borderRadius: '50%',
                backgroundColor: tokens.colors.accentGold,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                color: tokens.colors.ink,
                flexShrink: 0,
              }}
            >
              <Link2 size={13} strokeWidth={2.4} />
            </div>
            <span
              style={{
                fontFamily: tokens.typography.sans,
                fontSize: '14.5px',
                fontWeight: 500,
                color: tokens.colors.surface100,
              }}
            >
              Código y enlace propios para compartir
            </span>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '12px', height: '32px' }}>
            <div
              style={{
                width: '24px',
                height: '24px',
                borderRadius: '50%',
                backgroundColor: tokens.colors.accentGold,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                color: tokens.colors.ink,
                flexShrink: 0,
              }}
            >
              <TrendingUp size={13} strokeWidth={2.4} />
            </div>
            <span
              style={{
                fontFamily: tokens.typography.sans,
                fontSize: '14.5px',
                fontWeight: 500,
                color: tokens.colors.surface100,
              }}
            >
              Panel con tus ventas en tiempo real
            </span>
          </div>
        </div>

        {error && (
          <div
            style={{
              backgroundColor: tokens.colors.coralTint,
              color: tokens.colors.coralDeep,
              padding: '12px 16px',
              borderRadius: '12px',
              fontSize: '13px',
              fontFamily: tokens.typography.sans,
            }}
          >
            {error}
          </div>
        )}

        {/* Botón Crear cuenta de vendedor */}
        <button
          type="submit"
          disabled={loading}
          style={{
            backgroundColor: tokens.colors.brand,
            color: tokens.colors.surface100,
            fontFamily: tokens.typography.sans,
            fontSize: '16px',
            fontWeight: 600,
            height: '56px',
            borderRadius: '28px',
            border: 'none',
            cursor: loading ? 'not-allowed' : 'pointer',
            opacity: loading ? 0.7 : 1,
            marginTop: '12px',
            transition: 'background-color 0.15s ease',
          }}
        >
          {loading ? 'Creando cuenta…' : 'Crear cuenta de vendedor'}
        </button>

        {/* Texto legal */}
        <p
          style={{
            textAlign: 'center',
            fontFamily: tokens.typography.sans,
            fontSize: '12.5px',
            lineHeight: '18px',
            color: tokens.colors.muted,
            margin: '8px 0 0 0',
          }}
        >
          Recibes un código único de 8 caracteres al registrarte. Al crear tu cuenta aceptas los{' '}
          <Link href="/terminos" style={{ color: tokens.colors.brand, fontWeight: 600 }}>Términos</Link> (incluido el programa de vendedores) y la{' '}
          <Link href="/privacidad" style={{ color: tokens.colors.brand, fontWeight: 600 }}>Política de datos</Link>.
        </p>
      </form>
    </AuthSplitShell>
  );
}
