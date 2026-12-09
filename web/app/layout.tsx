import type { ReactNode } from 'react';
import type { Metadata } from 'next';
import { SITE_URL } from '@/lib/site';
import { Fraunces, Inter } from 'next/font/google';
import './globals.css';
import AuthNav from '@/components/AuthNav';

const fraunces = Fraunces({
  subsets: ['latin'],
  weight: ['600'],
  variable: '--font-fraunces',
  display: 'swap',
});

const inter = Inter({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700'],
  variable: '--font-inter',
  display: 'swap',
});

const DESCRIPTION =
  'Reserva tours de playa, islas y montaña en Colombia y míralos antes en video 360°. El Caribe y los Andes, en un mismo viaje.';

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: 'Andemar — Tours en el Caribe y los Andes de Colombia',
    template: '%s · Andemar',
  },
  description: DESCRIPTION,
  applicationName: 'Andemar',
  openGraph: {
    type: 'website',
    locale: 'es_CO',
    siteName: 'Andemar',
    title: 'Andemar — Tours en el Caribe y los Andes de Colombia',
    description: DESCRIPTION,
    url: '/',
  },
  twitter: { card: 'summary' },
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="es" className={`${fraunces.variable} ${inter.variable}`} suppressHydrationWarning>
      <body suppressHydrationWarning>
        <AuthNav />
        {children}
      </body>
    </html>
  );
}
