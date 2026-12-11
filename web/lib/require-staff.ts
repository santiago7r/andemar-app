import { NextResponse } from 'next/server';
import type { SupabaseClient } from '@supabase/supabase-js';
import { isBanned } from '@/lib/account-status';
import { isGod, isStaff } from '@/lib/roles';

type StaffCheck =
  | { ok: true; userId: string; role: 'admin' | 'god' }
  | { ok: false; response: NextResponse };

// Exige una sesión válida de una cuenta de administración.
// - minimum 'admin': Admin o God.
// - minimum 'god': solo God.
// El cliente envía "Authorization: Bearer <access_token>" de su sesión de Supabase.
// Sin token, con token inválido o sin permiso responde 401/403 y la ruta no debe seguir.
export async function requireStaff(
  request: Request,
  admin: SupabaseClient,
  minimum: 'admin' | 'god' = 'admin'
): Promise<StaffCheck> {
  const token = request.headers.get('authorization')?.match(/^Bearer\s+(.+)$/i)?.[1]?.trim();
  if (!token) {
    return { ok: false, response: NextResponse.json({ error: 'Inicia sesión como administrador' }, { status: 401 }) };
  }

  const { data: userRes, error: userError } = await admin.auth.getUser(token);
  const userId = userRes?.user?.id;
  if (userError || !userId || isBanned(userRes.user)) {
    return { ok: false, response: NextResponse.json({ error: 'Sesión inválida o vencida' }, { status: 401 }) };
  }

  const { data: profile } = await admin.from('profiles').select('role').eq('id', userId).maybeSingle();
  const role = profile?.role as string | undefined;
  if (!isStaff(role) || (minimum === 'god' && !isGod(role))) {
    return { ok: false, response: NextResponse.json({ error: 'Acceso no autorizado' }, { status: 403 }) };
  }

  return { ok: true, userId, role };
}
