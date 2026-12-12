'use client';

import { notFound, useSearchParams } from 'next/navigation';
import { Suspense } from 'react';
import AdminMfaGate from '@/components/admin/AdminMfaGate';

// Vista previa de la verificación en 2 pasos de /admin, solo en desarrollo.
// /dev/verificacion → primera vez (QR); /dev/verificacion?paso=codigo → pedir el código.
const QR =
  'data:image/svg+xml;utf8,' +
  encodeURIComponent(
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 21 21"><rect width="21" height="21" fill="#fff"/><path d="M1 1h7v7H1zM13 1h7v7h-7zM1 13h7v7H1z" fill="none" stroke="#1E2A24"/><path d="M3 3h3v3H3zM15 3h3v3h-3zM3 15h3v3H3zM10 2h2v2h-2zM10 6h1v3h-1zM12 10h3v1h-3zM10 12h2v3h-2zM15 14h3v2h-3zM13 17h2v3h-2zM17 18h3v2h-3z" fill="#1E2A24"/></svg>'
  );

function Preview() {
  const params = useSearchParams();
  if (process.env.NODE_ENV === 'production') notFound();
  const challenge = params.get('paso') === 'codigo';
  return (
    <main style={{ maxWidth: 1040, margin: '0 auto', padding: '32px 24px' }}>
      <AdminMfaGate
        onVerified={() => {}}
        preview={
          challenge
            ? { kind: 'challenge', factorId: 'demo' }
            : { kind: 'enroll', factorId: 'demo', qr: QR, secret: 'JBSWY3DPEHPK3PXP' }
        }
      />
    </main>
  );
}

export default function VerificacionPreviewPage() {
  return (
    <Suspense>
      <Preview />
    </Suspense>
  );
}
