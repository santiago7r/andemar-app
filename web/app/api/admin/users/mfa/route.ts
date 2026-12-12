import { NextResponse } from 'next/server';
import { getSupabaseAdmin } from '@/lib/supabase-admin';
import { requireStaff } from '@/lib/require-staff';
import { isGod } from '@/lib/roles';

// Quitar la verificación en 2 pasos de un Admin que perdió el celular (solo God).
// La próxima vez que entre a /admin se le pedirá configurarla de nuevo con un QR nuevo.
// A un God no se le quita desde aquí: eso se hace en Supabase (ver PLAN-PERMISOS.md).
export async function POST(request: Request) {
  try {
    const admin = getSupabaseAdmin();
    const check = await requireStaff(request, admin, 'god');
    if (!check.ok) return check.response;
    const db = getSupabaseAdmin({ actorId: check.userId });

    const body = (await request.json().catch(() => null)) as { userId?: string } | null;
    if (!body?.userId || typeof body.userId !== 'string') {
      return NextResponse.json({ error: 'Cuenta requerida' }, { status: 400 });
    }
    if (body.userId === check.userId) {
      return NextResponse.json({ error: 'No puedes quitarte tu propio código' }, { status: 400 });
    }

    const { data: target } = await admin.from('profiles').select('role').eq('id', body.userId).maybeSingle();
    if (!target) return NextResponse.json({ error: 'No existe esa cuenta' }, { status: 404 });
    if (isGod(target.role)) {
      return NextResponse.json({ error: 'A un God se le quita el código desde Supabase, no desde aquí' }, { status: 403 });
    }

    const { data: factors, error: listError } = await admin.auth.admin.mfa.listFactors({ userId: body.userId });
    if (listError) {
      console.error('[admin:users:mfa:list]', listError);
      return NextResponse.json({ error: 'No se pudo revisar el código de esa cuenta' }, { status: 500 });
    }
    if (!factors?.factors.length) {
      return NextResponse.json({ error: 'Esa cuenta no tiene código configurado' }, { status: 409 });
    }
    for (const f of factors.factors) {
      const { error } = await admin.auth.admin.mfa.deleteFactor({ userId: body.userId, id: f.id });
      if (error) {
        console.error('[admin:users:mfa:delete]', error);
        return NextResponse.json({ error: 'No se pudo quitar el código' }, { status: 500 });
      }
    }

    // Queda en el registro de acciones (la función solo la puede llamar el servidor)
    const { error: auditError } = await db.rpc('audit_mfa_reset', { p_user: body.userId });
    if (auditError) console.error('[admin:users:mfa:audit]', auditError);

    return NextResponse.json({ success: true });
  } catch (err: unknown) {
    console.error('[admin:users:mfa:fatal]', err);
    return NextResponse.json({ error: 'Error al quitar el código' }, { status: 500 });
  }
}
