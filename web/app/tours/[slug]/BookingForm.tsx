'use client';

import React, { useState, useEffect, type FormEvent } from 'react';
import { useRouter } from 'next/navigation';
import { User, Phone, Link2, Minus, Plus, ShieldCheck, Check } from 'lucide-react';
import tokens from '@/lib/tokens';
import { supabase } from '@/lib/supabase';

interface BookingFormProps {
  tourId: string;
  pricePerPerson: number;
  initialReferralCode?: string | null;
}

export default function BookingForm({
  tourId,
  pricePerPerson,
  initialReferralCode,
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

  const formattedPrice = new Intl.NumberFormat('es-CO', {
    style: 'currency',
    currency: 'COP',
    maximumFractionDigits: 0,
  }).format(pricePerPerson);

  const formattedTotal = new Intl.NumberFormat('es-CO', {
    style: 'currency',
    currency: 'COP',
    maximumFractionDigits: 0,
  }).format(total);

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
          padding: '36px 32px',
          boxShadow: '0 8px 30px rgba(30, 42, 36, 0.06)',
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
            marginBottom: '28px',
          }}
        />

        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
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
                marginBottom: '8px',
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
                marginBottom: '8px',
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
                marginBottom: '8px',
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
                marginBottom: '8px',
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
              padding: '16px 20px',
            }}
          >
            <div
              style={{
                fontFamily: tokens.typography.sans,
                fontSize: '13px',
                color: tokens.colors.muted,
                marginBottom: '4px',
              }}
            >
              {people} {people === 1 ? 'persona' : 'personas'} × {formattedPrice}
            </div>

            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'baseline',
              }}
            >
              <span
                style={{
                  fontFamily: tokens.typography.sans,
                  fontSize: '15px',
                  fontWeight: 600,
                  color: tokens.colors.ink,
                }}
              >
                Total estimado
              </span>
              <span
                style={{
                  fontFamily: tokens.typography.display,
                  fontSize: '28px',
                  fontWeight: 600,
                  color: tokens.colors.brandDark,
                }}
              >
                {formattedTotal}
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

          {/* Botón Enviar solicitud de reserva */}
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
              borderRadius: '28px',
              border: 'none',
              cursor: status === 'sending' ? 'not-allowed' : 'pointer',
              opacity: status === 'sending' ? 0.7 : 1,
              boxShadow: '0 4px 14px rgba(14, 124, 144, 0.25)',
              transition: 'background-color 0.15s ease',
            }}
          >
            {status === 'sending' ? 'Enviando solicitud…' : 'Enviar solicitud de reserva'}
          </button>

          {/* Nota de confianza */}
          <div
            style={{
              display: 'flex',
              alignItems: 'flex-start',
              gap: '8px',
              padding: '0 4px',
            }}
          >
            <ShieldCheck size={18} color={tokens.colors.muted} style={{ flexShrink: 0, marginTop: '2px' }} />
            <span
              style={{
                fontFamily: tokens.typography.sans,
                fontSize: '12.5px',
                color: tokens.colors.muted,
                lineHeight: 1.4,
              }}
            >
              Reserva ahora, paga después. Te escribimos por WhatsApp.
            </span>
          </div>
        </form>
      </div>

      {/* Tarjeta de ayuda WhatsApp */}
      <div
        style={{
          backgroundColor: tokens.colors.surface200,
          borderRadius: '24px',
          padding: '24px',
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
          <Phone size={20} color={tokens.colors.brand} />
        </div>

        <div>
          <h4
            style={{
              margin: '0 0 2px 0',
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
