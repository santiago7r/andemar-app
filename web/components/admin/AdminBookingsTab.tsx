'use client';

import { useCallback, useEffect, useState, type CSSProperties } from 'react';
import { MessageCircle, RefreshCw } from 'lucide-react';
import tokens from '@/lib/tokens';
import { formatCOP } from '@/lib/format';
import { supabase } from '@/lib/supabase';
import Badge from '@/components/Badge';

type BookingStatus = 'pending' | 'confirmed' | 'cancelled';
type Filter = BookingStatus | 'all';

export interface AdminBooking {
  id: string;
  createdAt: string;
  status: BookingStatus;
  customerName: string;
  customerPhone: string;
  peopleCount: number;
  amountCop: number;
  tourTitle: string;
  hasAccount: boolean;
  seller: { name: string; code: string } | null;
  commissionCop: number;
  /** Cuándo se le pagó la comisión al vendedor (null si no se ha pagado) */
  commissionPaidAt: string | null;
  paidOnline: boolean;
}

const FILTERS: { value: Filter; label: string }[] = [
  { value: 'pending', label: 'Pendientes' },
  { value: 'confirmed', label: 'Confirmadas' },
  { value: 'cancelled', label: 'Canceladas' },
  { value: 'all', label: 'Todas' },
];

const STATUS_LABEL: Record<BookingStatus, string> = {
  pending: 'Pendiente',
  confirmed: 'Confirmada',
  cancelled: 'Cancelada',
};

async function authHeaders(): Promise<Record<string, string>> {
  const {
    data: { session },
  } = await supabase.auth.getSession();
  return session ? { Authorization: `Bearer ${session.access_token}` } : {};
}

// Enlace de WhatsApp: los celulares colombianos de 10 dígitos (3xx…) llevan el indicativo 57
function whatsappLink(phone: string): string | null {
  const digits = phone.replace(/\D/g, '');
  if (digits.length < 7) return null;
  const full = digits.length === 10 && digits.startsWith('3') ? `57${digits}` : digits;
  return `https://wa.me/${full}`;
}

function formatDate(iso: string): string {
  return new Date(iso).toLocaleString('es-CO', {
    day: 'numeric',
    month: 'short',
    hour: 'numeric',
    minute: '2-digit',
  });
}

export async function adminAuthHeaders() {
  return authHeaders();
}

export const pillButton = (variant: 'primary' | 'secondary' | 'danger'): CSSProperties => ({
  height: '36px',
  padding: '0 16px',
  borderRadius: '18px',
  border: variant === 'secondary' ? `1.5px solid ${tokens.colors.brandDark}` : 'none',
  backgroundColor:
    variant === 'primary' ? tokens.colors.brand : variant === 'danger' ? tokens.colors.coralTint : 'transparent',
  color:
    variant === 'primary'
      ? tokens.colors.surface100
      : variant === 'danger'
        ? tokens.colors.coralDeep
        : tokens.colors.brandDark,
  fontFamily: tokens.typography.sans,
  fontSize: '13.5px',
  fontWeight: 600,
  cursor: 'pointer',
  whiteSpace: 'nowrap',
});

export default function AdminBookingsTab({ onCountsChange }: { onCountsChange?: (pending: number) => void }) {
  const [bookings, setBookings] = useState<AdminBooking[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [filter, setFilter] = useState<Filter>('pending');
  const [search, setSearch] = useState('');
  const [busyId, setBusyId] = useState<string | null>(null);
  const [confirmCancelId, setConfirmCancelId] = useState<string | null>(null);
  const [message, setMessage] = useState<{ ok: boolean; text: string } | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    setLoadError(null);
    try {
      const res = await fetch('/api/admin/bookings', { headers: await authHeaders() });
      const data = (await res.json().catch(() => ({}))) as { bookings?: AdminBooking[]; error?: string };
      if (!res.ok || !data.bookings) {
        setLoadError(data.error ?? 'No se pudieron cargar las reservas.');
      } else {
        setBookings(data.bookings);
        onCountsChange?.(data.bookings.filter((b) => b.status === 'pending').length);
      }
    } catch {
      setLoadError('Error de conexión al cargar las reservas.');
    }
    setLoading(false);
  }, [onCountsChange]);

  useEffect(() => {
    // Se carga en un callback (no dentro del cuerpo del efecto) para no encadenar renders
    void Promise.resolve().then(load);
  }, [load]);

  async function changeStatus(booking: AdminBooking, status: BookingStatus) {
    setBusyId(booking.id);
    setMessage(null);
    setConfirmCancelId(null);
    try {
      const res = await fetch('/api/admin/bookings', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json', ...(await authHeaders()) },
        body: JSON.stringify({ bookingId: booking.id, status }),
      });
      const data = (await res.json().catch(() => ({}))) as { error?: string };
      if (!res.ok || data.error) {
        setMessage({ ok: false, text: data.error ?? 'No se pudo actualizar la reserva.' });
      } else {
        const verb = status === 'confirmed' ? 'confirmada' : status === 'cancelled' ? 'cancelada' : 'vuelta a pendiente';
        setMessage({ ok: true, text: `Reserva de ${booking.customerName} ${verb}.` });
        const next = bookings.map((b) => (b.id === booking.id ? { ...b, status } : b));
        setBookings(next);
        onCountsChange?.(next.filter((b) => b.status === 'pending').length);
      }
    } catch {
      setMessage({ ok: false, text: 'Error de conexión al actualizar la reserva.' });
    }
    setBusyId(null);
  }

  // Deshacer el pago de la comisión de una reserva (por ejemplo, si se marcó por error)
  async function undoCommissionPayment(booking: AdminBooking) {
    setBusyId(booking.id);
    setMessage(null);
    try {
      const res = await fetch('/api/admin/commissions', {
        method: 'DELETE',
        headers: { 'Content-Type': 'application/json', ...(await authHeaders()) },
        body: JSON.stringify({ bookingId: booking.id }),
      });
      const data = (await res.json().catch(() => ({}))) as { error?: string };
      if (!res.ok || data.error) {
        setMessage({ ok: false, text: data.error ?? 'No se pudo deshacer el pago.' });
      } else {
        setMessage({ ok: true, text: `Pago de la comisión de ${booking.customerName} deshecho: vuelve a estar por pagar.` });
        setBookings(bookings.map((b) => (b.id === booking.id ? { ...b, commissionPaidAt: null } : b)));
      }
    } catch {
      setMessage({ ok: false, text: 'Error de conexión al deshacer el pago.' });
    }
    setBusyId(null);
  }

  const counts: Record<Filter, number> = {
    pending: bookings.filter((b) => b.status === 'pending').length,
    confirmed: bookings.filter((b) => b.status === 'confirmed').length,
    cancelled: bookings.filter((b) => b.status === 'cancelled').length,
    all: bookings.length,
  };

  const q = search.trim().toLowerCase();
  const visible = bookings.filter((b) => {
    if (filter !== 'all' && b.status !== filter) return false;
    if (!q) return true;
    return (
      b.customerName.toLowerCase().includes(q) ||
      b.customerPhone.includes(q) ||
      b.tourTitle.toLowerCase().includes(q) ||
      (b.seller?.name.toLowerCase().includes(q) ?? false) ||
      (b.seller?.code.toLowerCase().includes(q) ?? false)
    );
  });

  const dueCommissions = bookings
    .filter((b) => b.status === 'confirmed' && !b.commissionPaidAt)
    .reduce((acc, b) => acc + b.commissionCop, 0);

  return (
    <section style={{ fontFamily: tokens.typography.sans }}>
      {/* Resumen */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
          gap: '16px',
          marginBottom: '24px',
        }}
      >
        {[
          { label: 'Por confirmar', value: String(counts.pending), hint: 'Solicitudes esperando respuesta' },
          { label: 'Confirmadas', value: String(counts.confirmed), hint: 'Cuentan para las comisiones' },
          { label: 'Comisiones por pagar', value: formatCOP(dueCommissions), hint: 'Se pagan en la pestaña Comisiones' },
        ].map((card) => (
          <div
            key={card.label}
            style={{
              backgroundColor: '#FFFFFF',
              border: `1px solid ${tokens.colors.sand}`,
              borderRadius: '16px',
              padding: '16px 20px',
            }}
          >
            <div
              style={{
                fontSize: '11px',
                fontWeight: 700,
                letterSpacing: '1.2px',
                textTransform: 'uppercase',
                color: tokens.colors.muted,
              }}
            >
              {card.label}
            </div>
            <div
              style={{
                fontFamily: tokens.typography.display,
                fontSize: '28px',
                lineHeight: '34px',
                fontWeight: 600,
                color: tokens.colors.brandDark,
                margin: '4px 0 2px',
              }}
            >
              {card.value}
            </div>
            <div style={{ fontSize: '13px', color: tokens.colors.muted }}>{card.hint}</div>
          </div>
        ))}
      </div>

      {/* Filtros y búsqueda */}
      <div
        style={{
          display: 'flex',
          flexWrap: 'wrap',
          gap: '12px',
          alignItems: 'center',
          justifyContent: 'space-between',
          marginBottom: '16px',
        }}
      >
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
          {FILTERS.map((f) => {
            const active = filter === f.value;
            return (
              <button
                key={f.value}
                type="button"
                onClick={() => setFilter(f.value)}
                style={{
                  height: '36px',
                  padding: '0 16px',
                  borderRadius: '18px',
                  border: 'none',
                  backgroundColor: active ? tokens.colors.brandDark : tokens.colors.surface200,
                  color: active ? tokens.colors.surface100 : tokens.colors.ink,
                  fontSize: '13.5px',
                  fontWeight: 600,
                  cursor: 'pointer',
                }}
              >
                {f.label} ({counts[f.value]})
              </button>
            );
          })}
        </div>
        <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Buscar cliente, teléfono, tour o vendedor"
            style={{
              height: '40px',
              width: '300px',
              maxWidth: '100%',
              borderRadius: '20px',
              border: `1px solid ${tokens.colors.sand}`,
              backgroundColor: '#FFFFFF',
              padding: '0 16px',
              fontSize: '14px',
              color: tokens.colors.ink,
            }}
          />
          <button
            type="button"
            onClick={load}
            aria-label="Actualizar reservas"
            title="Actualizar"
            style={{ ...pillButton('secondary'), width: '40px', height: '40px', padding: 0, display: 'inline-flex', alignItems: 'center', justifyContent: 'center' }}
          >
            <RefreshCw size={16} />
          </button>
        </div>
      </div>

      {message && (
        <div
          role="status"
          style={{
            backgroundColor: message.ok ? tokens.colors.brandTint : tokens.colors.coralTint,
            color: message.ok ? tokens.colors.brandDark : tokens.colors.coralDeep,
            borderRadius: '12px',
            padding: '12px 16px',
            fontSize: '14px',
            marginBottom: '16px',
          }}
        >
          {message.text}
        </div>
      )}

      {/* Lista */}
      {loading ? (
        <p style={{ color: tokens.colors.muted }}>Cargando reservas…</p>
      ) : loadError ? (
        <p style={{ color: tokens.colors.coralInk }}>{loadError}</p>
      ) : visible.length === 0 ? (
        <div
          style={{
            backgroundColor: '#FFFFFF',
            border: `1px solid ${tokens.colors.sand}`,
            borderRadius: '16px',
            padding: '32px',
            textAlign: 'center',
            color: tokens.colors.muted,
          }}
        >
          {filter === 'pending' && !q ? 'No hay reservas pendientes por confirmar.' : 'No hay reservas que coincidan.'}
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
          {visible.map((b) => {
            const wa = whatsappLink(b.customerPhone);
            const busy = busyId === b.id;
            return (
              <article
                key={b.id}
                style={{
                  backgroundColor: '#FFFFFF',
                  border: `1px solid ${tokens.colors.sand}`,
                  borderRadius: '16px',
                  padding: '16px 20px',
                  display: 'grid',
                  gridTemplateColumns: 'minmax(0, 1fr) auto',
                  gap: '12px 24px',
                  alignItems: 'center',
                }}
              >
                <div style={{ minWidth: 0 }}>
                  <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: '8px', marginBottom: '6px' }}>
                    <strong style={{ fontSize: '16px', color: tokens.colors.ink }}>{b.customerName}</strong>
                    <Badge
                      variant={b.status === 'confirmed' ? 'confirmed' : b.status === 'pending' ? 'pending' : 'cancelled'}
                      style={{ height: '22px' }}
                    >
                      {STATUS_LABEL[b.status]}
                    </Badge>
                    {b.paidOnline && (
                      <Badge variant="category" style={{ height: '22px' }}>
                        Pagada en Wompi
                      </Badge>
                    )}
                    <span style={{ fontSize: '13px', color: tokens.colors.faint }}>{formatDate(b.createdAt)}</span>
                  </div>
                  <div style={{ fontSize: '14px', color: tokens.colors.ink, lineHeight: '22px' }}>
                    {b.tourTitle} · {b.peopleCount} {b.peopleCount === 1 ? 'persona' : 'personas'} ·{' '}
                    <strong>{formatCOP(b.amountCop)}</strong>
                  </div>
                  <div style={{ fontSize: '13px', color: tokens.colors.muted, lineHeight: '20px' }}>
                    {wa ? (
                      <a
                        href={wa}
                        target="_blank"
                        rel="noopener noreferrer"
                        style={{
                          color: tokens.colors.brand,
                          fontWeight: 600,
                          textDecoration: 'none',
                          display: 'inline-flex',
                          alignItems: 'center',
                          gap: '4px',
                        }}
                      >
                        <MessageCircle size={14} /> {b.customerPhone}
                      </a>
                    ) : (
                      b.customerPhone
                    )}
                    {' · '}
                    {b.hasAccount ? 'con cuenta' : 'sin cuenta'}
                    {' · '}
                    {b.seller
                      ? `Vendedor: ${b.seller.name} (${b.seller.code}) · comisión ${formatCOP(b.commissionCop)}${
                          b.commissionPaidAt ? ` · pagada el ${formatDate(b.commissionPaidAt)}` : ''
                        }`
                      : 'Sin vendedor'}
                  </div>
                </div>

                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px', justifyContent: 'flex-end' }}>
                  {confirmCancelId === b.id ? (
                    <>
                      <span style={{ fontSize: '13px', color: tokens.colors.coralInk, alignSelf: 'center' }}>
                        {b.paidOnline ? '¿Cancelar? El reembolso se hace en Wompi.' : '¿Cancelar esta reserva?'}
                      </span>
                      <button type="button" disabled={busy} onClick={() => changeStatus(b, 'cancelled')} style={pillButton('danger')}>
                        Sí, cancelar
                      </button>
                      <button type="button" disabled={busy} onClick={() => setConfirmCancelId(null)} style={pillButton('secondary')}>
                        No
                      </button>
                    </>
                  ) : (
                    <>
                      {b.status === 'pending' && (
                        <button type="button" disabled={busy} onClick={() => changeStatus(b, 'confirmed')} style={pillButton('primary')}>
                          {busy ? 'Guardando…' : 'Confirmar'}
                        </button>
                      )}
                      {b.commissionPaidAt && (
                        <button type="button" disabled={busy} onClick={() => undoCommissionPayment(b)} style={pillButton('secondary')}>
                          {busy ? 'Guardando…' : 'Deshacer pago de comisión'}
                        </button>
                      )}
                      {/* Con la comisión pagada no se cancela: primero se deshace el pago */}
                      {b.status !== 'cancelled' && !b.commissionPaidAt && (
                        <button type="button" disabled={busy} onClick={() => setConfirmCancelId(b.id)} style={pillButton('danger')}>
                          Cancelar
                        </button>
                      )}
                      {b.status === 'cancelled' && (
                        <button type="button" disabled={busy} onClick={() => changeStatus(b, 'pending')} style={pillButton('secondary')}>
                          {busy ? 'Guardando…' : 'Volver a pendiente'}
                        </button>
                      )}
                    </>
                  )}
                </div>
              </article>
            );
          })}
        </div>
      )}
    </section>
  );
}
