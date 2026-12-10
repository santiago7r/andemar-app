import type { ReactNode } from 'react';
import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Crear cuenta de viajero',
  description: 'Crea tu cuenta de viajero en Andemar y guarda tus reservas de tours en Colombia.',
  alternates: { canonical: '/registro/viajero' },
};

export default function Layout({ children }: { children: ReactNode }) {
  return children;
}
