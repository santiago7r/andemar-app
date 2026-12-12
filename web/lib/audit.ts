import { formatCOP } from './format';
import { ROLE_LABELS } from './roles';
import type { UserRole } from './types';

// Registro de acciones: cómo se muestra cada fila de audit_log en /admin (pestaña Registro).

export interface AuditEntry {
  id: number;
  createdAt: string;
  actorId: string | null;
  actorEmail: string | null;
  source: string;
  action: string;
  entityType: 'tour' | 'booking' | 'profile' | string;
  entityId: string;
  entityLabel: string | null;
  before: Record<string, unknown> | null;
  after: Record<string, unknown> | null;
}

const SOURCE_LABELS: Record<string, string> = {
  wompi: 'Wompi (pago en línea)',
  sql: 'SQL Editor de Supabase',
  registro: 'Registro de cuenta',
  sistema: 'Sistema',
};

/** Quién hizo el cambio */
export function auditWho(e: Pick<AuditEntry, 'actorEmail' | 'source'>): string {
  if (e.actorEmail) return e.actorEmail;
  return SOURCE_LABELS[e.source] ?? 'Sistema';
}

const STATUS_LABELS: Record<string, string> = {
  pending: 'Pendiente',
  confirmed: 'Confirmada',
  cancelled: 'Cancelada',
};

// Campos de un tour: nombre en pantalla y cómo mostrar el valor (null = solo decir que cambió)
const TOUR_FIELDS: Record<string, { label: string; show: ((v: unknown) => string) | null }> = {
  title: { label: 'título', show: (v) => String(v ?? '') },
  price_cop: { label: 'precio', show: (v) => formatCOP(Number(v) || 0) },
  commission_pct: { label: 'comisión', show: (v) => `${Number(v)} %` },
  active: { label: 'visible en el catálogo', show: (v) => (v ? 'Sí' : 'No') },
  location: { label: 'ubicación', show: (v) => String(v ?? '') },
  category: { label: 'categoría', show: (v) => String(v ?? '') },
  rating: { label: 'calificación', show: (v) => String(v ?? '') },
  slug: { label: 'enlace', show: (v) => `/tours/${String(v ?? '')}` },
  cover_color: { label: 'color de portada', show: (v) => String(v ?? '') },
  description: { label: 'descripción', show: null },
  includes: { label: 'qué incluye', show: null },
  video_360_url: { label: 'video 360°', show: null },
  youtube_url: { label: 'video de YouTube', show: null },
  group_min_people: { label: 'grupo desde', show: (v) => (v ? `${Number(v)} personas` : 'sin descuento') },
  group_discount_pct: { label: 'descuento por grupo', show: (v) => (v ? `${Number(v)} %` : 'ninguno') },
};

// Ofertas y códigos (migración 20261213_ofertas): el registro guarda las columnas tal cual
const discountText = (r: Record<string, unknown>) =>
  r.discount_type === 'amount' ? `−${formatCOP(Number(r.discount_value) || 0)}` : `−${Number(r.discount_value)} %`;

const OFFER_FIELDS: Record<string, string> = {
  title: 'nombre',
  discount_type: 'tipo de descuento',
  discount_value: 'descuento',
  starts_on: 'inicio',
  ends_on: 'fin',
  featured: 'mostrar en Inicio',
  active: 'activa',
  code: 'código',
  tour_id: 'tour',
  max_uses: 'límite de usos',
  expires_on: 'vencimiento',
};

function offerChanges(before: Record<string, unknown>, after: Record<string, unknown>): string {
  const keys = Array.from(new Set([...Object.keys(before), ...Object.keys(after)]));
  if (keys.length === 1 && keys[0] === 'active') return after.active ? 'la activó' : 'la pausó';
  return keys
    .map((k) => {
      const show = (v: unknown) => (v === null || v === undefined ? '—' : typeof v === 'boolean' ? (v ? 'Sí' : 'No') : String(v));
      return k === 'tour_id' ? 'cambió el tour' : `${OFFER_FIELDS[k] ?? k} ${show(before[k])} → ${show(after[k])}`;
    })
    .join('; ');
}

function tourChanges(before: Record<string, unknown> | null, after: Record<string, unknown> | null): string {
  const keys = Object.keys({ ...(before ?? {}), ...(after ?? {}) });
  const parts = keys.map((k) => {
    const field = TOUR_FIELDS[k] ?? { label: k, show: null };
    if (!field.show) return `cambió ${field.label}`;
    return `${field.label} ${field.show(before?.[k])} → ${field.show(after?.[k])}`;
  });
  return parts.join('; ');
}

const roleLabel = (v: unknown) => ROLE_LABELS[v as UserRole] ?? String(v ?? '');

/** Qué se hizo, en una frase */
export function auditWhat(e: Pick<AuditEntry, 'action' | 'entityLabel' | 'before' | 'after'>): string {
  const label = e.entityLabel ?? '';
  const b = e.before ?? {};
  const a = e.after ?? {};
  switch (e.action) {
    case 'tour.create':
      return `Creó el tour ${label} (${formatCOP(Number(a.precio) || 0)}, comisión ${Number(a.comision)} %)`;
    case 'tour.update':
      return `Editó el tour ${label}: ${tourChanges(e.before, e.after)}`;
    case 'tour.delete':
      return `Borró el tour ${label}`;
    case 'booking.status':
      return `Cambió la reserva de ${label} de ${STATUS_LABELS[String(b.estado)] ?? b.estado} a ${STATUS_LABELS[String(a.estado)] ?? a.estado}`;
    case 'booking.commission_paid':
      return `Marcó como pagada la comisión de ${label} (${formatCOP(Number(a.comision) || 0)})`;
    case 'booking.commission_unpaid':
      return `Deshizo el pago de la comisión de ${label}`;
    case 'profile.role':
      return `Cambió el tipo de cuenta de ${label}: ${roleLabel(b.tipo)} → ${roleLabel(a.tipo)}`;
    case 'profile.active':
      return a.activa ? `Activó la cuenta de ${label}` : `Desactivó la cuenta de ${label}`;
    case 'profile.mfa_reset':
      return `Quitó la verificación en 2 pasos de ${label} (deberá configurarla de nuevo)`;
    case 'offer.create':
      return `Creó la oferta ${label} (${discountText(a)}${a.discount_type === 'amount' ? ' por persona' : ''}, del ${String(a.starts_on)} al ${String(a.ends_on)})`;
    case 'offer.update':
      return `Editó la oferta ${label}: ${offerChanges(b, a)}`;
    case 'offer.delete':
      return `Borró la oferta ${label}`;
    case 'promo.create':
      return `Creó el código ${label} (${discountText(a)}${a.max_uses ? `, máximo ${Number(a.max_uses)} usos` : ''}${a.expires_on ? `, vence el ${String(a.expires_on)}` : ''})`;
    case 'promo.update':
      return `Editó el código ${label}: ${offerChanges(b, a).replace('la activó', 'lo activó').replace('la pausó', 'lo pausó')}`;
    case 'promo.delete':
      return `Borró el código ${label}`;
    case 'profile.name':
      return `Cambió el nombre de ${label}: ${String(b.nombre ?? '')} → ${String(a.nombre ?? '')}`;
    default:
      return `${e.action} · ${label}`;
  }
}

export const AUDIT_TYPES = [
  { value: 'all', label: 'Todo' },
  { value: 'tour', label: 'Tours' },
  { value: 'booking', label: 'Reservas y comisiones' },
  { value: 'profile', label: 'Cuentas' },
  { value: 'offer', label: 'Ofertas' },
  { value: 'promo', label: 'Códigos promocionales' },
] as const;
