'use client';

import { useCallback, useEffect, useState, type CSSProperties, type FormEvent } from 'react';
import tokens from '@/lib/tokens';
import { formatCOP } from '@/lib/format';
import { adminAuthHeaders, pillButton } from '@/components/admin/AdminBookingsTab';
import { discountBadge, isOfferLive, todayInColombia, type PromoCode, type TourOffer } from '@/lib/pricing';
import type { Tour } from '@/lib/types';

// Ofertas especiales (Admin y God): descuentos por fechas y códigos promocionales.
// El descuento por grupo se configura en cada tour (pestaña Catálogo Tours).
// Al reservar se aplica solo el descuento mayor.

type CodeWithUses = PromoCode & { uses: number };

const EMPTY_OFFER = {
  id: '',
  tour_id: '',
  title: '',
  discount_type: 'percent' as 'percent' | 'amount',
  discount_value: '',
  starts_on: '',
  ends_on: '',
  featured: true,
  active: true,
};

const EMPTY_CODE = {
  id: '',
  code: '',
  discount_type: 'percent' as 'percent' | 'amount',
  discount_value: '',
  tour_id: '',
  max_uses: '',
  expires_on: '',
  active: true,
};

const field: CSSProperties = {
  width: '100%',
  height: '40px',
  padding: '0 12px',
  borderRadius: '8px',
  border: `1px solid ${tokens.colors.sand}`,
  backgroundColor: '#FFFFFF',
  fontFamily: tokens.typography.sans,
  fontSize: '14px',
  color: tokens.colors.ink,
  boxSizing: 'border-box',
};

const label: CSSProperties = {
  display: 'flex',
  flexDirection: 'column',
  gap: '4px',
  fontSize: '12px',
  fontWeight: 600,
  color: tokens.colors.muted,
};

const card: CSSProperties = {
  backgroundColor: '#FFFFFF',
  border: `1px solid ${tokens.colors.sand}`,
  borderRadius: '16px',
  padding: '16px 20px',
};

const sectionTitle: CSSProperties = {
  fontFamily: tokens.typography.display,
  fontWeight: 600,
  fontSize: '24px',
  lineHeight: '30px',
  color: tokens.colors.brandDark,
  margin: '0 0 8px',
};

function formatDay(day: string): string {
  return new Date(`${day}T12:00:00`).toLocaleDateString('es-CO', { day: 'numeric', month: 'short', year: 'numeric' });
}

function offerStatus(o: TourOffer, today: string): { text: string; color: string; bg: string } {
  if (!o.active) return { text: 'Pausada', color: tokens.colors.muted, bg: tokens.colors.surface200 };
  if (isOfferLive(o, today)) return { text: 'Vigente', color: tokens.colors.brandDark, bg: tokens.colors.brandTint };
  if (o.starts_on > today) return { text: 'Programada', color: '#5C3F06', bg: tokens.colors.goldTint };
  return { text: 'Vencida', color: tokens.colors.coralDeep, bg: tokens.colors.coralTint };
}

function codeStatus(c: CodeWithUses, today: string): { text: string; color: string; bg: string } {
  if (!c.active) return { text: 'Pausado', color: tokens.colors.muted, bg: tokens.colors.surface200 };
  if (c.expires_on && today > c.expires_on) return { text: 'Vencido', color: tokens.colors.coralDeep, bg: tokens.colors.coralTint };
  if (c.max_uses !== null && c.uses >= c.max_uses) return { text: 'Agotado', color: tokens.colors.coralDeep, bg: tokens.colors.coralTint };
  return { text: 'Activo', color: tokens.colors.brandDark, bg: tokens.colors.brandTint };
}

function StatusPill({ s }: { s: { text: string; color: string; bg: string } }) {
  return (
    <span style={{ fontSize: '12px', fontWeight: 600, padding: '2px 8px', borderRadius: '8px', color: s.color, backgroundColor: s.bg }}>
      {s.text}
    </span>
  );
}

// preview: solo para /dev/ofertas (datos de ejemplo, sin llamar al servidor)
export default function AdminOffersTab({
  tours,
  preview,
}: {
  tours: Tour[];
  preview?: { offers: TourOffer[]; codes: CodeWithUses[] };
}) {
  const [offers, setOffers] = useState<TourOffer[]>(preview?.offers ?? []);
  const [codes, setCodes] = useState<CodeWithUses[]>(preview?.codes ?? []);
  const [loading, setLoading] = useState(!preview);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [message, setMessage] = useState<{ ok: boolean; text: string } | null>(null);
  const [offerForm, setOfferForm] = useState(EMPTY_OFFER);
  const [codeForm, setCodeForm] = useState(EMPTY_CODE);
  const [saving, setSaving] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState<string | null>(null);
  const today = todayInColombia();
  const tourTitle = (id: string | null) => (id ? (tours.find((t) => t.id === id)?.title ?? 'Tour borrado') : 'Todos los tours');

  const load = useCallback(async () => {
    setLoading(true);
    setLoadError(null);
    try {
      const res = await fetch('/api/admin/offers', { headers: await adminAuthHeaders() });
      const data = (await res.json().catch(() => ({}))) as { offers?: TourOffer[]; codes?: CodeWithUses[]; error?: string };
      if (!res.ok || !data.offers) setLoadError(data.error ?? 'No se pudieron cargar las ofertas.');
      else {
        setOffers(data.offers);
        setCodes(data.codes ?? []);
      }
    } catch {
      setLoadError('Error de conexión al cargar las ofertas.');
    }
    setLoading(false);
  }, []);

  useEffect(() => {
    if (preview) return;
    void Promise.resolve().then(load);
  }, [load, preview]);

  async function send(method: 'POST' | 'DELETE', body: Record<string, unknown>, okText: string) {
    setSaving(true);
    setMessage(null);
    setConfirmDelete(null);
    try {
      const res = await fetch('/api/admin/offers', {
        method,
        headers: { 'Content-Type': 'application/json', ...(await adminAuthHeaders()) },
        body: JSON.stringify(body),
      });
      const data = (await res.json().catch(() => ({}))) as { error?: string };
      if (!res.ok || data.error) {
        setMessage({ ok: false, text: data.error ?? 'No se pudo guardar.' });
        setSaving(false);
        return false;
      }
      setMessage({ ok: true, text: okText });
      await load();
    } catch {
      setMessage({ ok: false, text: 'Error de conexión.' });
      setSaving(false);
      return false;
    }
    setSaving(false);
    return true;
  }

  async function saveOffer(e: FormEvent) {
    e.preventDefault();
    const ok = await send(
      'POST',
      { kind: 'offer', ...offerForm, id: offerForm.id || undefined, discount_value: Number(offerForm.discount_value) },
      offerForm.id ? 'Oferta actualizada.' : 'Oferta creada.'
    );
    if (ok) setOfferForm(EMPTY_OFFER);
  }

  async function saveCode(e: FormEvent) {
    e.preventDefault();
    const ok = await send(
      'POST',
      {
        kind: 'code',
        ...codeForm,
        id: codeForm.id || undefined,
        discount_value: Number(codeForm.discount_value),
        max_uses: codeForm.max_uses === '' ? null : Number(codeForm.max_uses),
        expires_on: codeForm.expires_on || null,
        tour_id: codeForm.tour_id || null,
      },
      codeForm.id ? 'Código actualizado.' : 'Código creado.'
    );
    if (ok) setCodeForm(EMPTY_CODE);
  }

  function toggleOffer(o: TourOffer) {
    void send('POST', { kind: 'offer', ...o, active: !o.active }, o.active ? 'Oferta pausada.' : 'Oferta activada.');
  }

  function toggleCode(c: CodeWithUses) {
    void send('POST', { kind: 'code', ...c, active: !c.active }, c.active ? 'Código pausado.' : 'Código activado.');
  }

  const discountFields = (
    form: { discount_type: 'percent' | 'amount'; discount_value: string },
    set: (patch: Partial<{ discount_type: 'percent' | 'amount'; discount_value: string }>) => void,
    amountHint: string
  ) => (
    <>
      <label style={label}>
        Tipo de descuento
        <select value={form.discount_type} onChange={(e) => set({ discount_type: e.target.value as 'percent' | 'amount' })} style={field}>
          <option value="percent">Porcentaje (%)</option>
          <option value="amount">Valor en pesos ({amountHint})</option>
        </select>
      </label>
      <label style={label}>
        {form.discount_type === 'percent' ? 'Descuento (%)' : 'Descuento ($)'}
        <input
          required
          type="number"
          min={1}
          max={form.discount_type === 'percent' ? 90 : undefined}
          step={form.discount_type === 'percent' ? 1 : 1000}
          value={form.discount_value}
          onChange={(e) => set({ discount_value: e.target.value })}
          style={field}
        />
      </label>
    </>
  );

  const grid: CSSProperties = { display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: '16px', marginBottom: '16px' };

  return (
    <section style={{ fontFamily: tokens.typography.sans }}>
      <p style={{ margin: '0 0 16px', fontSize: '14px', lineHeight: '20px', color: tokens.colors.muted, maxWidth: '760px' }}>
        Al reservar se aplica <strong>un solo descuento: el mayor</strong> entre la oferta por fechas, el descuento por grupo
        (se configura en cada tour, en Catálogo Tours) y el código promocional. La comisión del vendedor se calcula sobre lo
        que se cobra.
      </p>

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
        <p style={{ color: tokens.colors.muted }}>Cargando ofertas…</p>
      ) : loadError ? (
        <p style={{ color: tokens.colors.coralInk }}>{loadError}</p>
      ) : (
        <>
          {/* ---------------- Ofertas por fechas ---------------- */}
          <h2 style={sectionTitle}>Ofertas por fechas</h2>
          <form onSubmit={saveOffer} style={{ ...card, marginBottom: '16px' }}>
            <div style={grid}>
              <label style={label}>
                Tour
                <select required value={offerForm.tour_id} onChange={(e) => setOfferForm({ ...offerForm, tour_id: e.target.value })} style={field}>
                  <option value="">Elige un tour</option>
                  {tours.map((t) => (
                    <option key={t.id} value={t.id}>
                      {t.title} ({formatCOP(t.price_cop)})
                    </option>
                  ))}
                </select>
              </label>
              <label style={label}>
                Nombre de la oferta
                <input
                  value={offerForm.title}
                  onChange={(e) => setOfferForm({ ...offerForm, title: e.target.value })}
                  placeholder="Ej.: Temporada baja"
                  maxLength={60}
                  style={field}
                />
              </label>
              {discountFields(offerForm, (p) => setOfferForm({ ...offerForm, ...p }), 'por persona')}
              <label style={label}>
                Desde
                <input required type="date" value={offerForm.starts_on} onChange={(e) => setOfferForm({ ...offerForm, starts_on: e.target.value })} style={field} />
              </label>
              <label style={label}>
                Hasta
                <input required type="date" value={offerForm.ends_on} onChange={(e) => setOfferForm({ ...offerForm, ends_on: e.target.value })} style={field} />
              </label>
            </div>
            <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: '16px' }}>
              <label style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '14px', color: tokens.colors.ink }}>
                <input type="checkbox" checked={offerForm.featured} onChange={(e) => setOfferForm({ ...offerForm, featured: e.target.checked })} />
                Mostrar en la sección Ofertas del Inicio
              </label>
              <span style={{ flex: 1 }} />
              {offerForm.id && (
                <button type="button" onClick={() => setOfferForm(EMPTY_OFFER)} style={pillButton('secondary')}>
                  Cancelar edición
                </button>
              )}
              <button type="submit" disabled={saving} style={pillButton('primary')}>
                {saving ? 'Guardando…' : offerForm.id ? 'Guardar cambios' : 'Crear oferta'}
              </button>
            </div>
          </form>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', marginBottom: '48px' }}>
            {offers.length === 0 && <p style={{ color: tokens.colors.muted, margin: 0 }}>Todavía no hay ofertas.</p>}
            {offers.map((o) => (
              <article key={o.id} style={{ ...card, display: 'flex', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', gap: '16px' }}>
                <div style={{ minWidth: 0 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
                    <strong style={{ fontSize: '16px', color: tokens.colors.ink }}>{o.title}</strong>
                    <StatusPill s={offerStatus(o, today)} />
                    {o.featured && <span style={{ fontSize: '12px', color: tokens.colors.muted }}>· en Inicio</span>}
                  </div>
                  <div style={{ fontSize: '14px', lineHeight: '22px', color: tokens.colors.ink }}>
                    {tourTitle(o.tour_id)} · <strong>{discountBadge(o.discount_type, o.discount_value, formatCOP)}</strong>
                    {o.discount_type === 'amount' ? ' por persona' : ''}
                  </div>
                  <div style={{ fontSize: '13px', color: tokens.colors.muted }}>
                    Del {formatDay(o.starts_on)} al {formatDay(o.ends_on)}
                  </div>
                </div>
                <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
                  <button
                    type="button"
                    onClick={() => {
                      setOfferForm({ ...o, discount_value: String(o.discount_value) });
                      window.scrollTo({ top: 0, behavior: 'smooth' });
                    }}
                    style={pillButton('secondary')}
                  >
                    Editar
                  </button>
                  <button type="button" disabled={saving} onClick={() => toggleOffer(o)} style={pillButton('secondary')}>
                    {o.active ? 'Pausar' : 'Activar'}
                  </button>
                  {confirmDelete === o.id ? (
                    <button type="button" disabled={saving} onClick={() => void send('DELETE', { kind: 'offer', id: o.id }, 'Oferta borrada.')} style={pillButton('danger')}>
                      ¿Seguro? Borrar
                    </button>
                  ) : (
                    <button type="button" onClick={() => setConfirmDelete(o.id)} style={pillButton('danger')}>
                      Borrar
                    </button>
                  )}
                </div>
              </article>
            ))}
          </div>

          {/* ---------------- Códigos promocionales ---------------- */}
          <h2 style={sectionTitle}>Códigos promocionales</h2>
          <form onSubmit={saveCode} style={{ ...card, marginBottom: '16px' }}>
            <div style={grid}>
              <label style={label}>
                Código
                <input
                  required
                  value={codeForm.code}
                  onChange={(e) => setCodeForm({ ...codeForm, code: e.target.value.replace(/\s+/g, '').toUpperCase().slice(0, 20) })}
                  placeholder="Ej.: VERANO10"
                  style={{ ...field, letterSpacing: '1px' }}
                />
              </label>
              {discountFields(codeForm, (p) => setCodeForm({ ...codeForm, ...p }), 'sobre el total')}
              <label style={label}>
                Tour
                <select value={codeForm.tour_id} onChange={(e) => setCodeForm({ ...codeForm, tour_id: e.target.value })} style={field}>
                  <option value="">Todos los tours</option>
                  {tours.map((t) => (
                    <option key={t.id} value={t.id}>
                      {t.title}
                    </option>
                  ))}
                </select>
              </label>
              <label style={label}>
                Límite de usos (opcional)
                <input type="number" min={1} value={codeForm.max_uses} onChange={(e) => setCodeForm({ ...codeForm, max_uses: e.target.value })} placeholder="Sin límite" style={field} />
              </label>
              <label style={label}>
                Vence el (opcional)
                <input type="date" value={codeForm.expires_on} onChange={(e) => setCodeForm({ ...codeForm, expires_on: e.target.value })} style={field} />
              </label>
            </div>
            <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: '16px' }}>
              <span style={{ flex: 1, fontSize: '13px', color: tokens.colors.muted }}>
                Un uso cuenta cuando la reserva queda pagada o confirmada.
              </span>
              {codeForm.id && (
                <button type="button" onClick={() => setCodeForm(EMPTY_CODE)} style={pillButton('secondary')}>
                  Cancelar edición
                </button>
              )}
              <button type="submit" disabled={saving} style={pillButton('primary')}>
                {saving ? 'Guardando…' : codeForm.id ? 'Guardar cambios' : 'Crear código'}
              </button>
            </div>
          </form>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
            {codes.length === 0 && <p style={{ color: tokens.colors.muted, margin: 0 }}>Todavía no hay códigos.</p>}
            {codes.map((c) => (
              <article key={c.id} style={{ ...card, display: 'flex', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', gap: '16px' }}>
                <div style={{ minWidth: 0 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
                    <strong style={{ fontSize: '16px', letterSpacing: '1px', color: tokens.colors.ink }}>{c.code}</strong>
                    <StatusPill s={codeStatus(c, today)} />
                  </div>
                  <div style={{ fontSize: '14px', lineHeight: '22px', color: tokens.colors.ink }}>
                    <strong>{discountBadge(c.discount_type, c.discount_value, formatCOP)}</strong>
                    {c.discount_type === 'amount' ? ' sobre el total' : ''} · {tourTitle(c.tour_id)}
                  </div>
                  <div style={{ fontSize: '13px', color: tokens.colors.muted }}>
                    {c.uses} {c.uses === 1 ? 'uso' : 'usos'}
                    {c.max_uses !== null ? ` de ${c.max_uses}` : ''}
                    {c.expires_on ? ` · vence el ${formatDay(c.expires_on)}` : ' · no vence'}
                  </div>
                </div>
                <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
                  <button
                    type="button"
                    onClick={() => {
                      setCodeForm({
                        id: c.id,
                        code: c.code,
                        discount_type: c.discount_type,
                        discount_value: String(c.discount_value),
                        tour_id: c.tour_id ?? '',
                        max_uses: c.max_uses === null ? '' : String(c.max_uses),
                        expires_on: c.expires_on ?? '',
                        active: c.active,
                      });
                    }}
                    style={pillButton('secondary')}
                  >
                    Editar
                  </button>
                  <button type="button" disabled={saving} onClick={() => toggleCode(c)} style={pillButton('secondary')}>
                    {c.active ? 'Pausar' : 'Activar'}
                  </button>
                  {confirmDelete === c.id ? (
                    <button type="button" disabled={saving} onClick={() => void send('DELETE', { kind: 'code', id: c.id }, 'Código borrado.')} style={pillButton('danger')}>
                      ¿Seguro? Borrar
                    </button>
                  ) : (
                    <button type="button" onClick={() => setConfirmDelete(c.id)} style={pillButton('danger')}>
                      Borrar
                    </button>
                  )}
                </div>
              </article>
            ))}
          </div>
        </>
      )}
    </section>
  );
}
