'use client';

import React, { useState, useEffect, type FormEvent } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { User, Phone, Link2, Minus, Plus, ShieldCheck, Check, MessageCircle, Tag, Users } from 'lucide-react';
import tokens from '@/lib/tokens';
import { formatCOP } from '@/lib/format';
import { supabase } from '@/lib/supabase';
import { normalizePromoCode, offerUnitDiscount, quotePrice, type GroupDiscount, type PriceQuote, type TourOffer } from '@/lib/pricing';
import OfferBadge, { offerUntil } from '@/components/OfferBadge';

interface BookingFormProps {
  tourId: string;
  pricePerPerson: number;
  initialReferralCode?: string | null;
  /** Wompi activo: el botón lleva directo al pago */
  payOnline?: boolean;
  /** Oferta vigente hoy (si hay) */
  offer?: TourOffer | null;
  /** Descuento por grupo del tour (si hay) */
  group?: GroupDiscount | null;
}

export default function BookingForm({
  tourId,
  pricePerPerson,
  initialReferralCode,
  payOnline = false,
  offer = null,
  group = null,
}: BookingFormProps) {
  const router = useRouter();
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [people, setPeople] = useState(2);
  const [referralCode, setReferralCode] = useState(initialReferralCode || '');
  const [refValid, setRefValid] = useState(false);
  const [status, setStatus] = useState<'idle' | 'sending' | 'error'>('idle');
  const [error, setError] = useState<string | null>(null);
  // Código promocional: lo que escribe la persona y el que ya se aplicó (revisado por el servidor)
  const [promoInput, setPromoInput] = useState('');
  const [appliedPromo, setAppliedPromo] = useState('');
  const [promoMessage, setPromoMessage] = useState<{ ok: boolean; text: string } | null>(null);
  const [checkingPromo, setCheckingPromo] = useState(false);
  const [serverQuote, setServerQuote] = useState<PriceQuote | null>(null);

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

  // Estimado inmediato con la oferta y el grupo; con un código aplicado manda el cálculo del servidor
  const localQuote = quotePrice({ unitPrice: pricePerPerson, people, offer, group, formatCOP });
  const quote = appliedPromo && serverQuote && serverQuote.people === people ? serverQuote : localQuote;

  const unitPrice = offer ? pricePerPerson - offerUnitDiscount(offer, pricePerPerson) : pricePerPerson;
  const formattedPrice = formatCOP(unitPrice);
  const formattedTotal = formatCOP(quote.total);

  async function fetchQuote(code: string, count: number) {
    const res = await fetch('/api/precio', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ tourId, people: count, promoCode: code }),
    });
    return (await res.json().catch(() => ({}))) as { quote?: PriceQuote; promoError?: string | null; error?: string };
  }

  // Si cambia el número de personas con un código aplicado, se vuelve a calcular
  useEffect(() => {
    if (!appliedPromo) return;
    let cancelled = false;
    fetchQuote(appliedPromo, people).then((data) => {
      if (!cancelled && data.quote) setServerQuote(data.quote);
    });
    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [people, appliedPromo]);

  async function applyPromo() {
    const code = normalizePromoCode(promoInput);
    if (!code) return;
    setCheckingPromo(true);
    setPromoMessage(null);
    try {
      const data = await fetchQuote(code, people);
      if (data.promoError || !data.quote) {
        setPromoMessage({ ok: false, text: data.promoError ?? data.error ?? 'No se pudo revisar el código.' });
        setAppliedPromo('');
        setServerQuote(null);
      } else {
        setAppliedPromo(code);
        setServerQuote(data.quote);
        setPromoMessage(
          data.quote.kind === 'promo'
            ? { ok: true, text: 'Código aplicado.' }
            : { ok: true, text: 'Código válido, pero ya tienes un descuento mayor: se aplica solo el mayor.' }
        );
      }
    } catch {
      setPromoMessage({ ok: false, text: 'Error de conexión al revisar el código.' });
    }
    setCheckingPromo(false);
  }

  function removePromo() {
    setAppliedPromo('');
    setServerQuote(null);
    setPromoInput('');
    setPromoMessage(null);
  }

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
          promoCode: appliedPromo || null,
        }),
      });

      const body = await res.json().catch(() => ({}));

      if (!res.ok || !body.checkoutUrl) {
        // El código dejó de servir entre que se aplicó y se reservó (p. ej. se agotó)
        if (body.field === 'promoCode') {
          removePromo();
          setPromoMessage({ ok: false, text: body.error ?? 'Ese código ya no sirve.' });
        }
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
          {offer && (
            <div style={{ display: 'flex', alignItems: 'center', flexWrap: 'wrap', gap: '8px', marginBottom: '12px' }}>
              <OfferBadge offer={offer} />
              <span style={{ fontFamily: tokens.typography.sans, fontSize: '13px', color: tokens.colors.muted }}>
                {offer.title} · {offerUntil(offer)}
              </span>
            </div>
          )}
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
            {offer ? (
              <>
                Antes <s>{formatCOP(pricePerPerson)}</s>
              </>
            ) : (
              'Desde'
            )}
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

          {group && (
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '8px',
                fontFamily: tokens.typography.sans,
                fontSize: '13px',
                lineHeight: '18px',
                color: people >= group.minPeople ? tokens.colors.brandDark : tokens.colors.muted,
                marginTop: '-4px',
              }}
            >
              <Users size={16} strokeWidth={2} style={{ flexShrink: 0 }} />
              {people >= group.minPeople
                ? `Precio de grupo: −${group.pct} % por ser ${group.minPeople} o más personas.`
                : `Desde ${group.minPeople} personas: −${group.pct} % por grupo.`}
            </div>
          )}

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

          {/* Campo Código promocional */}
          <div>
            <label
              htmlFor="booking_promo"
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
              Código promocional (opcional)
            </label>
            <div style={{ display: 'flex', gap: '8px' }}>
              <div style={{ position: 'relative', display: 'flex', alignItems: 'center', flex: 1, minWidth: 0 }}>
                <Tag size={18} color={tokens.colors.faint} style={{ position: 'absolute', left: '16px', pointerEvents: 'none' }} />
                <input
                  id="booking_promo"
                  type="text"
                  placeholder="Ej. VERANO10"
                  value={appliedPromo || promoInput}
                  readOnly={Boolean(appliedPromo)}
                  onChange={(e) => {
                    setPromoInput(normalizePromoCode(e.target.value));
                    setPromoMessage(null);
                  }}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      e.preventDefault();
                      void applyPromo();
                    }
                  }}
                  style={{
                    width: '100%',
                    height: '56px',
                    borderRadius: '16px',
                    border: `1px solid ${tokens.colors.sand}`,
                    padding: '0 16px 0 46px',
                    fontFamily: tokens.typography.sans,
                    fontSize: '16px',
                    fontWeight: 600,
                    letterSpacing: '1px',
                    color: tokens.colors.ink,
                    outline: 'none',
                    backgroundColor: appliedPromo ? tokens.colors.surface100 : '#FFFFFF',
                  }}
                />
              </div>
              <button
                type="button"
                onClick={() => (appliedPromo ? removePromo() : void applyPromo())}
                disabled={checkingPromo || (!appliedPromo && !promoInput)}
                style={{
                  height: '56px',
                  padding: '0 16px',
                  borderRadius: '16px',
                  border: `1px solid ${tokens.colors.brand}`,
                  backgroundColor: '#FFFFFF',
                  color: tokens.colors.brand,
                  fontFamily: tokens.typography.sans,
                  fontSize: '14px',
                  fontWeight: 600,
                  cursor: checkingPromo || (!appliedPromo && !promoInput) ? 'not-allowed' : 'pointer',
                  opacity: checkingPromo || (!appliedPromo && !promoInput) ? 0.6 : 1,
                  flexShrink: 0,
                }}
              >
                {checkingPromo ? 'Revisando…' : appliedPromo ? 'Quitar' : 'Aplicar'}
              </button>
            </div>
            {promoMessage && (
              <p
                role="status"
                style={{
                  margin: '6px 0 0',
                  fontFamily: tokens.typography.sans,
                  fontSize: '13px',
                  lineHeight: '18px',
                  color: promoMessage.ok ? tokens.colors.brandDark : tokens.colors.coralInk,
                }}
              >
                {promoMessage.text}
              </p>
            )}
          </div>

          {/* Descuento aplicado (solo el mayor) */}
          {quote.discount > 0 && (
            <div
              style={{
                display: 'flex',
                alignItems: 'flex-start',
                justifyContent: 'space-between',
                gap: '16px',
                backgroundColor: tokens.colors.brandTint,
                borderRadius: '16px',
                padding: '12px 16px',
                fontFamily: tokens.typography.sans,
                fontSize: '13px',
                lineHeight: '18px',
                color: tokens.colors.brandDark,
              }}
            >
              <span>{quote.label}</span>
              <strong style={{ whiteSpace: 'nowrap' }}>−{formatCOP(quote.discount)}</strong>
            </div>
          )}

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
                {people} {people === 1 ? 'persona' : 'personas'} × {formatCOP(pricePerPerson)}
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
              {quote.discount > 0 && (
                <s style={{ display: 'block', fontFamily: tokens.typography.sans, fontSize: '13px', lineHeight: '18px', fontWeight: 400, color: tokens.colors.muted, textAlign: 'right' }}>
                  {formatCOP(quote.baseAmount)}
                </s>
              )}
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
