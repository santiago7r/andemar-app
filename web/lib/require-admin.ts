import { NextResponse } from 'next/server';
import type { SupabaseClient } from '@supabase/supabase-js';
import { isBanned } from '@/lib/account-status';

type AdminCheck =
  | { ok: true; userId: string }
  | { ok: false; response: NextResponse };

// Exige una sesión válida de un perfil con is_admin = true.
// El cliente debe enviar "Authorization: Bearer <access_token>" de su sesión de Supabase.
// Sin token, con token inválido o sin permiso, responde 401/403 y la ruta no debe seguir.
export async function requireAdmin(request: Request, admin: SupabaseClient): Promise<AdminCheck> {
  const token = request.headers.get('authorization')?.match(/^Bearer\s+(.+)$/i)?.[1]?.trim();
  if (!token) {
    return { ok: false, response: NextResponse.json({ error: 'Inicia sesión como administrador' }, { status: 401 }) };
  }

  const { data: userRes, error: userError } = await admin.auth.getUser(token);
  const userId = userRes?.user?.id;
  if (userError || !userId || isBanned(userRes.user)) {
    return { ok: false, response: NextResponse.json({ error: 'Sesión inválida o vencida' }, { status: 401 }) };
  }

  const { data: profile } = await admin.from('profiles').select('is_admin').eq('id', userId).maybeSingle();
  if (!profile?.is_admin) {
    return { ok: false, response: NextResponse.json({ error: 'Acceso no autorizado' }, { status: 403 }) };
  }

  return { ok: true, userId };
}
