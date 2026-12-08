import { notFound } from 'next/navigation';

// Páginas internas (/dev/...): muestrario de componentes y vista previa del panel.
// Solo existen en desarrollo; en la web publicada dan 404.
export default function DevLayout({ children }: { children: React.ReactNode }) {
  if (process.env.NODE_ENV === 'production') notFound();
  return children;
}
