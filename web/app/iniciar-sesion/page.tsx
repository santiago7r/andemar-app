'use client';

import React, { useState, type FormEvent } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Mail, Lock, Eye, EyeOff, Compass, Percent } from 'lucide-react';
import tokens from '@/lib/tokens';
import { supabase } from '@/lib/supabase';
import AuthSplitShell from '@/components/AuthSplitShell';
import { homeForRole } from '@/lib/roles';

export default function IniciarSesionPage() {
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  // Aviso de "¿Olvidaste tu contraseña?", mostrado dentro del formulario en lugar de una ventana emergente
  const [resetNotice, setResetNotice] = useState<string | null>(null);
  const [resetSending, setResetSending] = useState(false);

  async function handleForgotPassword() {
    setError(null);
    setResetNotice(null);
    const address = email.trim().toLowerCase();
    if (!address) {
      setError('Escribe tu correo en el campo de arriba y vuelve a tocar "¿Olvidaste tu contraseña?".');
      return;
    }
    setResetSending(true);
    const { error: resetError } = await supabase.auth.resetPasswordForEmail(address);
    setResetSending(false);
    if (resetError) {
      setError('No pudimos enviar el enlace. Intenta de nuevo en unos minutos.');
      return;
    }
    setResetNotice('Si tu correo está registrado, te enviamos un enlace para restablecer tu contraseña.');
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError(null);
    setResetNotice(null);
    setLoading(true);

    const { data, error: signInError } = await supabase.auth.signInWithPassword({
      email: email.trim().toLowerCase(),
      password,
    });

    if (signInError || !data.user) {
      setLoading(false);
      setError(
        signInError?.code === 'user_banned' || /banned/i.test(signInError?.message ?? '')
          ? 'Tu cuenta está desactivada. Si crees que es un error, escríbenos.'
          : signInError?.message?.includes('Invalid login credentials')
            ? 'Correo o contraseña incorrectos.'
            : signInError?.message ?? 'No se pudo iniciar sesión.'
      );
      return;
    }

    // Consultar el perfil del usuario para redirigir según su rol
    const { data: profile } = await supabase
      .from('profiles')
      .select('role')
      .eq('id', data.user.id)
      .maybeSingle();

    // Admin y God → /admin; vendedor → su panel; viajero → sus reservas
    const home = homeForRole(profile?.role);
    router.replace(home === '/' ? '/mis-reservas' : home);
  }

  return (
    <AuthSplitShell
      headline={
        <>
          Tu próximo viaje
          {' '}<br />
          te espera.
        </>
      }
      subtitle="Entra para ver tus reservas o tu panel de vendedor."
      sideBadge="vr"
      topRightPrompt="¿Eres nuevo?"
      topRightAction="Crear cuenta"
      topRightHref="/registro"
    >
      {/* Título de bienvenida */}
      <h2
        className="auth-login-title"
        style={{
          fontFamily: tokens.typography.display,
          fontSize: '40px',
          fontWeight: 600,
          color: tokens.colors.brandDark,
          lineHeight: '46px',
          margin: '92px 0 6px 0',
        }}
      >
        Qué bueno verte
      </h2>

      <p
        style={{
          fontFamily: tokens.typography.sans,
          fontSize: '15px',
          lineHeight: '22px',
          color: tokens.colors.muted,
          margin: '0 0 22px 0',
        }}
      >
        Inicia sesión con tu correo y contraseña.
      </p>

      {/* Formulario */}
      <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
        {/* Campo Correo electrónico */}
        <div>
          <label
            htmlFor="login_email"
            style={{
              display: 'block',
              fontFamily: tokens.typography.sans,
              fontSize: '13px',
              fontWeight: 600,
              color: tokens.colors.ink,
              lineHeight: '18px',
              marginBottom: '6px',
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
              id="login_email"
              required
              type="email"
              placeholder="camila@correo.com"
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
            htmlFor="login_password"
            style={{
              display: 'block',
              fontFamily: tokens.typography.sans,
              fontSize: '13px',
              fontWeight: 600,
              color: tokens.colors.brand,
              lineHeight: '18px',
              marginBottom: '6px',
            }}
          >
            Contraseña
          </label>
          <div style={{ position: 'relative', display: 'flex', alignItems: 'center' }}>
            <Lock
              size={18}
              color={tokens.colors.brand}
              style={{ position: 'absolute', left: '16px', pointerEvents: 'none' }}
            />
            <input
              id="login_password"
              required
              type={showPassword ? 'text' : 'password'}
              placeholder="••••••••••"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              style={{
                width: '100%',
                height: '56px',
                borderRadius: '16px',
                border: `2px solid ${tokens.colors.brand}`,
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

        {/* Enlace Olvidaste tu contraseña */}
        <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: '3px' }}>
          <button
            type="button"
            onClick={handleForgotPassword}
            disabled={resetSending}
            style={{
              background: 'none',
              border: 'none',
              fontFamily: tokens.typography.sans,
              fontSize: '13.5px',
              fontWeight: 600,
              color: tokens.colors.brand,
              cursor: resetSending ? 'wait' : 'pointer',
              padding: 0,
            }}
          >
            {resetSending ? 'Enviando enlace…' : '¿Olvidaste tu contraseña?'}
          </button>
        </div>

        {resetNotice && (
          <div
            role="status"
            style={{
              backgroundColor: tokens.colors.brandTint,
              color: tokens.colors.brandDark,
              padding: '12px 16px',
              borderRadius: '12px',
              fontSize: '13px',
              lineHeight: '18px',
              fontFamily: tokens.typography.sans,
            }}
          >
            {resetNotice}
          </div>
        )}

        {error && (
          <div
            role="alert"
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

        {/* Botón Iniciar sesión */}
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
            marginTop: '8px',
            transition: 'background-color 0.15s ease',
          }}
        >
          {loading ? 'Ingresando…' : 'Iniciar sesión'}
        </button>

        {/* Divisor con texto */}
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            margin: '11px 0 5px',
            gap: '12px',
          }}
        >
          <div style={{ flex: 1, height: '1px', backgroundColor: tokens.colors.sand }} />
          <span
            style={{
              fontFamily: tokens.typography.sans,
              fontSize: '13px',
              fontWeight: 500,
              color: tokens.colors.muted,
              whiteSpace: 'nowrap',
            }}
          >
            ¿Eres nuevo en Andemar?
          </span>
          <div style={{ flex: 1, height: '1px', backgroundColor: tokens.colors.sand }} />
        </div>

        {/* Botones de creación de cuenta por rol */}
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
          <Link
            href="/registro/viajero"
            style={{
              height: '52px',
              borderRadius: '26px',
              backgroundColor: tokens.colors.surface200,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '8px',
              textDecoration: 'none',
              fontFamily: tokens.typography.sans,
              fontSize: '15px',
              fontWeight: 600,
              color: tokens.colors.ink,
              transition: 'background-color 0.15s ease',
            }}
          >
            <Compass size={18} />
            <span>Soy viajero</span>
          </Link>

          <Link
            href="/registro/vendedor"
            style={{
              height: '52px',
              borderRadius: '26px',
              backgroundColor: tokens.colors.surface200,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '8px',
              textDecoration: 'none',
              fontFamily: tokens.typography.sans,
              fontSize: '15px',
              fontWeight: 600,
              color: tokens.colors.ink,
              transition: 'background-color 0.15s ease',
            }}
          >
            <Percent size={18} />
            <span>Soy vendedor</span>
          </Link>
        </div>
      </form>
    </AuthSplitShell>
  );
}
