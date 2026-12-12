'use client';

import React, { useState, useSyncExternalStore } from 'react';
import { Compass, Copy, CheckCheck, MessageCircle, Link2 } from 'lucide-react';
import tokens from '@/lib/tokens';
import { formatCOP } from '@/lib/format';
import type { Profile, Booking, Tour } from '@/lib/types';
import TourCoverIllustration from '@/components/TourCoverIllustration';
import Badge from '@/components/Badge';
import Link from 'next/link';
import { bookingCommission, isCommissionPaid } from '@/lib/commission';

export interface SaleItem extends Booking {
  tour?: Tour;
}

interface SellerPanelViewProps {
  profile: Profile;
  sales: SaleItem[];
  tours: Tour[];
}

// La comisión de cada reserva queda guardada al crearla (lib/commission.ts)
const saleCommission = (sale: SaleItem) => bookingCommission(sale);

function plural(count: number, singular: string, pluralForm: string): string {
  return `${count} ${count === 1 ? singular : pluralForm}`;
}

function initialsOf(fullName: string): string {
  return fullName
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? '')
    .join('');
}

const eyebrow: React.CSSProperties = {
  fontFamily: tokens.typography.sans,
  fontSize: '11px',
  lineHeight: '16px',
  fontWeight: 700,
  letterSpacing: '1.2px',
  textTransform: 'uppercase',
  margin: 0,
};

const cardBorder = `1px solid ${tokens.colors.sand}`;

// Vista del panel de vendedor (W7). Solo presenta datos: la carga y el control de acceso viven en app/panel-vendedor/page.tsx.
// Valor que no cambia mientras la página está abierta (para useSyncExternalStore)
const noopSubscribe = () => () => {};

export default function SellerPanelView({ profile, sales, tours }: SellerPanelViewProps) {
  const [copiedCode, setCopiedCode] = useState(false);
  const [copiedLink, setCopiedLink] = useState(false);
  const [copiedTourId, setCopiedTourId] = useState<string | null>(null);
  // El dominio solo se conoce en el navegador; en el servidor queda vacío
  const origin = useSyncExternalStore(
    noopSubscribe,
    () => window.location.origin,
    () => ''
  );

  // Métricas reales a partir de las reservas referidas
  const confirmedSales = sales.filter((s) => s.status === 'confirmed');
  const pendingSales = sales.filter((s) => s.status === 'pending');
  const totalReferred = sales.length;
  const confirmedCount = confirmedSales.length;
  const pendingCount = pendingSales.length;
  const confirmedCommissions = confirmedSales.reduce((acc, s) => acc + saleCommission(s), 0);
  const paidCommissions = confirmedSales.filter(isCommissionPaid).reduce((acc, s) => acc + saleCommission(s), 0);
  const duePaymentCommissions = confirmedCommissions - paidCommissions;
  const pendingCommissions = pendingSales.reduce((acc, s) => acc + saleCommission(s), 0);
  const confirmationRate = totalReferred > 0 ? Math.round((confirmedCount / totalReferred) * 100) : 0;

  const referralLink = `${origin}/?ref=${profile.referral_code}`;
  // Se muestra sin "https://" como en el diseño; al copiar va completo.
  const referralLinkLabel = referralLink.replace(/^https?:\/\//, '');
  const firstName = profile.full_name.split(' ')[0];

  const copyCode = async () => {
    await navigator.clipboard.writeText(profile.referral_code);
    setCopiedCode(true);
    setTimeout(() => setCopiedCode(false), 2000);
  };

  const copyGeneralLink = async () => {
    await navigator.clipboard.writeText(referralLink);
    setCopiedLink(true);
    setTimeout(() => setCopiedLink(false), 2000);
  };

  const copyTourLink = async (tour: Tour) => {
    await navigator.clipboard.writeText(`${origin}/tours/${tour.slug}?ref=${profile.referral_code}`);
    setCopiedTourId(tour.id);
    setTimeout(() => setCopiedTourId(null), 2000);
  };

  const whatsappHref = `https://wa.me/?text=${encodeURIComponent(
    `¡Hola! Te recomiendo viajar con Andemar. Puedes reservar tours increíbles en Colombia con mi enlace de vendedor: ${referralLink}`
  )}`;

  const metrics = [
    {
      label: 'Comisión confirmada',
      value: formatCOP(confirmedCommissions),
      // Cuando ya se le ha pagado algo, el pie dice cuánto falta por pagar (cabe en una línea)
      foot:
        paidCommissions > 0
          ? duePaymentCommissions > 0
            ? `${formatCOP(duePaymentCommissions)} por pagar`
            : 'Todo pagado'
          : plural(confirmedCount, 'reserva confirmada', 'reservas confirmadas'),
      dot: null as string | null,
      dark: true,
    },
    {
      label: 'Por confirmar',
      value: formatCOP(pendingCommissions),
      foot: plural(pendingCount, 'reserva pendiente', 'reservas pendientes'),
      dot: tokens.colors.accentGold as string,
      dark: false,
    },
    {
      label: 'Reservas referidas',
      value: String(totalReferred),
      foot: 'Llegaron con tu código',
      dot: null,
      dark: false,
    },
    {
      label: 'Tasa de confirmación',
      value: `${confirmationRate} %`,
      foot: `${confirmedCount} de ${plural(totalReferred, 'reserva', 'reservas')}`,
      dot: tokens.colors.brand as string,
      dark: false,
    },
  ];

  return (
    <div
      style={{
        backgroundColor: tokens.colors.surface100,
        minHeight: 'calc(100vh - 76px)',
        display: 'flex',
        flexDirection: 'column',
      }}
    >
      <main style={{ maxWidth: '1248px', margin: '0 auto', padding: '37px 24px 0', width: '100%', flex: 1 }}>
        {/* Encabezado */}
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'flex-start',
            flexWrap: 'wrap',
            gap: '16px',
            marginBottom: '20px',
          }}
        >
          <div>
            <h1
              style={{
                fontFamily: tokens.typography.display,
                fontSize: '40px',
                lineHeight: '46px',
                fontWeight: 600,
                color: tokens.colors.brandDark,
                margin: '0 0 12px 0',
              }}
            >
              Hola, {firstName}
            </h1>
            <p
              style={{
                fontFamily: tokens.typography.sans,
                fontSize: '16px',
                lineHeight: '24px',
                color: tokens.colors.muted,
                margin: 0,
              }}
            >
              Así van tus ventas hasta hoy.
            </p>
          </div>

          <a
            href="#tours-para-compartir"
            style={{
              height: '51px',
              padding: '0 18px 0 20px',
              marginTop: '3px',
              borderRadius: '26px',
              border: `1.5px solid ${tokens.colors.brandDark}`,
              display: 'inline-flex',
              alignItems: 'center',
              gap: '10px',
              fontFamily: tokens.typography.sans,
              fontSize: '15px',
              fontWeight: 600,
              color: tokens.colors.brandDark,
              textDecoration: 'none',
            }}
          >
            <Compass size={18} strokeWidth={2} />
            Ver tours para compartir
          </a>
        </div>

        {/* Métricas */}
        <div className="panel-metrics" style={{ gap: '24px', marginBottom: '24px' }}>
          {metrics.map((m) => (
            <div
              key={m.label}
              style={{
                height: '144px',
                borderRadius: '24px',
                padding: '26px 24px 0',
                backgroundColor: m.dark ? tokens.colors.brandDark : '#FFFFFF',
                border: m.dark ? `1px solid ${tokens.colors.brandDark}` : cardBorder,
                display: 'flex',
                flexDirection: 'column',
                minWidth: 0,
              }}
            >
              <p style={{ ...eyebrow, color: m.dark ? tokens.colors.mist : tokens.colors.muted }}>{m.label}</p>
              <div
                style={{
                  fontFamily: tokens.typography.display,
                  fontSize: '44px',
                  lineHeight: '52px',
                  fontWeight: 600,
                  color: m.dark ? tokens.colors.surface100 : tokens.colors.brandDark,
                  margin: '4px 0 13px',
                  whiteSpace: 'nowrap',
                  overflow: 'hidden',
                  textOverflow: 'ellipsis',
                }}
              >
                {m.value}
              </div>
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '8px',
                  fontFamily: tokens.typography.sans,
                  fontSize: '13px',
                  lineHeight: '18px',
                  color: m.dark ? tokens.colors.mist : tokens.colors.muted,
                }}
              >
                {m.dot && (
                  <span style={{ width: '10px', height: '10px', borderRadius: '50%', backgroundColor: m.dot, flexShrink: 0 }} />
                )}
                {m.foot}
              </div>
            </div>
          ))}
        </div>

        {/* Código + reservas referidas */}
        <div className="panel-main" style={{ gap: '24px' }}>
          {/* Tu código de vendedor */}
          <section
            style={{
              backgroundColor: '#FFFFFF',
              border: cardBorder,
              borderRadius: '28px',
              padding: '36px 32px 34px',
              minWidth: 0,
            }}
          >
            <p style={{ ...eyebrow, color: tokens.colors.muted }}>Tu código de vendedor</p>

            <div style={{ display: 'flex', alignItems: 'center', flexWrap: 'wrap', gap: '14px', margin: '24px 0' }}>
              <span
                style={{
                  fontFamily: tokens.typography.sans,
                  fontSize: '44px',
                  lineHeight: '44px',
                  fontWeight: 700,
                  letterSpacing: '4.5px',
                  marginRight: '-4.5px',
                  color: tokens.colors.brandDark,
                }}
              >
                {profile.referral_code}
              </span>
              <button
                type="button"
                onClick={copyCode}
                style={{
                  height: '44px',
                  width: '108px',
                  borderRadius: '22px',
                  border: 'none',
                  backgroundColor: tokens.colors.surface200,
                  display: 'inline-flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: '8px',
                  fontFamily: tokens.typography.sans,
                  fontSize: '14px',
                  fontWeight: 600,
                  color: tokens.colors.ink,
                  cursor: 'pointer',
                }}
              >
                {copiedCode ? <CheckCheck size={16} color={tokens.colors.brand} /> : <Copy size={16} />}
                {copiedCode ? 'Copiado' : 'Copiar'}
              </button>
            </div>

            <div style={{ height: '1px', backgroundColor: tokens.colors.surface200, marginBottom: '24px' }} />

            <p style={{ ...eyebrow, color: tokens.colors.muted, marginBottom: '10px' }}>Tu enlace</p>
            <div
              style={{
                height: '52px',
                borderRadius: '14px',
                backgroundColor: tokens.colors.surface200,
                display: 'flex',
                alignItems: 'center',
                gap: '12px',
                padding: '0 16px',
                marginBottom: '20px',
                fontFamily: tokens.typography.sans,
                fontSize: '14.5px',
                fontWeight: 500,
                color: tokens.colors.ink,
              }}
            >
              <Link2 size={18} color={tokens.colors.brand} style={{ flexShrink: 0 }} />
              <span style={{ whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{referralLinkLabel}</span>
            </div>

            <button
              type="button"
              onClick={copyGeneralLink}
              style={{
                width: '100%',
                height: '52px',
                borderRadius: '26px',
                border: 'none',
                backgroundColor: tokens.colors.brand,
                color: tokens.colors.surface100,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '10px',
                fontFamily: tokens.typography.sans,
                fontSize: '15px',
                fontWeight: 600,
                cursor: 'pointer',
                marginBottom: '12px',
              }}
            >
              {copiedLink ? <CheckCheck size={18} /> : <Copy size={18} />}
              {copiedLink ? '¡Enlace copiado!' : 'Copiar enlace'}
            </button>

            <a
              href={whatsappHref}
              target="_blank"
              rel="noopener noreferrer"
              style={{
                width: '100%',
                height: '52px',
                borderRadius: '26px',
                border: `1.5px solid ${tokens.colors.brandDark}`,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '10px',
                fontFamily: tokens.typography.sans,
                fontSize: '15px',
                fontWeight: 600,
                color: tokens.colors.brandDark,
                textDecoration: 'none',
                marginBottom: '16px',
              }}
            >
              <MessageCircle size={18} />
              Compartir por WhatsApp
            </a>

            <p
              style={{
                fontFamily: tokens.typography.sans,
                fontSize: '13px',
                lineHeight: '18px',
                color: tokens.colors.muted,
                margin: 0,
              }}
            >
              Cada reserva que llegue con tu código queda asociada a ti.
            </p>
          </section>

          {/* Reservas referidas */}
          <section
            style={{
              backgroundColor: '#FFFFFF',
              border: cardBorder,
              borderRadius: '28px',
              padding: '26px 0 20px',
              minWidth: 0,
              overflow: 'hidden',
            }}
          >
            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'baseline',
                padding: '0 28px',
                marginBottom: '14px',
              }}
            >
              <h2
                style={{
                  fontFamily: tokens.typography.sans,
                  fontSize: '20px',
                  lineHeight: '28px',
                  fontWeight: 600,
                  color: tokens.colors.ink,
                  margin: 0,
                }}
              >
                Reservas referidas
              </h2>
              <span style={{ fontFamily: tokens.typography.sans, fontSize: '14px', fontWeight: 600, color: tokens.colors.brand }}>
                {totalReferred} en total
              </span>
            </div>

            {sales.length === 0 ? (
              <p
                style={{
                  fontFamily: tokens.typography.sans,
                  fontSize: '15px',
                  lineHeight: '24px',
                  color: tokens.colors.muted,
                  padding: '24px 28px',
                  margin: 0,
                  borderTop: `1px solid ${tokens.colors.surface200}`,
                }}
              >
                Aún no tienes reservas referidas. Comparte tu código para empezar a ganar.
              </p>
            ) : (
              <div style={{ overflowX: 'auto' }}>
                <div style={{ minWidth: '648px' }}>
                  <div
                    className="panel-table-row"
                    style={{
                      height: '36px',
                      backgroundColor: tokens.colors.surface100,
                      padding: '0 28px',
                      fontFamily: tokens.typography.sans,
                      fontSize: '10.5px',
                      fontWeight: 700,
                      letterSpacing: '1.1px',
                      color: tokens.colors.muted,
                      textTransform: 'uppercase',
                    }}
                  >
                    <span>Cliente</span>
                    <span>Tour</span>
                    <span>Personas</span>
                    <span>Estado</span>
                    <span style={{ textAlign: 'right' }}>Comisión</span>
                  </div>

                  <div style={{ padding: '0 28px' }}>
                    {sales.map((sale, index) => {
                      const isConfirmed = sale.status === 'confirmed';
                      const isPending = sale.status === 'pending';
                      const avatarBg = isConfirmed
                        ? tokens.colors.brandTint
                        : isPending
                          ? tokens.colors.goldTint
                          : tokens.colors.coralTint;
                      const commission = sale.status === 'cancelled' ? null : saleCommission(sale);

                      return (
                        <div
                          key={sale.id}
                          className="panel-table-row"
                          style={{
                            height: '64px',
                            borderTop: index === 0 ? 'none' : `1px solid ${tokens.colors.surface200}`,
                            fontFamily: tokens.typography.sans,
                            fontSize: '14px',
                          }}
                        >
                          <div style={{ display: 'flex', alignItems: 'center', gap: '12px', minWidth: 0 }}>
                            <span
                              aria-hidden="true"
                              style={{
                                width: '36px',
                                height: '36px',
                                borderRadius: '50%',
                                backgroundColor: avatarBg,
                                color: tokens.colors.brandDark,
                                fontSize: '12.5px',
                                fontWeight: 700,
                                display: 'inline-flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                                flexShrink: 0,
                              }}
                            >
                              {initialsOf(sale.customer_name)}
                            </span>
                            <span style={ellipsis({ fontSize: '15px', fontWeight: 600, color: tokens.colors.ink })}>
                              {sale.customer_name}
                            </span>
                          </div>
                          <span style={ellipsis({ color: tokens.colors.ink })}>{sale.tour?.title ?? 'Tour'}</span>
                          <span style={ellipsis({ color: tokens.colors.muted })}>
                            {plural(sale.people_count, 'persona', 'personas')}
                          </span>
                          <span>
                            {isConfirmed && <Badge variant="confirmed" style={{ height: '22px' }}>Confirmada</Badge>}
                            {isPending && <Badge variant="pending" style={{ height: '22px' }}>Pendiente</Badge>}
                            {!isConfirmed && !isPending && (
                              <Badge variant="cancelled" style={{ height: '22px' }}>Cancelada</Badge>
                            )}
                          </span>
                          <span
                            style={{
                              textAlign: 'right',
                              fontSize: '15px',
                              fontWeight: 700,
                              color: tokens.colors.ink,
                              whiteSpace: 'nowrap',
                            }}
                          >
                            {commission === null ? '—' : formatCOP(commission)}
                            {isConfirmed && isCommissionPaid(sale) && (
                              <span
                                style={{
                                  display: 'block',
                                  fontSize: '12px',
                                  lineHeight: '16px',
                                  fontWeight: 600,
                                  color: tokens.colors.brand,
                                }}
                              >
                                Pagada
                              </span>
                            )}
                          </span>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>
            )}
          </section>
        </div>

        {/* Comisión por tour */}
        <section id="tours-para-compartir" style={{ marginTop: '44px', scrollMarginTop: '96px' }}>
          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'flex-end',
              flexWrap: 'wrap',
              gap: '8px 24px',
              marginBottom: '26px',
            }}
          >
            <div>
              <p
                style={{
                  ...eyebrow,
                  fontSize: '12px',
                  letterSpacing: '1.6px',
                  color: tokens.colors.coralInk,
                  marginBottom: '10px',
                }}
              >
                Tours para compartir
              </p>
              <h2
                style={{
                  fontFamily: tokens.typography.display,
                  fontSize: '30px',
                  lineHeight: '36px',
                  fontWeight: 600,
                  color: tokens.colors.brandDark,
                  margin: 0,
                }}
              >
                Comisión por tour
              </h2>
            </div>
            <p
              style={{
                fontFamily: tokens.typography.sans,
                fontSize: '14.5px',
                lineHeight: '20px',
                color: tokens.colors.muted,
                margin: '0 0 4px',
              }}
            >
              Cada enlace ya incluye tu código.
            </p>
          </div>

          {tours.length === 0 ? (
            <p style={{ fontFamily: tokens.typography.sans, fontSize: '15px', color: tokens.colors.muted, margin: 0 }}>
              No hay tours activos para compartir en este momento.
            </p>
          ) : (
            <div className="grid-3" style={{ gap: '24px' }}>
              {tours.map((tour) => {
                const isCopied = copiedTourId === tour.id;
                return (
                  <div
                    key={tour.id}
                    style={{
                      backgroundColor: '#FFFFFF',
                      border: cardBorder,
                      borderRadius: '24px',
                      padding: '20px',
                      minWidth: 0,
                    }}
                  >
                    <div style={{ display: 'flex', gap: '20px', marginBottom: '24px' }}>
                      <div
                        style={{
                          width: '92px',
                          height: '92px',
                          borderRadius: '16px',
                          overflow: 'hidden',
                          flexShrink: 0,
                        }}
                      >
                        <TourCoverIllustration category={tour.category} width="100%" height="100%" />
                      </div>
                      <div style={{ display: 'flex', flexDirection: 'column', minWidth: 0, minHeight: '92px' }}>
                        <h3
                          style={{
                            fontFamily: tokens.typography.sans,
                            fontSize: '16px',
                            lineHeight: '22px',
                            fontWeight: 600,
                            color: tokens.colors.ink,
                            margin: 0,
                          }}
                        >
                          {tour.title}
                        </h3>
                        <div style={{ marginTop: 'auto', paddingTop: '8px' }}>
                          <Badge variant="pending" style={{ height: '26px', fontSize: '11.5px', fontWeight: 700 }}>
                            Comisión {tour.commission_pct} %
                          </Badge>
                          <p
                            style={{
                              fontFamily: tokens.typography.sans,
                              fontSize: '12.5px',
                              lineHeight: '16px',
                              color: tokens.colors.muted,
                              margin: '8px 0 0',
                            }}
                          >
                            Desde {formatCOP(tour.price_cop)}
                          </p>
                        </div>
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={() => copyTourLink(tour)}
                      style={{
                        width: '100%',
                        height: '40px',
                        borderRadius: '20px',
                        border: 'none',
                        backgroundColor: isCopied ? tokens.colors.brandTint : tokens.colors.surface200,
                        color: isCopied ? tokens.colors.brandDark : tokens.colors.ink,
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        gap: '10px',
                        fontFamily: tokens.typography.sans,
                        fontSize: '13.5px',
                        fontWeight: 600,
                        cursor: 'pointer',
                      }}
                    >
                      {isCopied ? <CheckCheck size={16} /> : <Link2 size={16} />}
                      {isCopied ? '¡Enlace copiado!' : 'Copiar enlace con mi código'}
                    </button>
                  </div>
                );
              })}
            </div>
          )}
        </section>
      </main>

      <footer style={{ maxWidth: '1248px', width: '100%', margin: '64px auto 0', padding: '0 24px' }}>
        <div
          style={{
            borderTop: `1px solid ${tokens.colors.surface200}`,
            padding: '22px 0 31px',
            display: 'flex',
            justifyContent: 'space-between',
            flexWrap: 'wrap',
            gap: '8px 24px',
            fontFamily: tokens.typography.sans,
            fontSize: '13px',
            lineHeight: '18px',
            color: tokens.colors.muted,
          }}
        >
          <span>© 2026 Andemar. Todos los derechos reservados.</span>
          <Link href="/terminos" style={{ fontWeight: 500, color: 'inherit', textDecoration: 'none' }}>Términos y privacidad</Link>
        </div>
      </footer>
    </div>
  );
}

function ellipsis(style: React.CSSProperties): React.CSSProperties {
  return { whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis', minWidth: 0, ...style };
}
