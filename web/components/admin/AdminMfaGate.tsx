'use client';

import { useEffect, useState, type FormEvent } from 'react';
import { ShieldCheck } from 'lucide-react';
import { useRouter } from 'next/navigation';
import tokens from '@/lib/tokens';
import { supabase } from '@/lib/supabase';

// Verificación en 2 pasos para Admin y God (PLAN-PERMISOS.md, Fase D).
// - Sin código configurado: muestra el QR para Google Authenticator (o similar) y pide el primer código.
// - Con código configurado: pide el código de 6 dígitos.
// Al verificarlo, la sesión queda en nivel aal2 y el servidor y la base dejan pasar las acciones del panel.

export type MfaStep =
  | { kind: 'checking' }
  | { kind: 'enroll'; factorId: string; qr: string; secret: string }
  | { kind: 'challenge'; factorId: string }
  | { kind: 'error'; text: string };

// preview: solo para /dev/verificacion (muestra un paso fijo sin tocar Supabase)
export default function AdminMfaGate({ onVerified, preview }: { onVerified: () => void; preview?: MfaStep }) {
  const router = useRouter();
  const [step, setStep] = useState<MfaStep>(preview ?? { kind: 'checking' });
  const [code, setCode] = useState('');
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState<string | null>(null);

  useEffect(() => {
    if (preview) return;
    let cancelled = false;
    async function check() {
      const { data: aal } = await supabase.auth.mfa.getAuthenticatorAssuranceLevel();
      if (cancelled) return;
      if (aal?.currentLevel === 'aal2') {
        onVerified();
        return;
      }
      const { data: factors, error } = await supabase.auth.mfa.listFactors();
      if (cancelled) return;
      if (error) {
        setStep({ kind: 'error', text: 'No se pudo revisar la verificación en 2 pasos. Recarga la página.' });
        return;
      }
      const verified = factors.totp.find((f) => f.status === 'verified');
      if (verified) {
        setStep({ kind: 'challenge', factorId: verified.id });
        return;
      }
      // Intentos anteriores sin terminar: se borran para empezar de nuevo
      for (const f of factors.all.filter((f) => f.status !== 'verified')) {
        await supabase.auth.mfa.unenroll({ factorId: f.id });
      }
      const { data: enrolled, error: enrollError } = await supabase.auth.mfa.enroll({
        factorType: 'totp',
        friendlyName: `Andemar ${new Date().toISOString().slice(0, 10)}`,
        issuer: 'Andemar',
      });
      if (cancelled) return;
      if (enrollError || !enrolled) {
        setStep({
          kind: 'error',
          text: 'No se pudo activar la verificación en 2 pasos. Revisa que esté activada en Supabase (Authentication → Multi-Factor → TOTP).',
        });
        return;
      }
      setStep({ kind: 'enroll', factorId: enrolled.id, qr: enrolled.totp.qr_code, secret: enrolled.totp.secret });
    }
    void check();
    return () => {
      cancelled = true;
    };
  }, [onVerified, preview]);

  async function submit(e: FormEvent) {
    e.preventDefault();
    if (step.kind !== 'enroll' && step.kind !== 'challenge') return;
    const clean = code.replace(/\D/g, '');
    if (clean.length !== 6) {
      setMessage('El código tiene 6 dígitos.');
      return;
    }
    setBusy(true);
    setMessage(null);
    const { error } = await supabase.auth.mfa.challengeAndVerify({ factorId: step.factorId, code: clean });
    setBusy(false);
    if (error) {
      setMessage('Código incorrecto o vencido. Escribe el que aparece ahora en tu app.');
      setCode('');
      return;
    }
    onVerified();
  }

  async function signOut() {
    await supabase.auth.signOut();
    router.replace('/iniciar-sesion');
  }

  const card = {
    maxWidth: 440,
    margin: '48px auto',
    backgroundColor: '#FFFFFF',
    border: `1px solid ${tokens.colors.sand}`,
    borderRadius: 28,
    padding: 32,
    fontFamily: tokens.typography.sans,
    color: tokens.colors.ink,
  } as const;

  if (step.kind === 'checking') {
    return <p style={{ textAlign: 'center', color: tokens.colors.muted, marginTop: 48 }}>Revisando la verificación…</p>;
  }

  if (step.kind === 'error') {
    return (
      <div style={card}>
        <p style={{ margin: 0, color: tokens.colors.coralInk, lineHeight: '22px' }}>{step.text}</p>
      </div>
    );
  }

  const enrolling = step.kind === 'enroll';

  return (
    <div style={card}>
      <div
        style={{
          width: 48,
          height: 48,
          borderRadius: 16,
          backgroundColor: tokens.colors.brandTint,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          marginBottom: 16,
        }}
      >
        <ShieldCheck size={24} color={tokens.colors.brand} strokeWidth={2} />
      </div>
      <h1 style={{ fontFamily: tokens.typography.display, fontWeight: 600, fontSize: 28, lineHeight: '34px', color: tokens.colors.brandDark, margin: '0 0 8px' }}>
        {enrolling ? 'Activa la verificación en 2 pasos' : 'Escribe tu código'}
      </h1>
      <p style={{ margin: '0 0 16px', fontSize: 15, lineHeight: '22px', color: tokens.colors.muted }}>
        {enrolling
          ? 'Las cuentas Admin y God necesitan un código del celular además de la contraseña. Escanea este QR con Google Authenticator, Microsoft Authenticator o 1Password, y escribe el código de 6 dígitos que aparece.'
          : 'Abre tu app de autenticación (Google Authenticator u otra) y escribe el código de 6 dígitos de Andemar.'}
      </p>

      {enrolling && (
        <div style={{ textAlign: 'center', marginBottom: 16 }}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={step.qr} alt="Código QR para la app de autenticación" width={200} height={200} style={{ display: 'inline-block' }} />
          <p style={{ margin: '8px 0 0', fontSize: 13, lineHeight: '18px', color: tokens.colors.muted }}>
            ¿No puedes escanear? Escribe esta clave en la app:
            <br />
            <code style={{ fontSize: 13, color: tokens.colors.ink, wordBreak: 'break-all', userSelect: 'all' }}>{step.secret}</code>
          </p>
        </div>
      )}

      <form onSubmit={submit}>
        <label style={{ display: 'block', fontSize: 12, lineHeight: '16px', fontWeight: 600, color: tokens.colors.ink, marginBottom: 8 }}>
          Código de 6 dígitos
        </label>
        <input
          value={code}
          onChange={(e) => setCode(e.target.value.replace(/\D/g, '').slice(0, 6))}
          inputMode="numeric"
          autoComplete="one-time-code"
          autoFocus
          placeholder="123456"
          style={{
            width: '100%',
            height: 52,
            borderRadius: 16,
            border: `1.5px solid ${tokens.colors.sand}`,
            padding: '0 16px',
            fontSize: 22,
            letterSpacing: 6,
            fontFamily: tokens.typography.sans,
            color: tokens.colors.ink,
            boxSizing: 'border-box',
          }}
        />
        {message && <p style={{ margin: '8px 0 0', fontSize: 13, color: tokens.colors.coralInk }}>{message}</p>}
        <button
          type="submit"
          disabled={busy}
          style={{
            width: '100%',
            height: 52,
            marginTop: 16,
            borderRadius: 28,
            border: 'none',
            backgroundColor: tokens.colors.brand,
            color: tokens.colors.surface100,
            fontFamily: tokens.typography.sans,
            fontSize: 16,
            fontWeight: 600,
            cursor: busy ? 'default' : 'pointer',
          }}
        >
          {busy ? 'Verificando…' : enrolling ? 'Activar y entrar' : 'Entrar'}
        </button>
      </form>

      <p style={{ margin: '16px 0 0', fontSize: 13, lineHeight: '18px', color: tokens.colors.muted, textAlign: 'center' }}>
        {enrolling ? '' : '¿Perdiste el celular? Pide a un God que te quite el código. '}
        <button
          type="button"
          onClick={signOut}
          style={{ background: 'none', border: 'none', padding: 0, color: tokens.colors.brand, fontWeight: 600, fontSize: 13, cursor: 'pointer' }}
        >
          Cerrar sesión
        </button>
      </p>
    </div>
  );
}
