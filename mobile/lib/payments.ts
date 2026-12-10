import { useEffect, useState } from 'react';
import { SITE_URL } from './site';

// ¿Está activo el pago en línea con Wompi? Lo decide la web (GET /api/reservas).
// Se pregunta una vez por sesión; mientras llega la respuesta se muestran los textos de solicitud.
let cached: boolean | null = null;
let pending: Promise<boolean> | null = null;

function fetchPayOnline(): Promise<boolean> {
  if (cached !== null) return Promise.resolve(cached);
  if (!pending) {
    pending = fetch(`${SITE_URL}/api/reservas`)
      .then((r) => (r.ok ? r.json() : null))
      .then((data: { pagoEnLinea?: boolean } | null) => {
        cached = Boolean(data?.pagoEnLinea);
        return cached;
      })
      .catch(() => false)
      .finally(() => {
        pending = null;
      });
  }
  return pending;
}

export function usePayOnline() {
  const [payOnline, setPayOnline] = useState(cached ?? false);
  useEffect(() => {
    if (!SITE_URL || cached !== null) return;
    let alive = true;
    fetchPayOnline().then((v) => alive && setPayOnline(v));
    return () => {
      alive = false;
    };
  }, []);
  return payOnline;
}
