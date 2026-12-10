import type { ReactNode } from 'react';
import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Crear cuenta de vendedor',
  description: 'Vende tours de Andemar con tu código y gana comisión por cada reserva confirmada.',
  alternates: { canonical: '/registro/vendedor' },
};

export default function Layout({ children }: { children: ReactNode }) {
  return children;
}
