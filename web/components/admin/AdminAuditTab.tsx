'use client';

import { useCallback, useEffect, useState, type CSSProperties } from 'react';
import { RefreshCw } from 'lucide-react';
import tokens from '@/lib/tokens';
import { adminAuthHeaders, pillButton } from '@/components/admin/AdminBookingsTab';
import { AUDIT_TYPES, auditWhat, auditWho, type AuditEntry } from '@/lib/audit';

// Registro de acciones (solo God): quién hizo cada cambio en tours, reservas, comisiones y cuentas.
// Lo llena la base de datos sola; nadie lo puede editar ni borrar.

function formatWhen(iso: string): string {
  return new Date(iso).toLocaleString('es-CO', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
  });
}

const fieldStyle: CSSProperties = {
  height: '40px',
  padding: '0 12px',
  borderRadius: '8px',
  border: `1px solid ${tokens.colors.sand}`,
  backgroundColor: '#FFFFFF',
  fontFamily: tokens.typography.sans,
  fontSize: '14px',
  color: tokens.colors.ink,
};

const filterLabel: CSSProperties = {
  display: 'flex',
  flexDirection: 'column',
  gap: '4px',
  fontSize: '12px',
  fontWeight: 600,
  color: tokens.colors.muted,
};

export default function AdminAuditTab() {
  const [entries, setEntries] = useState<AuditEntry[]>([]);
  const [actors, setActors] = useState<{ id: string; email: string }[]>([]);
  const [limit, setLimit] = useState(200);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [actor, setActor] = useState('');
  const [type, setType] = useState('all');
  const [from, setFrom] = useState('');
  const [to, setTo] = useState('');

  const load = useCallback(async () => {
    setLoading(true);
    setLoadError(null);
    const params = new URLSearchParams();
    if (actor) params.set('actor', actor);
    if (type !== 'all') params.set('type', type);
    if (from) params.set('from', from);
    if (to) params.set('to', to);
    try {
      const res = await fetch(`/api/admin/audit?${params}`, { headers: await adminAuthHeaders() });
      const data = (await res.json().catch(() => ({}))) as {
        entries?: AuditEntry[];
        actors?: { id: string; email: string }[];
        limit?: number;
        error?: string;
      };
      if (!res.ok || !data.entries) {
        setLoadError(data.error ?? 'No se pudo cargar el registro.');
      } else {
        setEntries(data.entries);
        setActors(data.actors ?? []);
        setLimit(data.limit ?? 200);
      }
    } catch {
      setLoadError('Error de conexión al cargar el registro.');
    }
    setLoading(false);
  }, [actor, type, from, to]);

  useEffect(() => {
    void Promise.resolve().then(load);
  }, [load]);

  const hasFilters = Boolean(actor || from || to || type !== 'all');

  return (
    <section style={{ fontFamily: tokens.typography.sans }}>
      <p style={{ margin: '0 0 16px', fontSize: '14px', lineHeight: '20px', color: tokens.colors.muted, maxWidth: '720px' }}>
        Cada cambio en tours, reservas, comisiones y cuentas queda anotado aquí con quién lo hizo y cuándo. Lo
        llena el sistema solo y nadie lo puede editar ni borrar. Solo lo ven las cuentas God.
      </p>

      {/* Filtros */}
      <div
        style={{
          display: 'flex',
          flexWrap: 'wrap',
          alignItems: 'flex-end',
          gap: '16px',
          backgroundColor: '#FFFFFF',
          border: `1px solid ${tokens.colors.sand}`,
          borderRadius: '16px',
          padding: '16px',
          marginBottom: '16px',
        }}
      >
        <label style={filterLabel}>
          Persona
          <select value={actor} onChange={(e) => setActor(e.target.value)} style={{ ...fieldStyle, minWidth: '220px' }}>
            <option value="">Todas</option>
            {actors.map((a) => (
              <option key={a.id} value={a.id}>
                {a.email}
              </option>
            ))}
          </select>
        </label>
        <label style={filterLabel}>
          Qué
          <select value={type} onChange={(e) => setType(e.target.value)} style={fieldStyle}>
            {AUDIT_TYPES.map((t) => (
              <option key={t.value} value={t.value}>
                {t.label}
              </option>
            ))}
          </select>
        </label>
        <label style={filterLabel}>
          Desde
          <input type="date" value={from} onChange={(e) => setFrom(e.target.value)} style={fieldStyle} />
        </label>
        <label style={filterLabel}>
          Hasta
          <input type="date" value={to} onChange={(e) => setTo(e.target.value)} style={fieldStyle} />
        </label>
        {hasFilters && (
          <button
            type="button"
            onClick={() => {
              setActor('');
              setType('all');
              setFrom('');
              setTo('');
            }}
            style={pillButton('secondary')}
          >
            Quitar filtros
          </button>
        )}
        <button
          type="button"
          onClick={() => void load()}
          aria-label="Actualizar registro"
          style={{ ...pillButton('secondary'), width: '40px', height: '40px', padding: 0, display: 'inline-flex', alignItems: 'center', justifyContent: 'center', marginLeft: 'auto' }}
        >
          <RefreshCw size={16} />
        </button>
      </div>

      {loading ? (
        <p style={{ color: tokens.colors.muted }}>Cargando registro…</p>
      ) : loadError ? (
        <p style={{ color: tokens.colors.coralInk }}>{loadError}</p>
      ) : entries.length === 0 ? (
        <p style={{ color: tokens.colors.muted }}>
          {hasFilters ? 'No hay acciones con esos filtros.' : 'Todavía no hay acciones registradas.'}
        </p>
      ) : (
        <>
          <div style={{ backgroundColor: '#FFFFFF', border: `1px solid ${tokens.colors.sand}`, borderRadius: '16px', overflow: 'hidden' }}>
            {entries.map((e, i) => (
              <div
                key={e.id}
                style={{
                  display: 'grid',
                  gridTemplateColumns: '170px 220px 1fr',
                  gap: '16px',
                  padding: '12px 16px',
                  borderTop: i === 0 ? 'none' : `1px solid ${tokens.colors.surface200}`,
                  fontSize: '14px',
                  lineHeight: '20px',
                }}
              >
                <span style={{ color: tokens.colors.muted, whiteSpace: 'nowrap' }}>{formatWhen(e.createdAt)}</span>
                <span style={{ color: tokens.colors.brandDark, fontWeight: 600, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                  {auditWho(e)}
                </span>
                <span style={{ color: tokens.colors.ink }}>{auditWhat(e)}</span>
              </div>
            ))}
          </div>
          {entries.length >= limit && (
            <p style={{ fontSize: '13px', color: tokens.colors.muted, marginTop: '8px' }}>
              Se muestran las {limit} acciones más recientes. Usa los filtros para ver otras.
            </p>
          )}
        </>
      )}
    </section>
  );
}
