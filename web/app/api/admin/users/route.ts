import { NextResponse } from 'next/server';
import { getSupabaseAdmin } from '@/lib/supabase-admin';
import { requireStaff } from '@/lib/require-staff';
import { isBanned, setAccountActive } from '@/lib/account-status';
import { isGod } from '@/lib/roles';
import { checkAccountChange } from '@/lib/account-permissions';
import type { UserRole } from '@/lib/types';

const ROLES: UserRole[] = ['traveler', 'seller', 'admin', 'god'];

// Listar usuarios.
// - Admin: solo viajeros y vendedores.
// - God: todas las cuentas, incluido el equipo (Admin y God).
export async function GET(request: Request) {
  try {
    const admin = getSupabaseAdmin();
    const check = await requireStaff(request, admin);
    if (!check.ok) return check.response;

    let profilesQuery = admin.from('profiles').select('*').order('created_at', { ascending: false });
    if (!isGod(check.role)) profilesQuery = profilesQuery.in('role', ['traveler', 'seller']);

    const [{ data: authUsers }, { data: profiles, error: profilesError }] = await Promise.all([
      admin.auth.admin.listUsers({ perPage: 1000 }),
      profilesQuery,
    ]);

    if (profilesError) {
      console.error('[admin:users:profilesError]', profilesError);
      return NextResponse.json({ error: 'Error al consultar usuarios' }, { status: 500 });
    }

    const emailMap = new Map<string, string>();
    const bannedIds = new Set<string>();
    authUsers?.users?.forEach((u) => {
      if (u.id && u.email) emailMap.set(u.id, u.email);
      if (u.id && isBanned(u)) bannedIds.add(u.id);
    });

    const users = (profiles ?? []).map((p) => ({
      id: p.id,
      email: emailMap.get(p.id) || 'Sin correo',
      fullName: p.full_name,
      role: (ROLES.includes(p.role) ? p.role : 'traveler') as UserRole,
      referralCode: p.referral_code,
      // Bloqueado en Auth = desactivado (es lo que de verdad impide entrar)
      isActive: !bannedIds.has(p.id) && p.is_active !== false,
      createdAt: p.created_at,
    }));

    return NextResponse.json({ users, viewer: { id: check.userId, role: check.role } });
  } catch (err: unknown) {
    console.error('[admin:users:GET]', err);
    return NextResponse.json({ error: 'Error al consultar usuarios' }, { status: 500 });
  }
}

function deny(error: string, status = 403) {
  return NextResponse.json({ error }, { status });
}

// Editar una cuenta: nombre, tipo de cuenta o activar/desactivar.
// - Admin: solo viajeros y vendedores (cambiar entre viajero y vendedor, desactivar).
// - God: además convierte en Admin y le quita el Admin a otros.
// - Nadie toca una cuenta God desde aquí: eso solo se hace por SQL (y la base lo impide).
export async function PATCH(request: Request) {
  try {
    const body = (await request.json().catch(() => null)) as {
      userId?: string;
      fullName?: string;
      role?: UserRole;
      isActive?: boolean;
    } | null;

    const admin = getSupabaseAdmin();
    const check = await requireStaff(request, admin);
    if (!check.ok) return check.response;
    // Los cambios se hacen a nombre de quien está en el panel (queda en el registro de acciones)
    const db = getSupabaseAdmin({ actorId: check.userId });

    if (!body?.userId || typeof body.userId !== 'string') {
      return deny('ID de usuario requerido', 400);
    }

    const { data: target } = await admin.from('profiles').select('id, role').eq('id', body.userId).maybeSingle();
    if (!target) return deny('No existe esa cuenta', 404);
    const targetRole = target.role as UserRole;

    const denied = checkAccountChange({
      callerId: check.userId,
      callerRole: check.role,
      targetId: body.userId,
      targetRole,
      role: body.role,
      isActive: typeof body.isActive === 'boolean' ? body.isActive : undefined,
    });
    if (denied) return deny(denied.error, denied.status);

    const updates: Record<string, unknown> = {};
    if (typeof body.fullName === 'string' && body.fullName.trim()) {
      updates.full_name = body.fullName.trim().slice(0, 120);
    }

    if (body.role !== undefined && body.role !== targetRole) {
      if (body.role === 'admin') {
        // Las cuentas Admin no venden: no se convierte a nadie con comisiones por cobrar.
        // Cuentan las reservas referidas pendientes (pueden confirmarse) y las confirmadas sin pagar.
        const { count, error: countError } = await admin
          .from('bookings')
          .select('id', { count: 'exact', head: true })
          .eq('referrer_id', body.userId)
          .or('status.eq.pending,and(status.eq.confirmed,commission_paid_at.is.null)');
        if (countError) {
          console.error('[admin:users:PATCH:commissions]', countError);
          return deny('No se pudo revisar si la cuenta tiene comisiones pendientes', 500);
        }
        if (count && count > 0) {
          return deny(
            `No se puede convertir en Admin: tiene ${count} ${count === 1 ? 'reserva referida' : 'reservas referidas'} sin pagar o por confirmar. Págale primero en Comisiones.`,
            409
          );
        }
      }
      updates.role = body.role;
    }

    if (typeof body.isActive === 'boolean') {
      updates.is_active = body.isActive;
    }

    if (Object.keys(updates).length === 0) {
      return deny('No hay cambios válidos para guardar', 400);
    }

    // Activar/desactivar de verdad: bloqueo en Supabase Auth (impide iniciar sesión y renovar la sesión)
    if (typeof body.isActive === 'boolean') {
      const { error: banError } = await setAccountActive(admin, body.userId, body.isActive);
      if (banError) {
        console.error('[admin:users:PATCH:ban]', banError);
        return deny(body.isActive ? 'No se pudo reactivar la cuenta' : 'No se pudo desactivar la cuenta', 500);
      }
    }

    const { error: profileError } = await db.from('profiles').update(updates).eq('id', body.userId);
    if (profileError) {
      console.error('[admin:users:PATCH]', profileError);
      return deny('No se pudo actualizar la cuenta', 500);
    }

    return NextResponse.json({ success: true, updated: updates });
  } catch (err: unknown) {
    console.error('[admin:users:PATCH:fatal]', err);
    return NextResponse.json({ error: 'Error al actualizar usuario' }, { status: 500 });
  }
}
