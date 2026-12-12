'use client';

import { useCallback, useEffect, useState } from 'react';
import { RefreshCw } from 'lucide-react';
import tokens from '@/lib/tokens';
import { formatCOP } from '@/lib/format';
import { adminAuthHeaders, pillButton } from '@/components/admin/AdminBookingsTab';
import type { SellerCommissionSummary } from '@/app/api/admin/commissions/route';

// Comisiones por vendedor: cuánto ganó (reservas confirmadas), cuánto se le pagó y cuánto falta.
// "Marcar como pagado" registra el pago de todo lo pendiente de ese vendedor. El dinero se le
// transfiere por fuera (Nequi, banco…); aquí solo queda anotado quién lo marcó y cuándo.

function formatDay(iso: string): string {
  return new Date(iso).toLocaleDateString('es-CO', { day: 'numeric', month: 'short', year: 'numeric' });
}

export default function AdminCommissionsTab() {
  const [sellers, setSellers] = useState<SellerCommissionSummary[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [confirmId, setConfirmId] = useState<string | null>(null);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [message, setMessage] = useState<{ ok: boolean; text: string } | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    setLoadError(null);
    try {
      const res = await fetch('/api/admin/commissions', { headers: await adminAuthHeaders() });
      const data = (await res.json().catch(() => ({}))) as { sellers?: SellerCommissionSummary[]; error?: string };
      if (!res.ok || !data.sellers) setLoadError(data.error ?? 'No se pudieron cargar las comisiones.');
      else setSellers(data.sellers);
    } catch {
      setLoadError('Error de conexión al cargar las comisiones.');
    }
    setLoading(false);
  }, []);

  useEffect(() => {
    void Promise.resolve().then(load);
  }, [load]);

  async function markPaid(seller: SellerCommissionSummary) {
    setBusyId(seller.sellerId);
    setConfirmId(null);
    setMessage(null);
    try {
      const res = await fetch('/api/admin/commissions', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', ...(await adminAuthHeaders()) },
        body: JSON.stringify({ sellerId: seller.sellerId }),
      });
      const data = (await res.json().catch(() => ({}))) as { error?: string; count?: number; totalCop?: number };
      if (!res.ok || data.error) {
        setMessage({ ok: false, text: data.error ?? 'No se pudo marcar el pago.' });
      } else {
        setMessage({
          ok: true,
          text: `Pago a ${seller.name} registrado: ${formatCOP(data.totalCop ?? 0)} (${data.count} ${data.count === 1 ? 'reserva' : 'reservas'}).`,
        });
        await load();
      }
    } catch {
      setMessage({ ok: false, text: 'Error de conexión al marcar el pago.' });
    }
    setBusyId(null);
  }

  const totalDue = sellers.reduce((acc, s) => acc + s.dueCop, 0);
  const totalPaid = sellers.reduce((acc, s) => acc + s.paidCop, 0);
  const sellersDue = sellers.filter((s) => s.dueCop > 0).length;

  return (
    <section style={{ fontFamily: tokens.typography.sans }}>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '16px', marginBottom: '24px' }}>
        {[
          { label: 'Por pagar', value: formatCOP(totalDue), hint: `${sellersDue} ${sellersDue === 1 ? 'vendedor' : 'vendedores'} con saldo` },
          { label: 'Pagado', value: formatCOP(totalPaid), hint: 'Comisiones ya transferidas' },
          { label: 'Vendedores con ventas', value: String(sellers.length), hint: 'Al menos una reserva referida' },
        ].map((card) => (
          <div
            key={card.label}
            style={{ backgroundColor: '#FFFFFF', border: `1px solid ${tokens.colors.sand}`, borderRadius: '16px', padding: '16px 20px' }}
          >
            <div style={{ fontSize: '11px', fontWeight: 700, letterSpacing: '1.2px', textTransform: 'uppercase', color: tokens.colors.muted }}>
              {card.label}
            </div>
            <div style={{ fontFamily: tokens.typography.display, fontSize: '28px', fontWeight: 600, color: tokens.colors.brandDark, marginTop: '4px' }}>
              {card.value}
            </div>
            <div style={{ fontSize: '13px', color: tokens.colors.muted, marginTop: '2px' }}>{card.hint}</div>
          </div>
        ))}
      </div>

      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '16px', marginBottom: '16px' }}>
        <p style={{ margin: 0, fontSize: '14px', lineHeight: '20px', color: tokens.colors.muted, maxWidth: '640px' }}>
          Solo cuentan las reservas confirmadas. Transfiere el dinero al vendedor y luego márcalo aquí como pagado: queda
          registrado quién lo marcó y cuándo. Si te equivocas, deshaz el pago de cada reserva en la pestaña Reservas.
        </p>
        <button
          type="button"
          onClick={() => void load()}
          aria-label="Actualizar comisiones"
          style={{ ...pillButton('secondary'), width: '40px', height: '40px', padding: 0, display: 'inline-flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}
        >
          <RefreshCw size={16} />
        </button>
      </div>

      {message && (
        <div
          role="status"
          style={{
            backgroundColor: message.ok ? tokens.colors.brandTint : tokens.colors.coralTint,
            color: message.ok ? tokens.colors.brandDark : tokens.colors.coralDeep,
            borderRadius: '8px',
            padding: '12px 16px',
            fontSize: '14px',
            marginBottom: '16px',
          }}
        >
          {message.text}
        </div>
      )}

      {loading ? (
        <p style={{ color: tokens.colors.muted }}>Cargando comisiones…</p>
      ) : loadError ? (
        <p style={{ color: tokens.colors.coralInk }}>{loadError}</p>
      ) : sellers.length === 0 ? (
        <p style={{ color: tokens.colors.muted }}>Todavía no hay reservas con código de vendedor.</p>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
          {sellers.map((s) => {
            const busy = busyId === s.sellerId;
            return (
              <article
                key={s.sellerId}
                style={{
                  backgroundColor: '#FFFFFF',
                  border: `1px solid ${tokens.colors.sand}`,
                  borderRadius: '16px',
                  padding: '16px 20px',
                  display: 'flex',
                  flexWrap: 'wrap',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  gap: '16px',
                }}
              >
                <div style={{ minWidth: 0 }}>
                  <strong style={{ fontSize: '16px', color: tokens.colors.ink }}>{s.name || 'Vendedor'}</strong>{' '}
                  <span style={{ fontSize: '13px', color: tokens.colors.faint }}>{s.code}</span>
                  <div style={{ fontSize: '14px', lineHeight: '22px', color: tokens.colors.ink, marginTop: '4px' }}>
                    Ganado <strong>{formatCOP(s.earnedCop)}</strong> · Pagado {formatCOP(s.paidCop)} ·{' '}
                    <strong style={{ color: s.dueCop > 0 ? tokens.colors.coralInk : tokens.colors.brandDark }}>
                      Por pagar {formatCOP(s.dueCop)}
                    </strong>
                  </div>
                  <div style={{ fontSize: '13px', lineHeight: '20px', color: tokens.colors.muted }}>
                    {s.confirmedCount} {s.confirmedCount === 1 ? 'reserva confirmada' : 'reservas confirmadas'}
                    {s.pendingCount > 0 ? ` · ${s.pendingCount} por confirmar` : ''}
                    {s.lastPaidAt ? ` · último pago ${formatDay(s.lastPaidAt)}` : ''}
                  </div>
                </div>

                {s.dueCop > 0 && (
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px', alignItems: 'center' }}>
                    {confirmId === s.sellerId ? (
                      <>
                        <span style={{ fontSize: '13px', color: tokens.colors.ink }}>
                          ¿Ya le transferiste {formatCOP(s.dueCop)}?
                        </span>
                        <button type="button" disabled={busy} onClick={() => markPaid(s)} style={pillButton('primary')}>
                          Sí, marcar pagado
                        </button>
                        <button type="button" disabled={busy} onClick={() => setConfirmId(null)} style={pillButton('secondary')}>
                          No
                        </button>
                      </>
                    ) : (
                      <button type="button" disabled={busy} onClick={() => setConfirmId(s.sellerId)} style={pillButton('primary')}>
                        {busy ? 'Guardando…' : `Marcar ${formatCOP(s.dueCop)} como pagado`}
                      </button>
                    )}
                  </div>
                )}
              </article>
            );
          })}
        </div>
      )}
    </section>
  );
}
