import { NextResponse } from 'next/server';
import { applyTransaction, fetchTransaction, isValidEvent, type WompiTransaction } from '@/lib/wompi';

// Configura esta URL en el dashboard de Wompi como "URL de eventos":
//   https://tu-dominio.com/api/wompi/webhook
export async function POST(request: Request) {
  if (!process.env.WOMPI_EVENTS_SECRET) {
    console.error('[wompi:webhook] Falta WOMPI_EVENTS_SECRET: no se puede verificar la firma');
    return NextResponse.json({ error: 'Pagos no configurados' }, { status: 503 });
  }

  const event = await request.json().catch(() => null);
  if (!event || !isValidEvent(event)) {
    return NextResponse.json({ error: 'Firma inválida' }, { status: 401 });
  }

  if (event.event === 'transaction.updated') {
    // La firma de Wompi no cubre la referencia (el id de la reserva). Por eso no se usa la
    // transacción del evento tal cual: se vuelve a pedir a la API de Wompi y se aplica esa.
    const eventTx = event.data?.transaction as WompiTransaction | undefined;
    const tx = eventTx?.id ? await fetchTransaction(eventTx.id) : null;
    if (!tx) {
      // 502 para que Wompi reintente más tarde
      return NextResponse.json({ error: 'No se pudo verificar la transacción con Wompi' }, { status: 502 });
    }
    await applyTransaction(tx);
  }
  return NextResponse.json({ ok: true });
}
