import type { UserRole } from './types';

// Tipos de cuenta (PLAN-PERMISOS.md). Cada cuenta tiene uno solo:
// - traveler y seller: usan la plataforma (reservan, venden).
// - admin y god: solo administran. God además maneja el equipo y solo se asigna por SQL.

export const ROLE_LABELS: Record<UserRole, string> = {
  traveler: 'Viajero',
  seller: 'Vendedor',
  admin: 'Admin',
  god: 'God',
};

/** Admin o God: cuentas de administración */
export function isStaff(role: string | null | undefined): role is 'admin' | 'god' {
  return role === 'admin' || role === 'god';
}

export function isGod(role: string | null | undefined): role is 'god' {
  return role === 'god';
}

/** Pantalla de inicio de cada tipo de cuenta después de iniciar sesión */
export function homeForRole(role: string | null | undefined): '/admin-reservas' | '/panel-vendedor' | '/' {
  if (isStaff(role)) return '/admin-reservas';
  if (role === 'seller') return '/panel-vendedor';
  return '/';
}
