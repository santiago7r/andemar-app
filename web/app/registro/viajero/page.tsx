'use client';

import React, { useState, useEffect, type FormEvent } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { User, Mail, Lock, Eye, EyeOff, Link2, Compass, Percent, Check } from 'lucide-react';
import tokens from '@/lib/tokens';
import { supabase } from '@/lib/supabase';
import AuthSplitShell from '@/components/AuthSplitShell';

export default function RegistroViajeroPage() {
  const router = useRouter();
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [referralCode, setReferralCode] = useState('');
  const [refValid, setRefValid] = useState(false);
  const [refChecked, setRefChecked] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Validación en vivo del código de referido (F1)
  useEffect(() => {
    async function checkRef() {
      const code = referralCode.trim();
      if (code.length >= 6) {
        const { data } = await supabase
          .from('profiles')
          .select('id, full_name')
          .eq('referral_code', code.toUpperCase())
          .eq('role', 'seller')
          .maybeSingle();

        setRefValid(Boolean(data));
        setRefChecked(true);
      } else {
        setRefValid(false);
        setRefChecked(false);
      }
    }
    checkRef();
  }, [referralCode]);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    if (!fullName.trim() || !email.trim() || !password) {
      setError('Por favor completa todos los campos obligatorios.');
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
          role: 'traveler',
          referralCode: referralCode.trim() || undefined,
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

      router.replace('/mis-reservas');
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
          Mira el destino en 360°
          {' '}<br />
          antes de reservarlo.
        </>
      }
      subtitle="Explora playas, islas y montañas de Colombia y reserva tu próximo viaje en minutos."
      sideBadge="vr"
      topRightPrompt="¿Ya tienes cuenta?"
      topRightAction="Inicia sesión"
      topRightHref="/iniciar-sesion"
    >
      {/* Selector de rol (Viajero activo) */}
      <div
        style={{
          width: '100%',
          height: '48px',
          borderRadius: '24px',
          backgroundColor: tokens.colors.surface200,
          display: 'flex',
          padding: '4px',
          marginBottom: '37px',
        }}
      >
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
          <Compass size={18} />
          <span>Viajero</span>
        </div>

        <Link
          href="/registro/vendedor"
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
          <Percent size={18} />
          <span>Vendedor</span>
        </Link>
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
        Crea tu cuenta de viajero
      </h2>

      <p
        style={{
          fontFamily: tokens.typography.sans,
          fontSize: '15px',
          lineHeight: '22px',
          color: tokens.colors.muted,
          margin: '0 0 18px 0',
        }}
      >
        Reserva tours y mira cada destino en 360° antes de viajar.
      </p>

      {/* Formulario */}
      <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
        {/* Campo Nombre completo */}
        <div>
          <label
            htmlFor="traveler_fullname"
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
              id="traveler_fullname"
              required
              type="text"
              placeholder="Camila Rojas"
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
            htmlFor="traveler_email"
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
              id="traveler_email"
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
            htmlFor="traveler_password"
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
              id="traveler_password"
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

        {/* Campo Código de referido (opcional) (F1) */}
        <div>
          <label
            htmlFor="traveler_ref"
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
            Código de referido (opcional)
          </label>
          <div style={{ position: 'relative', display: 'flex', alignItems: 'center' }}>
            <Link2
              size={18}
              color={tokens.colors.faint}
              style={{ position: 'absolute', left: '16px', pointerEvents: 'none' }}
            />
            <input
              id="traveler_ref"
              type="text"
              placeholder="Ej. K7M2X9QA"
              value={referralCode}
              onChange={(e) => setReferralCode(e.target.value.toUpperCase())}
              style={{
                width: '100%',
                height: '56px',
                borderRadius: '16px',
                border: `1px solid ${tokens.colors.sand}`,
                padding: refValid ? '0 90px 0 46px' : '0 16px 0 46px',
                fontFamily: tokens.typography.sans,
                fontSize: '16px',
                color: tokens.colors.ink,
                fontWeight: 600,
                letterSpacing: '1px',
                outline: 'none',
                backgroundColor: '#FFFFFF',
              }}
            />
            {refValid && (
              <div
                style={{
                  position: 'absolute',
                  right: '12px',
                  backgroundColor: tokens.colors.brandTint,
                  color: tokens.colors.brandDark,
                  fontFamily: tokens.typography.sans,
                  fontSize: '11.5px',
                  fontWeight: 600,
                  padding: '4px 10px',
                  borderRadius: '8px',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '4px',
                }}
              >
                <Check size={12} strokeWidth={2.5} />
                Aplicado
              </div>
            )}
          </div>
          {refChecked && !refValid && referralCode.length >= 6 && (
            <span
              style={{
                display: 'block',
                fontFamily: tokens.typography.sans,
                fontSize: '12px',
                color: tokens.colors.faint,
                marginTop: '6px',
              }}
            >
              Código no encontrado. Puedes continuar tu registro normalmente.
            </span>
          )}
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

        {/* Botón Crear cuenta de viajero */}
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
            marginTop: '16px',
            transition: 'background-color 0.15s ease',
          }}
        >
          {loading ? 'Creando cuenta…' : 'Crear cuenta de viajero'}
        </button>

        {/* Texto legal */}
        <p
          style={{
            textAlign: 'center',
            fontFamily: tokens.typography.sans,
            fontSize: '12.5px',
            lineHeight: '18px',
            color: tokens.colors.muted,
            margin: '6px 0 0 0',
          }}
        >
          Al crear tu cuenta aceptas los <Link href="/terminos" style={{ color: tokens.colors.brand, fontWeight: 600 }}>Términos</Link> y autorizas el tratamiento de tus datos según la{' '}
          <Link href="/privacidad" style={{ color: tokens.colors.brand, fontWeight: 600 }}>Política de datos</Link>.
        </p>
      </form>
    </AuthSplitShell>
  );
}
