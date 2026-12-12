import { NextResponse } from 'next/server';
import { getSupabaseAdmin } from '@/lib/supabase-admin';
import { requireStaff } from '@/lib/require-staff';
import type { AuditEntry } from '@/lib/audit';

const PAGE_SIZE = 200;
const TYPES = ['tour', 'booking', 'profile', 'offer', 'promo'];

// Registro de acciones: solo God.
// Filtros opcionales: ?actor=<id>&type=tour|booking|profile|offer|promo&from=AAAA-MM-DD&to=AAAA-MM-DD
export async function GET(request: Request) {
  try {
    const admin = getSupabaseAdmin();
    const check = await requireStaff(request, admin, 'god');
    if (!check.ok) return check.response;

    const params = new URL(request.url).searchParams;
    const actor = params.get('actor');
    const type = params.get('type');
    const from = params.get('from');
    const to = params.get('to');
    const isDay = (v: string | null) => Boolean(v && /^\d{4}-\d{2}-\d{2}$/.test(v));

    let query = admin
      .from('audit_log')
      .select('id, created_at, actor_id, actor_email, source, action, entity_type, entity_id, entity_label, before, after')
      .order('created_at', { ascending: false })
      .limit(PAGE_SIZE);
    if (actor && /^[0-9a-f-]{36}$/.test(actor)) query = query.eq('actor_id', actor);
    if (type && TYPES.includes(type)) query = query.eq('entity_type', type);
    // Fechas en hora de Colombia (UTC−5)
    if (isDay(from)) query = query.gte('created_at', `${from}T00:00:00-05:00`);
    if (isDay(to)) query = query.lte('created_at', `${to}T23:59:59.999-05:00`);

    const { data, error } = await query;
    if (error) {
      console.error('[admin:audit:GET]', error);
      const missing = error.code === '42P01' || /audit_log/.test(error.message ?? '');
      return NextResponse.json(
        { error: missing ? 'Falta aplicar la migración del registro de acciones en Supabase.' : 'No se pudo cargar el registro' },
        { status: 500 }
      );
    }

    const entries: AuditEntry[] = (data ?? []).map((r) => ({
      id: r.id,
      createdAt: r.created_at,
      actorId: r.actor_id,
      actorEmail: r.actor_email,
      source: r.source,
      action: r.action,
      entityType: r.entity_type,
      entityId: r.entity_id,
      entityLabel: r.entity_label,
      before: r.before,
      after: r.after,
    }));

    // Personas que aparecen en el registro, para el filtro (sin filtrar por persona)
    const { data: actorRows } = await admin
      .from('audit_log')
      .select('actor_id, actor_email')
      .not('actor_id', 'is', null)
      .order('created_at', { ascending: false })
      .limit(1000);
    const actors = [
      ...new Map((actorRows ?? []).map((r) => [r.actor_id as string, (r.actor_email as string) ?? r.actor_id])).entries(),
    ].map(([id, email]) => ({ id, email }));

    return NextResponse.json({ entries, actors, limit: PAGE_SIZE });
  } catch (err: unknown) {
    console.error('[admin:audit:GET:fatal]', err);
    return NextResponse.json({ error: 'Error al consultar el registro' }, { status: 500 });
  }
}
