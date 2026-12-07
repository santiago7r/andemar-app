import { NextResponse } from 'next/server';
import { getSupabaseAdmin } from '@/lib/supabase-admin';
import { requireAdmin } from '@/lib/require-admin';
import { isBanned, setAccountActive } from '@/lib/account-status';
import type { UserRole } from '@/lib/types';

// Listar usuarios (solo administradores con sesión)
export async function GET(request: Request) {
  try {
    const admin = getSupabaseAdmin();

    // 1. Solo administradores con sesión válida
    const check = await requireAdmin(request, admin);
    if (!check.ok) return check.response;

    // 2. Obtener lista de usuarios de Auth y perfiles de la BD
    const [{ data: authUsers }, { data: profiles, error: profilesError }] = await Promise.all([
      admin.auth.admin.listUsers({ perPage: 200 }),
      admin.from('profiles').select('*').order('created_at', { ascending: false }),
    ]);

    if (profilesError) {
      console.error('[admin:users:profilesError]', profilesError);
    }

    const emailMap = new Map<string, string>();
    const bannedIds = new Set<string>();
    authUsers?.users?.forEach((u) => {
      if (u.id && u.email) emailMap.set(u.id, u.email);
      if (u.id && isBanned(u)) bannedIds.add(u.id);
    });

    // Combinar datos
    const users = (profiles ?? []).map((p) => ({
      id: p.id,
      email: emailMap.get(p.id) || 'Sin correo',
      fullName: p.full_name,
      role: p.role as UserRole,
      referralCode: p.referral_code,
      isAdmin: Boolean(p.is_admin),
      // Bloqueado en Auth = desactivado (es lo que de verdad impide entrar)
      isActive: !bannedIds.has(p.id) && p.is_active !== false,
      createdAt: p.created_at,
    }));

    return NextResponse.json({ users });
  } catch (err: unknown) {
    console.error('[admin:users:GET]', err);
    return NextResponse.json({ error: 'Error al consultar usuarios' }, { status: 500 });
  }
}

// Editar perfil de usuario (activar/desactivar, cambiar rol, cambiar nombre)
export async function PATCH(request: Request) {
  try {
    const body = (await request.json().catch(() => null)) as {
      userId?: string;
      fullName?: string;
      role?: UserRole;
      isActive?: boolean;
    } | null;

    const admin = getSupabaseAdmin();

    // Solo administradores con sesión válida
    const check = await requireAdmin(request, admin);
    if (!check.ok) return check.response;

    if (!body?.userId || typeof body.userId !== 'string') {
      return NextResponse.json({ error: 'ID de usuario requerido' }, { status: 400 });
    }

    // Evita que un administrador se desactive a sí mismo y pierda el acceso
    if (body.userId === check.userId && body.isActive === false) {
      return NextResponse.json({ error: 'No puedes desactivar tu propia cuenta' }, { status: 400 });
    }

    const updates: Record<string, unknown> = {};
    if (typeof body.fullName === 'string' && body.fullName.trim()) {
      updates.full_name = body.fullName.trim();
    }
    if (body.role === 'seller' || body.role === 'traveler') {
      updates.role = body.role;
    }
    if (typeof body.isActive === 'boolean') {
      updates.is_active = body.isActive;
    }

    if (Object.keys(updates).length === 0) {
      return NextResponse.json({ error: 'No hay cambios válidos para guardar' }, { status: 400 });
    }

    // Activar/desactivar de verdad: bloqueo en Supabase Auth (impide iniciar sesión y renovar la sesión)
    if (typeof body.isActive === 'boolean') {
      const { error: banError } = await setAccountActive(admin, body.userId, body.isActive);
      if (banError) {
        console.error('[admin:users:PATCH:ban]', banError);
        return NextResponse.json(
          { error: body.isActive ? 'No se pudo reactivar la cuenta' : 'No se pudo desactivar la cuenta' },
          { status: 500 }
        );
      }
    }

    // Actualizar en la tabla profiles
    let { error: profileError } = await admin
      .from('profiles')
      .update(updates)
      .eq('id', body.userId);

    // Si falló porque la columna is_active no existe aún en la BD, reintentar sin is_active
    if (profileError && profileError.message?.includes('is_active')) {
      delete updates.is_active;
      const retry = await admin.from('profiles').update(updates).eq('id', body.userId);
      profileError = retry.error;
    }

    if (profileError) {
      console.error('[admin:users:PATCH]', profileError);
      return NextResponse.json({ error: 'No se pudo actualizar el perfil' }, { status: 500 });
    }

    return NextResponse.json({ success: true, updated: updates });
  } catch (err: unknown) {
    console.error('[admin:users:PATCH:fatal]', err);
    return NextResponse.json({ error: 'Error al actualizar usuario' }, { status: 500 });
  }
}
