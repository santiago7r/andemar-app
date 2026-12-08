import type { Viewport } from 'next';
import { notFound } from 'next/navigation';
import { supabase } from '@/lib/supabase';
import { resolveVideo360 } from '@/lib/video';
import AppVisor from '@/components/AppVisor';

// Visor 360° a pantalla completa para la app móvil (A7): la app lo abre dentro de un WebView.
export const revalidate = 0;

// viewport-fit=cover: el video pasa bajo la barra de estado y los controles usan las zonas seguras.
export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  viewportFit: 'cover',
  themeColor: '#10352F',
};

export const metadata = {
  title: 'Visor 360° — Andemar',
  robots: { index: false },
};

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export default async function VisorPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  if (!UUID.test(id)) notFound();

  const { data: tour } = await supabase
    .from('tours')
    .select('id, slug, title, video_360_url, active')
    .eq('id', id)
    .maybeSingle();

  if (!tour || tour.active === false) notFound();

  const shortTitle = String(tour.title).split('·')[0].trim();

  return <AppVisor tourId={tour.id} tourSlug={tour.slug} title={shortTitle} source={resolveVideo360(tour.video_360_url)} />;
}
