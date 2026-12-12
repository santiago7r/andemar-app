import { createClient } from '@supabase/supabase-js';

// Polyfill para Node.js 20 donde WebSocket nativo no está activo por defecto
if (typeof window === 'undefined' && !globalThis.WebSocket) {
  // @ts-expect-error polyfill para entornos node sin global WebSocket
  globalThis.WebSocket = class DummyWebSocket {};
}

// Cliente con la clave secreta: salta RLS. Solo se importa desde rutas /api y
// páginas del servidor, nunca desde un archivo con 'use client'.
//
// Registro de acciones (migración 20261212_registro_de_acciones): la base anota quién hizo cada
// cambio leyendo estos encabezados, que solo acepta cuando la petición trae la llave del servidor.
// - actorId: la persona del panel que hace el cambio (Admin o God).
// - source: de dónde viene un cambio automático, p. ej. 'wompi'.
export function getSupabaseAdmin(opts: { actorId?: string; source?: string } = {}) {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !serviceKey) {
    throw new Error('Falta SUPABASE_SERVICE_ROLE_KEY en web/.env.local');
  }
  const headers: Record<string, string> = {};
  if (opts.actorId) headers['x-andemar-actor'] = opts.actorId;
  if (opts.source) headers['x-andemar-source'] = opts.source;
  return createClient(url, serviceKey, {
    auth: { persistSession: false, autoRefreshToken: false },
    global: { headers },
  });
}
