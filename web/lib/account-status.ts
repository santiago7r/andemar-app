import type { SupabaseClient, User } from '@supabase/supabase-js';

// Desactivar una cuenta = bloquearla en Supabase Auth (ban). Un usuario bloqueado no puede
// iniciar sesión ni renovar su sesión, ni en la web ni en la app. La sesión que ya tenga abierta
// deja de servir cuando vence su token (como máximo ~1 hora); las rutas del servidor lo revisan antes.
const BAN_DURATION = '876000h'; // ~100 años: bloqueo hasta que un administrador lo reactive

export function isBanned(user: Pick<User, 'banned_until'> | null | undefined): boolean {
  if (!user?.banned_until) return false;
  return new Date(user.banned_until).getTime() > Date.now();
}

export async function setAccountActive(admin: SupabaseClient, userId: string, active: boolean) {
  return admin.auth.admin.updateUserById(userId, { ban_duration: active ? 'none' : BAN_DURATION });
}

// true si la cuenta existe y no está bloqueada
export async function isAccountActive(admin: SupabaseClient, userId: string): Promise<boolean> {
  const { data, error } = await admin.auth.admin.getUserById(userId);
  if (error || !data.user) return false;
  return !isBanned(data.user);
}
