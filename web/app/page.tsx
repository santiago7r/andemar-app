import type { Metadata } from 'next';
import { supabase } from '@/lib/supabase';
import type { Tour } from '@/lib/types';
import HomeClient from '@/components/HomeClient';
import { attachOffers, loadLiveOffers } from '@/lib/offers-public';

// Sin cache: siempre trae los tours más recientes de Supabase.
export const revalidate = 0;

export const metadata: Metadata = {
  alternates: { canonical: '/' },
};

export default async function HomePage({
  searchParams,
}: {
  searchParams: Promise<{ ref?: string }>;
}) {
  const { ref } = await searchParams;

  const { data: tours, error } = await supabase
    .from('tours')
    .select('*')
    .eq('active', true)
    .order('created_at', { ascending: false });

  if (error) {
    console.error('Error cargando tours desde Supabase:', error);
  }

  const offers = await loadLiveOffers(supabase);
  return <HomeClient initialTours={attachOffers((tours as Tour[] | null) ?? [], offers)} refCode={ref} />;
}
