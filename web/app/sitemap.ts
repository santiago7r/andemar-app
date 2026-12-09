import type { MetadataRoute } from 'next';
import { supabase } from '@/lib/supabase';
import { SITE_URL } from '@/lib/site';
import { missingLegalFields } from '@/lib/legal';

// Se vuelve a armar cada hora para incluir los tours nuevos
export const revalidate = 3600;

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const { data } = await supabase.from('tours').select('slug, created_at').eq('active', true);
  const tours = (data ?? []) as { slug: string; created_at: string }[];
  return [
    { url: `${SITE_URL}/`, changeFrequency: 'daily', priority: 1 },
    { url: `${SITE_URL}/registro`, changeFrequency: 'monthly', priority: 0.5 },
    ...(missingLegalFields().length
      ? []
      : ['/terminos', '/privacidad', '/cancelaciones'].map((path) => ({ url: `${SITE_URL}${path}`, changeFrequency: 'yearly' as const, priority: 0.3 }))),
    ...tours.map((t) => ({
      url: `${SITE_URL}/tours/${t.slug}`,
      lastModified: new Date(t.created_at),
      changeFrequency: 'weekly' as const,
      priority: 0.8,
    })),
  ];
}
