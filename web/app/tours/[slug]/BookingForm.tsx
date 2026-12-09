'use client';

import React, { useState, useEffect, type FormEvent } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { User, Phone, Link2, Minus, Plus, ShieldCheck, Check, MessageCircle } from 'lucide-react';
import tokens from '@/lib/tokens';
import { formatCOP } from '@/lib/format';
import { supabase } from '@/lib/supabase';

interface BookingFormProps {
  tourId: string;
  pricePerPerson: number;
  initialReferralCode?: string | null;
  /** Wompi activo: el botón lleva directo al pago */
  payOnline?: boolean;
}

export default function BookingForm({
  tourId,
  pricePerPerson,
  initialReferralCode,
  payOnline = false,
}: BookingFormProps) {
  const router = useRouter();
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [people, setPeople] = useState(2);
  const [referralCode, setReferralCode] = useState(initialReferralCode || '');
  const [refValid, setRefValid] = useState(false);
  const [status, setStatus] = useState<'idle' | 'sending' | 'error'>('idle');
  const [error, setError] = useState<string | null>(null);

  // Validar código de referido si se ingresa
  useEffect(() => {
    async function validateRef() {
      const code = referralCode.trim();
      if (code.length >= 6) {
        const { data } = await supabase
          .from('profiles')
          .select('id, full_name')
          .eq('referral_code', code.toUpperCase())
          .eq('role', 'seller')
          .maybeSingle();

        setRefValid(Boolean(data));
      } else {
        setRefValid(false);
      }
    }
    validateRef();
  }, [referralCode]);

  // Pre-cargar nombre si el usuario está autenticado
  useEffect(() => {
    async function checkUser() {
      const {
        data: { session },
      } = await supabase.auth.getSession();

      if (session?.user) {
        const { data: profile } = await supabase
          .from('profiles')
          .select('full_name')
          .eq('id', session.user.id)
          .maybeSingle();

        if (profile?.full_name) {
          setName(profile.full_name);
        }
      }
    }
    checkUser();
  }, []);

  const total = pricePerPerson * people;

  const formattedPrice = formatCOP(pricePerPerson);

  const formattedTotal = formatCOP(total);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    if (!name.trim() || !phone.trim()) {
      setError('Por favor ingresa tu nombre y número de WhatsApp.');
      return;
    }

    setStatus('sending');
    setError(null);

    try {
      const {
        data: { session },
      } = await supabase.auth.getSession();

      const res = await fetch('/api/reservas', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...(session ? { Authorization: `Bearer ${session.access_token}` } : {}),
        },
        body: JSON.stringify({
          tourId,
          name: name.trim(),
          phone: phone.trim(),
          people,
          ref: referralCode.trim() || null,
        }),
      });

      const body = await res.json().catch(() => ({}));

      if (!res.ok || !body.checkoutUrl) {
        setStatus('error');
        setError(body.error ?? 'No se pudo crear la reserva, por favor intenta de nuevo.');
        return;
      }

      router.push(body.checkoutUrl);
    } catch (err: unknown) {
      console.error(err);
      setStatus('error');
      setError('Error de conexión al procesar la reserva.');
    }
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
      {/* Tarjeta Principal de Reserva */}
      <div
        style={{
          backgroundColor: '#FFFFFF',
          borderRadius: '28px',
          border: `1px solid ${tokens.colors.sand}`,
          padding: '36px 32px 28px',
        }}
      >
        {/* Encabezado: Precio */}
        <div style={{ marginBottom: '24px' }}>
          <span
            style={{
              fontFamily: tokens.typography.sans,
              fontSize: '13px',
              fontWeight: 500,
              color: tokens.colors.muted,
              display: 'block',
              marginBottom: '4px',
            }}
          >
            Desde
          </span>
          <div style={{ display: 'flex', alignItems: 'baseline', gap: '8px' }}>
            <span
              style={{
                fontFamily: tokens.typography.display,
                fontSize: '44px',
                fontWeight: 600,
                color: tokens.colors.coralInk,
                lineHeight: 1,
              }}
            >
              {formattedPrice}
            </span>
            <span
              style={{
                fontFamily: tokens.typography.sans,
                fontSize: '14px',
                color: tokens.colors.muted,
              }}
            >
              por persona
            </span>
          </div>
        </div>

        <div
          style={{
            height: '1px',
            backgroundColor: tokens.colors.surface200,
            marginBottom: '20px',
          }}
        />

        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
          {/* Campo Nombre completo */}
          <div>
            <label
              htmlFor="booking_name"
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
              Nombre completo
            </label>
            <div
              style={{
                position: 'relative',
                display: 'flex',
                alignItems: 'center',
              }}
            >
              <User
                size={18}
                color={tokens.colors.faint}
                style={{ position: 'absolute', left: '16px', pointerEvents: 'none' }}
              />
              <input
                id="booking_name"
                required
                type="text"
                placeholder="Ej. Camila Rojas"
                value={name}
                onChange={(e) => setName(e.target.value)}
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

          {/* Campo WhatsApp */}
          <div>
            <label
              htmlFor="booking_phone"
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
              WhatsApp
            </label>
            <div
              style={{
                position: 'relative',
                display: 'flex',
                alignItems: 'center',
              }}
            >
              <Phone
                size={18}
                color={tokens.colors.brand}
                style={{ position: 'absolute', left: '16px', pointerEvents: 'none' }}
              />
              <input
                id="booking_phone"
                required
                type="tel"
                placeholder="+57 300 123 4567"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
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

          {/* Campo Número de personas con Stepper */}
          <div>
            <label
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
              Número de personas
            </label>
            <div
              style={{
                height: '56px',
                borderRadius: '16px',
                border: `1px solid ${tokens.colors.sand}`,
                padding: '0 16px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                backgroundColor: '#FFFFFF',
              }}
            >
              <span
                style={{
                  fontFamily: tokens.typography.sans,
                  fontSize: '16px',
                  color: tokens.colors.ink,
                }}
              >
                {people} {people === 1 ? 'persona' : 'personas'}
              </span>

              <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                <button
                  type="button"
                  onClick={() => setPeople(Math.max(1, people - 1))}
                  disabled={people <= 1}
                  aria-label="Restar persona"
                  style={{
                    width: '34px',
                    height: '34px',
                    borderRadius: '50%',
                    backgroundColor: tokens.colors.surface200,
                    border: 'none',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    cursor: people <= 1 ? 'not-allowed' : 'pointer',
                    opacity: people <= 1 ? 0.5 : 1,
                  }}
                >
                  <Minus size={16} color={tokens.colors.ink} />
                </button>

                <span
                  style={{
                    fontFamily: tokens.typography.sans,
                    fontSize: '17px',
                    fontWeight: 700,
                    color: tokens.colors.ink,
                    minWidth: '16px',
                    textAlign: 'center',
                  }}
                >
                  {people}
                </span>

                <button
                  type="button"
                  onClick={() => setPeople(Math.min(20, people + 1))}
                  disabled={people >= 20}
                  aria-label="Sumar persona"
                  style={{
                    width: '34px',
                    height: '34px',
                    borderRadius: '50%',
                    backgroundColor: tokens.colors.brand,
                    border: 'none',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    cursor: people >= 20 ? 'not-allowed' : 'pointer',
                    color: tokens.colors.surface100,
                  }}
                >
                  <Plus size={16} />
                </button>
              </div>
            </div>
          </div>

          {/* Campo Código de referido */}
          <div>
            <label
              htmlFor="booking_ref"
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
              Código de referido (opcional)
            </label>
            <div
              style={{
                position: 'relative',
                display: 'flex',
                alignItems: 'center',
              }}
            >
              <Link2
                size={18}
                color={tokens.colors.faint}
                style={{ position: 'absolute', left: '16px', pointerEvents: 'none' }}
              />
              <input
                id="booking_ref"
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
                  fontWeight: 600,
                  letterSpacing: '1px',
                  color: tokens.colors.ink,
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
          </div>

          {/* Total Estimado Box */}
          <div
            style={{
              backgroundColor: tokens.colors.surface200,
              borderRadius: '16px',
              padding: '0 18px',
              minHeight: '76px',
              marginTop: '4px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: '12px',
            }}
          >
            <div style={{ fontFamily: tokens.typography.sans }}>
              <div style={{ fontSize: '13px', lineHeight: '18px', color: tokens.colors.muted, marginBottom: '6px' }}>
                {people} {people === 1 ? 'persona' : 'personas'} × {formattedPrice}
              </div>
              <div style={{ fontSize: '15px', lineHeight: '20px', fontWeight: 600, color: tokens.colors.ink }}>
                Total estimado
              </div>
            </div>
            <span
              style={{
                fontFamily: tokens.typography.display,
                fontSize: '28px',
                lineHeight: '34px',
                fontWeight: 600,
                color: tokens.colors.brandDark,
              }}
            >
              {formattedTotal}
            </span>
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

          {/* Botón de reserva: con Wompi lleva al pago; sin Wompi envía la solicitud */}
          <button
            type="submit"
            disabled={status === 'sending'}
            style={{
              backgroundColor: tokens.colors.brand,
              color: tokens.colors.surface100,
              fontFamily: tokens.typography.sans,
              fontSize: '16px',
              fontWeight: 600,
              height: '56px',
              marginTop: '8px',
              borderRadius: '28px',
              border: 'none',
              cursor: status === 'sending' ? 'not-allowed' : 'pointer',
              opacity: status === 'sending' ? 0.7 : 1,
              transition: 'background-color 0.15s ease',
            }}
          >
            {status === 'sending'
              ? payOnline ? 'Abriendo el pago…' : 'Enviando solicitud…'
              : payOnline ? 'Reservar y pagar' : 'Enviar solicitud de reserva'}
          </button>

          {/* Nota de confianza */}
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '8px',
              padding: '0 0 0 8px',
              marginTop: '8px',
              marginRight: '-24px',
            }}
          >
            <ShieldCheck size={16} strokeWidth={2} color={tokens.colors.muted} style={{ flexShrink: 0 }} />
            <span
              style={{
                fontFamily: tokens.typography.sans,
                fontSize: '12.5px',
                color: tokens.colors.muted,
                lineHeight: 1.4,
              }}
            >
              {payOnline
                ? 'Pagas en línea con Wompi. La fecha te la confirmamos por WhatsApp.'
                : 'Reserva ahora, paga después. Te escribimos por WhatsApp.'}
            </span>
          </div>

          {/* Autorización de datos (Ley 1581): enviar la reserva es la conducta que la otorga */}
          <p
            style={{
              fontFamily: tokens.typography.sans,
              fontSize: '12.5px',
              lineHeight: '18px',
              color: tokens.colors.muted,
              margin: '4px 0 0 8px',
            }}
          >
            Al enviar aceptas los{' '}
            <Link href="/terminos" style={{ color: tokens.colors.brand, fontWeight: 600 }}>Términos</Link>, la{' '}
            <Link href="/cancelaciones" style={{ color: tokens.colors.brand, fontWeight: 600 }}>Política de cancelación</Link> y autorizas el tratamiento de tus datos según la{' '}
            <Link href="/privacidad" style={{ color: tokens.colors.brand, fontWeight: 600 }}>Política de datos</Link>.
          </p>
        </form>
      </div>

      {/* Tarjeta de ayuda WhatsApp */}
      <div
        style={{
          backgroundColor: tokens.colors.surface200,
          borderRadius: '24px',
          padding: '0 24px 0 26px',
          minHeight: '92px',
          display: 'flex',
          alignItems: 'center',
          gap: '16px',
        }}
      >
        <div
          style={{
            width: '44px',
            height: '44px',
            borderRadius: '50%',
            backgroundColor: '#FFFFFF',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            flexShrink: 0,
          }}
        >
          <MessageCircle size={22} strokeWidth={2} color={tokens.colors.brand} />
        </div>

        <div>
          <h4
            style={{
              margin: '0 0 4px 0',
              fontFamily: tokens.typography.sans,
              fontSize: '15px',
              fontWeight: 600,
              color: tokens.colors.ink,
            }}
          >
            ¿Tienes dudas sobre este tour?
          </h4>
          <p
            style={{
              margin: 0,
              fontFamily: tokens.typography.sans,
              fontSize: '13px',
              color: tokens.colors.muted,
            }}
          >
            Escríbenos por WhatsApp y te respondemos.
          </p>
        </div>
      </div>
    </div>
  );
}
