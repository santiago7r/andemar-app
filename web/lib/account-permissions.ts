import type { UserRole } from './types';
import { isGod, isStaff } from './roles';

export interface AccountChange {
  callerId: string;
  callerRole: 'admin' | 'god';
  targetId: string;
  targetRole: UserRole;
  /** Nuevo tipo de cuenta, si se quiere cambiar */
  role?: UserRole;
  /** Activar (true) o desactivar (false) */
  isActive?: boolean;
}

export type AccountChangeDenied = { status: 400 | 403; error: string };

// Reglas de PLAN-PERMISOS.md: quién puede cambiar qué cuenta.
// Devuelve null si se permite, o el motivo del rechazo.
// (Lo que depende de la base, como las comisiones pendientes, se revisa aparte.)
export function checkAccountChange(c: AccountChange): AccountChangeDenied | null {
  const callerIsGod = isGod(c.callerRole);
  const isSelf = c.callerId === c.targetId;
  const changesRole = c.role !== undefined && c.role !== c.targetRole;

  if (isGod(c.targetRole)) {
    return { status: 403, error: 'Las cuentas God solo se cambian desde el SQL Editor de Supabase' };
  }
  if (isStaff(c.targetRole) && !callerIsGod) {
    return { status: 403, error: 'Solo un God puede cambiar cuentas Admin' };
  }
  if (isSelf && c.isActive === false) {
    return { status: 400, error: 'No puedes desactivar tu propia cuenta' };
  }
  if (isSelf && changesRole) {
    return { status: 400, error: 'No puedes cambiar el tipo de tu propia cuenta' };
  }
  if (changesRole) {
    if (c.role === 'god') return { status: 403, error: 'God solo se asigna desde el SQL Editor de Supabase' };
    if (c.role === 'admin' && !callerIsGod) {
      return { status: 403, error: 'Solo un God puede convertir una cuenta en Admin' };
    }
    if (c.role !== 'traveler' && c.role !== 'seller' && c.role !== 'admin') {
      return { status: 400, error: 'Tipo de cuenta no válido' };
    }
  }
  return null;
}
