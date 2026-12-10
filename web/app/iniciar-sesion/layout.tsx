import type { ReactNode } from 'react';
import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Iniciar sesión',
  description: 'Entra a tu cuenta de Andemar para ver tus reservas o tu panel de vendedor.',
  alternates: { canonical: '/iniciar-sesion' },
};

export default function Layout({ children }: { children: ReactNode }) {
  return children;
}
