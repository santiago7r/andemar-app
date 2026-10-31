'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Compass, Copy, Check, MessageSquare, Link2, CheckCheck } from 'lucide-react';
import tokens from '@/lib/tokens';
import { supabase } from '@/lib/supabase';
import type { Profile, Booking, Tour } from '@/lib/types';
import TourCoverIllustration from '@/components/TourCoverIllustration';
import Badge from '@/components/Badge';

interface SaleItem extends Booking {
  tour?: Tour;
}

export default function PanelVendedorPage() {
  const router = useRouter();
  const [profile, setProfile] = useState<Profile | null>(null);
  const [sales, setSales] = useState<SaleItem[]>([]);
  const [tours, setTours] = useState<Tour[]>([]);
  const [loading, setLoading] = useState(true);
  const [copiedCode, setCopiedCode] = useState(false);
  const [copiedLink, setCopiedLink] = useState(false);
  const [copiedTourId, setCopiedTourId] = useState<string | null>(null);
  const [origin, setOrigin] = useState('');

  useEffect(() => {
    setOrigin(window.location.origin);

    async function loadData() {
      const {
        data: { user },
      } = await supabase.auth.getUser();

      if (!user) {
        router.replace('/iniciar-sesion');
        return;
      }

      // 1. Perfil del vendedor
      const { data: profileRes } = await supabase
        .from('profiles')
        .select('*')
        .eq('id', user.id)
        .maybeSingle();

      const prof = profileRes as Profile | null;
      setProfile(prof);

      if (prof && prof.role === 'seller') {
        // 2. Reservas referidas
        const { data: salesData } = await supabase
          .from('bookings')
          .select('*, tour:tours(*)')
          .eq('referrer_id', user.id)
          .order('created_at', { ascending: false });

        setSales((salesData as SaleItem[]) ?? []);

        // 3. Tours activos para la sección "Comisión por tour"
        const { data: toursData } = await supabase
          .from('tours')
          .select('*')
          .eq('active', true)
          .order('title');

        setTours((toursData as Tour[]) ?? []);
      }

      setLoading(false);
    }

    loadData();
  }, [router]);

  if (loading) {
    return (
      <div style={{ backgroundColor: tokens.colors.surface100, minHeight: 'calc(100vh - 76px)', padding: '60px 24px' }}>
        <div style={{ maxWidth: '1240px', margin: '0 auto', fontFamily: tokens.typography.sans, color: tokens.colors.muted }}>
          Cargando panel de vendedor…
        </div>
      </div>
    );
  }

  if (!profile || profile.role !== 'seller') {
    return (
      <div style={{ backgroundColor: tokens.colors.surface100, minHeight: 'calc(100vh - 76px)', padding: '60px 24px' }}>
        <div style={{ maxWidth: '600px', margin: '0 auto', textAlign: 'center' }}>
          <h2 style={{ fontFamily: tokens.typography.display, fontSize: '32px', color: tokens.colors.brandDark, marginBottom: '12px' }}>
            Acceso exclusivo para vendedores
          </h2>
          <p style={{ fontFamily: tokens.typography.sans, fontSize: '16px', color: tokens.colors.muted, marginBottom: '28px' }}>
            Tu cuenta actual no tiene rol de vendedor.
          </p>
          <div style={{ display: 'flex', gap: '16px', justifyContent: 'center' }}>
            <Link
              href="/mis-reservas"
              style={{
                backgroundColor: tokens.colors.brand,
                color: tokens.colors.surface100,
                padding: '12px 24px',
                borderRadius: '24px',
                fontFamily: tokens.typography.sans,
                fontWeight: 600,
                textDecoration: 'none',
              }}
            >
              Ir a Mis Reservas
            </Link>
            <Link
              href="/registro/vendedor"
              style={{
                backgroundColor: tokens.colors.surface200,
                color: tokens.colors.ink,
                padding: '12px 24px',
                borderRadius: '24px',
                fontFamily: tokens.typography.sans,
                fontWeight: 600,
                textDecoration: 'none',
              }}
            >
              Crear cuenta de vendedor
            </Link>
          </div>
        </div>
      </div>
    );
  }

  // Cálculos de métricas reales
  const confirmedSales = sales.filter((s) => s.status === 'confirmed');
  const pendingSales = sales.filter((s) => s.status === 'pending');
  const totalReferred = sales.length;
  const confirmedCount = confirmedSales.length;
  const pendingCount = pendingSales.length;

  const confirmedCommissions = confirmedSales.reduce((acc, s) => {
    const pct = s.tour?.commission_pct ?? 15;
    const amount = Number(s.amount_cop) || (s.tour?.price_cop ? s.tour.price_cop * s.people_count : 0);
    return acc + (amount * pct) / 100;
  }, 0);

  const pendingCommissions = pendingSales.reduce((acc, s) => {
    const pct = s.tour?.commission_pct ?? 15;
    const amount = Number(s.amount_cop) || (s.tour?.price_cop ? s.tour.price_cop * s.people_count : 0);
    return acc + (amount * pct) / 100;
  }, 0);

  const confirmationRate = totalReferred > 0 ? Math.round((confirmedCount / totalReferred) * 100) : 0;

  const formatCOP = (val: number) =>
    new Intl.NumberFormat('es-CO', {
      style: 'currency',
      currency: 'COP',
      maximumFractionDigits: 0,
    }).format(val);

  const referralLink = `${origin}/?ref=${profile.referral_code}`;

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
    const link = `${origin}/tours/${tour.slug}?ref=${profile.referral_code}`;
    await navigator.clipboard.writeText(link);
    setCopiedTourId(tour.id);
    setTimeout(() => setCopiedTourId(null), 2000);
  };

  const firstName = profile.full_name.split(' ')[0];

  return (
    <div style={{ backgroundColor: tokens.colors.surface100, minHeight: 'calc(100vh - 76px)', display: 'flex', flexDirection: 'column' }}>
      <main
        style={{
          maxWidth: '1240px',
          margin: '0 auto',
          padding: '40px 24px 80px',
          flex: 1,
          width: '100%',
        }}
      >
        {/* Encabezado Principal */}
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'flex-start',
            flexWrap: 'wrap',
            gap: '20px',
            marginBottom: '36px',
          }}
        >
          <div>
            <h1
              style={{
                fontFamily: tokens.typography.display,
                fontSize: 'clamp(32px, 4vw, 40px)',
                fontWeight: 600,
                color: tokens.colors.brandDark,
                margin: '0 0 8px 0',
              }}
            >
              Hola, {firstName}
            </h1>
            <p
              style={{
                fontFamily: tokens.typography.sans,
                fontSize: '16px',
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
              height: '50px',
              borderRadius: '25px',
              border: `1.5px solid ${tokens.colors.brandDark}`,
              backgroundColor: 'transparent',
              color: tokens.colors.brandDark,
              display: 'inline-flex',
              alignItems: 'center',
              gap: '10px',
              padding: '0 24px',
              fontFamily: tokens.typography.sans,
              fontSize: '15px',
              fontWeight: 600,
              textDecoration: 'none',
              transition: 'background-color 0.15s ease',
            }}
          >
            <Compass size={18} />
            <span>Ver tours para compartir</span>
          </a>
        </div>

        {/* 4 Tarjetas de Métricas en una Fila */}
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))',
            gap: '20px',
            marginBottom: '32px',
          }}
        >
          {/* Métrica 1: Comisión Confirmada */}
          <div
            style={{
              backgroundColor: tokens.colors.brandDark,
              borderRadius: '24px',
              padding: '24px',
              color: tokens.colors.surface100,
              boxShadow: '0 4px 16px rgba(27, 77, 62, 0.12)',
            }}
          >
            <span
              style={{
                fontFamily: tokens.typography.sans,
                fontSize: '11px',
                fontWeight: 700,
                letterSpacing: '1.2px',
                color: tokens.colors.mist,
                display: 'block',
                textTransform: 'uppercase',
                marginBottom: '10px',
              }}
            >
              COMISIÓN CONFIRMADA
            </span>
            <div
              style={{
                fontFamily: tokens.typography.display,
                fontSize: '40px',
                fontWeight: 600,
                color: tokens.colors.surface100,
                lineHeight: 1.1,
                marginBottom: '10px',
              }}
            >
              {formatCOP(confirmedCommissions)}
            </div>
            <span
              style={{
                fontFamily: tokens.typography.sans,
                fontSize: '13px',
                color: tokens.colors.mist,
              }}
            >
              {confirmedCount} {confirmedCount === 1 ? 'reserva confirmada' : 'reservas confirmadas'}
            </span>
          </div>

          {/* Métrica 2: Por Confirmar */}
          <div
            style={{
              backgroundColor: '#FFFFFF',
              borderRadius: '24px',
              border: `1px solid ${tokens.colors.sand}`,
              padding: '24px',
              boxShadow: '0 4px 16px rgba(0,0,0,0.03)',
            }}
          >
            <span
              style={{
                fontFamily: tokens.typography.sans,
                fontSize: '11px',
                fontWeight: 700,
                letterSpacing: '1.2px',
                color: tokens.colors.muted,
                display: 'block',
                textTransform: 'uppercase',
                marginBottom: '10px',
              }}
            >
              POR CONFIRMAR
            </span>
            <div
              style={{
                fontFamily: tokens.typography.display,
                fontSize: '40px',
                fontWeight: 600,
                color: tokens.colors.brandDark,
                lineHeight: 1.1,
                marginBottom: '10px',
              }}
            >
              {formatCOP(pendingCommissions)}
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
              <div style={{ width: '8px', height: '8px', borderRadius: '50%', backgroundColor: tokens.colors.accentGold }} />
              <span
                style={{
                  fontFamily: tokens.typography.sans,
                  fontSize: '13px',
                  color: tokens.colors.muted,
                }}
              >
                {pendingCount} {pendingCount === 1 ? 'reserva pendiente' : 'reservas pendientes'}
              </span>
            </div>
          </div>

          {/* Métrica 3: Reservas Referidas */}
          <div
            style={{
              backgroundColor: '#FFFFFF',
              borderRadius: '24px',
              border: `1px solid ${tokens.colors.sand}`,
              padding: '24px',
              boxShadow: '0 4px 16px rgba(0,0,0,0.03)',
            }}
          >
            <span
              style={{
                fontFamily: tokens.typography.sans,
                fontSize: '11px',
                fontWeight: 700,
                letterSpacing: '1.2px',
                color: tokens.colors.muted,
                display: 'block',
                textTransform: 'uppercase',
                marginBottom: '10px',
              }}
            >
              RESERVAS REFERIDAS
            </span>
            <div
              style={{
                fontFamily: tokens.typography.display,
                fontSize: '40px',
                fontWeight: 600,
                color: tokens.colors.brandDark,
                lineHeight: 1.1,
                marginBottom: '10px',
              }}
            >
              {totalReferred}
            </div>
            <span
              style={{
                fontFamily: tokens.typography.sans,
                fontSize: '13px',
                color: tokens.colors.muted,
              }}
            >
              Llegaron con tu código
            </span>
          </div>

          {/* Métrica 4: Tasa de Confirmación (F4) */}
          <div
            style={{
              backgroundColor: '#FFFFFF',
              borderRadius: '24px',
              border: `1px solid ${tokens.colors.sand}`,
              padding: '24px',
              boxShadow: '0 4px 16px rgba(0,0,0,0.03)',
            }}
          >
            <span
              style={{
                fontFamily: tokens.typography.sans,
                fontSize: '11px',
                fontWeight: 700,
                letterSpacing: '1.2px',
                color: tokens.colors.muted,
                display: 'block',
                textTransform: 'uppercase',
                marginBottom: '10px',
              }}
            >
              TASA DE CONFIRMACIÓN
            </span>
            <div
              style={{
                fontFamily: tokens.typography.display,
                fontSize: '40px',
                fontWeight: 600,
                color: tokens.colors.brandDark,
                lineHeight: 1.1,
                marginBottom: '10px',
              }}
            >
              {confirmationRate} %
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
              <div style={{ width: '8px', height: '8px', borderRadius: '50%', backgroundColor: tokens.colors.brand }} />
              <span
                style={{
                  fontFamily: tokens.typography.sans,
                  fontSize: '13px',
                  color: tokens.colors.muted,
                }}
              >
                {confirmedCount} de {totalReferred} reservas
              </span>
            </div>
          </div>
        </div>

        {/* Sección Media: Tarjeta de Código (Izq) y Tabla de Reservas Referidas (Der) */}
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(360px, 1fr))',
            gap: '24px',
            marginBottom: '64px',
            alignItems: 'start',
          }}
        >
          {/* Tarjeta de Código de Vendedor */}
          <div
            style={{
              backgroundColor: '#FFFFFF',
              borderRadius: '28px',
              border: `1px solid ${tokens.colors.sand}`,
              padding: '32px',
              boxShadow: '0 4px 20px rgba(30, 42, 36, 0.04)',
            }}
          >
            <span
              style={{
                fontFamily: tokens.typography.sans,
                fontSize: '11px',
                fontWeight: 700,
                letterSpacing: '1.2px',
                color: tokens.colors.muted,
                display: 'block',
                textTransform: 'uppercase',
                marginBottom: '12px',
              }}
            >
              TU CÓDIGO DE VENDEDOR
            </span>

            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                marginBottom: '24px',
              }}
            >
              <span
                style={{
                  fontFamily: tokens.typography.sans,
                  fontSize: 'clamp(28px, 4vw, 40px)',
                  fontWeight: 700,
                  letterSpacing: '4px',
                  color: tokens.colors.brandDark,
                }}
              >
                {profile.referral_code}
              </span>

              <button
                type="button"
                onClick={copyCode}
                style={{
                  backgroundColor: tokens.colors.surface200,
                  border: 'none',
                  borderRadius: '22px',
                  padding: '10px 20px',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '6px',
                  cursor: 'pointer',
                  fontFamily: tokens.typography.sans,
                  fontSize: '14px',
                  fontWeight: 600,
                  color: tokens.colors.ink,
                }}
              >
                {copiedCode ? <CheckCheck size={16} color={tokens.colors.brand} /> : <Copy size={16} />}
                <span>{copiedCode ? 'Copiado' : 'Copiar'}</span>
              </button>
            </div>

            <div
              style={{
                height: '1px',
                backgroundColor: tokens.colors.surface200,
                marginBottom: '24px',
              }}
            />

            <span
              style={{
                fontFamily: tokens.typography.sans,
                fontSize: '11px',
                fontWeight: 700,
                letterSpacing: '1.2px',
                color: tokens.colors.muted,
                display: 'block',
                textTransform: 'uppercase',
                marginBottom: '10px',
              }}
            >
              TU ENLACE
            </span>

            {/* Caja de Enlace */}
            <div
              style={{
                backgroundColor: tokens.colors.surface200,
                borderRadius: '14px',
                padding: '14px 16px',
                display: 'flex',
                alignItems: 'center',
                gap: '10px',
                marginBottom: '16px',
              }}
            >
              <Link2 size={18} color={tokens.colors.brand} />
              <span
                style={{
                  fontFamily: tokens.typography.sans,
                  fontSize: '14.5px',
                  fontWeight: 500,
                  color: tokens.colors.ink,
                  overflow: 'hidden',
                  textOverflow: 'ellipsis',
                  whiteSpace: 'nowrap',
                }}
              >
                {referralLink}
              </span>
            </div>

            {/* Botón Copiar enlace */}
            <button
              type="button"
              onClick={copyGeneralLink}
              style={{
                width: '100%',
                height: '52px',
                borderRadius: '26px',
                backgroundColor: tokens.colors.brand,
                color: tokens.colors.surface100,
                border: 'none',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '8px',
                fontFamily: tokens.typography.sans,
                fontSize: '15px',
                fontWeight: 600,
                cursor: 'pointer',
                boxShadow: '0 4px 12px rgba(14, 124, 144, 0.2)',
                marginBottom: '12px',
              }}
            >
              {copiedLink ? <CheckCheck size={18} /> : <Copy size={18} />}
              <span>{copiedLink ? '¡Enlace copiado!' : 'Copiar enlace'}</span>
            </button>

            {/* Botón Compartir por WhatsApp */}
            <a
              href={`https://wa.me/?text=${encodeURIComponent(
                `¡Hola! Te recomiendo viajar con Andemar. Puedes reservar tours increíbles en Colombia con mi enlace de vendedor: ${referralLink}`
              )}`}
              target="_blank"
              rel="noopener noreferrer"
              style={{
                width: '100%',
                height: '50px',
                borderRadius: '25px',
                border: `1.5px solid ${tokens.colors.brandDark}`,
                backgroundColor: 'transparent',
                color: tokens.colors.brandDark,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '8px',
                fontFamily: tokens.typography.sans,
                fontSize: '15px',
                fontWeight: 600,
                textDecoration: 'none',
                marginBottom: '16px',
              }}
            >
              <MessageSquare size={18} />
              <span>Compartir por WhatsApp</span>
            </a>

            <p
              style={{
                fontFamily: tokens.typography.sans,
                fontSize: '13px',
                color: tokens.colors.muted,
                margin: 0,
                lineHeight: 1.4,
              }}
            >
              Cada reserva que llegue con tu código queda asociada a ti.
            </p>
          </div>

          {/* Tabla de Reservas Referidas */}
          <div
            style={{
              backgroundColor: '#FFFFFF',
              borderRadius: '28px',
              border: `1px solid ${tokens.colors.sand}`,
              padding: '32px',
              boxShadow: '0 4px 20px rgba(30, 42, 36, 0.04)',
              overflowX: 'auto',
            }}
          >
            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                marginBottom: '20px',
              }}
            >
              <h2
                style={{
                  fontFamily: tokens.typography.sans,
                  fontSize: '20px',
                  fontWeight: 600,
                  color: tokens.colors.ink,
                  margin: 0,
                }}
              >
                Reservas referidas
              </h2>
              <span
                style={{
                  fontFamily: tokens.typography.sans,
                  fontSize: '14px',
                  fontWeight: 600,
                  color: tokens.colors.brand,
                }}
              >
                {sales.length} en total
              </span>
            </div>

            {sales.length === 0 ? (
              <div style={{ padding: '40px 16px', textAlign: 'center' }}>
                <p style={{ fontFamily: tokens.typography.sans, fontSize: '15px', color: tokens.colors.muted, margin: 0 }}>
                  Aún no tienes reservas referidas. Comparte tu código para empezar a ganar.
                </p>
              </div>
            ) : (
              <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
                <thead>
                  <tr style={{ backgroundColor: tokens.colors.surface100, borderBottom: `1px solid ${tokens.colors.surface200}` }}>
                    <th style={{ padding: '10px 14px', fontFamily: tokens.typography.sans, fontSize: '10.5px', fontWeight: 700, letterSpacing: '1.1px', color: tokens.colors.muted, textTransform: 'uppercase' }}>
                      CLIENTE
                    </th>
                    <th style={{ padding: '10px 14px', fontFamily: tokens.typography.sans, fontSize: '10.5px', fontWeight: 700, letterSpacing: '1.1px', color: tokens.colors.muted, textTransform: 'uppercase' }}>
                      TOUR
                    </th>
                    <th style={{ padding: '10px 14px', fontFamily: tokens.typography.sans, fontSize: '10.5px', fontWeight: 700, letterSpacing: '1.1px', color: tokens.colors.muted, textTransform: 'uppercase' }}>
                      PERSONAS
                    </th>
                    <th style={{ padding: '10px 14px', fontFamily: tokens.typography.sans, fontSize: '10.5px', fontWeight: 700, letterSpacing: '1.1px', color: tokens.colors.muted, textTransform: 'uppercase' }}>
                      ESTADO
                    </th>
                    <th style={{ padding: '10px 14px', fontFamily: tokens.typography.sans, fontSize: '10.5px', fontWeight: 700, letterSpacing: '1.1px', color: tokens.colors.muted, textTransform: 'uppercase', textAlign: 'right' }}>
                      COMISIÓN
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {sales.map((sale) => {
                    const initials = sale.customer_name
                      .split(' ')
                      .map((n: string) => n[0])
                      .slice(0, 2)
                      .join('')
                      .toUpperCase();
                    const isConfirmed = sale.status === 'confirmed';
                    const isPending = sale.status === 'pending';
                    const commissionPct = sale.tour?.commission_pct ?? 15;
                    const amount = Number(sale.amount_cop) || (sale.tour?.price_cop ? sale.tour.price_cop * sale.people_count : 0);
                    const commissionCop = (amount * commissionPct) / 100;

                    return (
                      <tr key={sale.id} style={{ borderBottom: `1px solid ${tokens.colors.surface200}` }}>
                        {/* Cliente */}
                        <td style={{ padding: '16px 14px' }}>
                          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                            <div
                              style={{
                                width: '36px',
                                height: '36px',
                                borderRadius: '50%',
                                backgroundColor: isConfirmed ? tokens.colors.brandTint : isPending ? tokens.colors.goldTint : tokens.colors.coralTint,
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                                fontFamily: tokens.typography.sans,
                                fontSize: '12.5px',
                                fontWeight: 700,
                                color: isConfirmed ? tokens.colors.brandDark : isPending ? tokens.colors.accentGold : tokens.colors.coralDeep,
                                flexShrink: 0,
                              }}
                            >
                              {initials}
                            </div>
                            <span style={{ fontFamily: tokens.typography.sans, fontSize: '15px', fontWeight: 600, color: tokens.colors.ink }}>
                              {sale.customer_name}
                            </span>
                          </div>
                        </td>

                        {/* Tour */}
                        <td style={{ padding: '16px 14px', fontFamily: tokens.typography.sans, fontSize: '14px', color: tokens.colors.ink }}>
                          {sale.tour?.title?.split('·')[0].trim() || 'Tour en Colombia'}
                        </td>

                        {/* Personas */}
                        <td style={{ padding: '16px 14px', fontFamily: tokens.typography.sans, fontSize: '14px', color: tokens.colors.muted }}>
                          {sale.people_count} {sale.people_count === 1 ? 'persona' : 'personas'}
                        </td>

                        {/* Estado */}
                        <td style={{ padding: '16px 14px' }}>
                          {isConfirmed && <Badge variant="confirmed">Confirmada</Badge>}
                          {isPending && <Badge variant="pending">Pendiente</Badge>}
                          {!isConfirmed && !isPending && <Badge variant="cancelled">Cancelada</Badge>}
                        </td>

                        {/* Comisión */}
                        <td style={{ padding: '16px 14px', textAlign: 'right', fontFamily: tokens.typography.sans, fontSize: '15px', fontWeight: 700, color: tokens.colors.ink }}>
                          {isConfirmed ? formatCOP(commissionCop) : isPending ? formatCOP(commissionCop) : '—'}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            )}
          </div>
        </div>

        {/* Sección Inferior: TOURS PARA COMPARTIR (F4) */}
        <section id="tours-para-compartir">
          <span
            style={{
              fontFamily: tokens.typography.sans,
              fontSize: '12px',
              fontWeight: 700,
              letterSpacing: '1.6px',
              color: tokens.colors.coralInk,
              textTransform: 'uppercase',
              display: 'block',
              marginBottom: '10px',
            }}
          >
            TOURS PARA COMPARTIR
          </span>

          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'baseline',
              flexWrap: 'wrap',
              gap: '12px',
              marginBottom: '32px',
            }}
          >
            <h2
              style={{
                fontFamily: tokens.typography.display,
                fontSize: '30px',
                fontWeight: 600,
                color: tokens.colors.brandDark,
                margin: 0,
              }}
            >
              Comisión por tour
            </h2>
            <span
              style={{
                fontFamily: tokens.typography.sans,
                fontSize: '14.5px',
                color: tokens.colors.muted,
              }}
            >
              Cada enlace ya incluye tu código.
            </span>
          </div>

          {/* Grid de Tours para Compartir */}
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fill, minmax(340px, 1fr))',
              gap: '24px',
            }}
          >
            {tours.map((tour) => {
              const formattedPrice = new Intl.NumberFormat('es-CO', {
                style: 'currency',
                currency: 'COP',
                maximumFractionDigits: 0,
              }).format(tour.price_cop);
              const isCopied = copiedTourId === tour.id;

              return (
                <div
                  key={tour.id}
                  style={{
                    backgroundColor: '#FFFFFF',
                    borderRadius: '24px',
                    border: `1px solid ${tokens.colors.sand}`,
                    padding: '24px',
                    display: 'flex',
                    flexDirection: 'column',
                    justifyContent: 'space-between',
                    boxShadow: '0 4px 16px rgba(0,0,0,0.03)',
                  }}
                >
                  <div style={{ display: 'flex', gap: '16px', marginBottom: '20px' }}>
                    {/* Miniatura */}
                    <div
                      style={{
                        width: '76px',
                        height: '76px',
                        borderRadius: '16px',
                        overflow: 'hidden',
                        flexShrink: 0,
                      }}
                    >
                      <TourCoverIllustration category={tour.category} width="100%" height="100%" />
                    </div>

                    <div style={{ flex: 1, minWidth: 0 }}>
                      <h3
                        style={{
                          margin: '0 0 8px 0',
                          fontFamily: tokens.typography.sans,
                          fontSize: '16px',
                          fontWeight: 600,
                          color: tokens.colors.ink,
                          overflow: 'hidden',
                          textOverflow: 'ellipsis',
                          whiteSpace: 'nowrap',
                        }}
                      >
                        {tour.title}
                      </h3>

                      <div
                        style={{
                          display: 'inline-block',
                          backgroundColor: tokens.colors.goldTint,
                          color: '#5C3F06',
                          fontFamily: tokens.typography.sans,
                          fontSize: '11.5px',
                          fontWeight: 700,
                          padding: '4px 10px',
                          borderRadius: '8px',
                          marginBottom: '6px',
                        }}
                      >
                        Comisión {tour.commission_pct}%
                      </div>

                      <div
                        style={{
                          fontFamily: tokens.typography.sans,
                          fontSize: '12.5px',
                          color: tokens.colors.muted,
                        }}
                      >
                        Desde {formattedPrice}
                      </div>
                    </div>
                  </div>

                  {/* Botón Copiar enlace con mi código */}
                  <button
                    type="button"
                    onClick={() => copyTourLink(tour)}
                    style={{
                      width: '100%',
                      height: '42px',
                      borderRadius: '21px',
                      backgroundColor: tokens.colors.surface200,
                      border: 'none',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      gap: '8px',
                      fontFamily: tokens.typography.sans,
                      fontSize: '13.5px',
                      fontWeight: 600,
                      color: tokens.colors.ink,
                      cursor: 'pointer',
                      transition: 'background-color 0.15s ease',
                    }}
                  >
                    {isCopied ? <Check size={16} color={tokens.colors.brand} /> : <Link2 size={16} />}
                    <span>{isCopied ? '¡Enlace copiado!' : 'Copiar enlace con mi código'}</span>
                  </button>
                </div>
              );
            })}
          </div>
        </section>
      </main>

      {/* Pie simple */}
      <footer
        style={{
          borderTop: `1px solid ${tokens.colors.surface200}`,
          padding: '24px',
          maxWidth: '1240px',
          margin: '0 auto',
          width: '100%',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          flexWrap: 'wrap',
          gap: '12px',
          fontFamily: tokens.typography.sans,
          fontSize: '13px',
          color: tokens.colors.muted,
        }}
      >
        <span>© 2026 Andemar. Todos los derechos reservados.</span>
        <span>Términos y privacidad</span>
      </footer>
    </div>
  );
}
