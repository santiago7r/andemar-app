// Dirección pública de la web, para enlaces absolutos (Google, redes sociales, sitemap).
// En Vercel se puede fijar con NEXT_PUBLIC_SITE_URL cuando haya dominio propio.
export const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL || 'https://andemar-app.vercel.app').replace(/\/$/, '');
