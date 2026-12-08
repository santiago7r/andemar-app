import { tokens } from './tokens';
import type { Booking } from './types';

// Referencia corta y fija de una reserva (la misma que muestra "Reserva enviada"): AND- y 4 caracteres de su id
export function bookingReference(id: string) {
  return `AND-${id.replace(/-/g, '').slice(0, 4).toUpperCase()}`;
}

// Texto dorado oscuro del diseño (design/app/10-panel-vendedor.svg) para "Pendiente"
const GOLD_INK = '#5C3F06';

export function bookingStatusStyle(status: Booking['status']) {
  if (status === 'confirmed') return { label: 'Confirmada', bg: tokens.colors.brandTint, ink: tokens.colors.brandDark };
  if (status === 'pending') return { label: 'Pendiente', bg: tokens.colors.goldTint, ink: GOLD_INK };
  return { label: 'Cancelada', bg: tokens.colors.coralTint, ink: tokens.colors.coralInk };
}

export function initialsOf(name: string | null | undefined) {
  const parts = (name ?? '').trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return '·';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[1][0]).toUpperCase();
}
