import { NextResponse } from 'next/server';
import type { SupabaseClient } from '@supabase/supabase-js';
import { isBanned } from '@/lib/account-status';
import { isGod, isStaff } from '@/lib/roles';

type StaffCheck =
  | { ok: true; userId: string; role: 'admin' | 'god' }
  | { ok: false; response: NextResponse };

// Nivel de verificación de la sesión: 'aal2' = entró con contraseña y con el código del celular.
// El token ya lo validó Supabase con getUser(); aquí solo se lee el dato.
export function sessionAal(token: string): string | null {
  try {
    const payload = token.split('.')[1];
    const json = Buffer.from(payload.replace(/-/g, '+').replace(/_/g, '/'), 'base64').toString('utf8');
    return (JSON.parse(json) as { aal?: string }).aal ?? null;
  } catch {
    return null;
  }
}

// Exige una sesión válida de una cuenta de administración, verificada en 2 pasos.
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

  // Verificación en 2 pasos obligatoria para Admin y God (PLAN-PERMISOS.md, Fase D)
  if (sessionAal(token) !== 'aal2') {
    return {
      ok: false,
      response: NextResponse.json(
        { error: 'Confirma el código de tu app de autenticación para continuar', code: 'mfa_required' },
        { status: 403 }
      ),
    };
  }

  return { ok: true, userId, role };
}
