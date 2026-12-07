/**
 * Video 360° de prueba para desarrollo, mientras los tours no tengan su MP4 real.
 * Es el panorama de ejemplo que publica three.js; se reproduce desde su sitio (permite CORS).
 */
export const TEST_VIDEO_360_URL = 'https://threejs.org/examples/textures/pano.mp4';

const YOUTUBE_ID = /^[A-Za-z0-9_-]{11}$/;
const VIDEO_FILE = /\.(mp4|webm|mov|m4v)$/i;

export type Video360Source =
  | { kind: 'file'; src: string }
  | { kind: 'youtube'; embedUrl: string };

function parseUrl(url: string | null | undefined): URL | null {
  if (!url) return null;
  try {
    return new URL(url.trim());
  } catch {
    return null;
  }
}

/** Saca el ID de un enlace de YouTube (youtu.be, watch?v=, embed/, shorts/, live/). */
export function youtubeId(url: string | null | undefined): string | null {
  const parsed = parseUrl(url);
  if (!parsed) return null;
  const host = parsed.hostname.replace(/^www\.|^m\./, '');
  let id: string | null = null;
  if (host === 'youtu.be') {
    id = parsed.pathname.slice(1).split('/')[0];
  } else if (host === 'youtube.com' || host === 'youtube-nocookie.com') {
    id = parsed.searchParams.get('v');
    if (!id) {
      const match = parsed.pathname.match(/^\/(?:embed|shorts|live)\/([^/?]+)/);
      id = match ? match[1] : null;
    }
  }
  return id && YOUTUBE_ID.test(id) ? id : null;
}

/** true si la URL apunta a un archivo de video (MP4, WebM, MOV), p. ej. en Supabase Storage. */
export function isVideoFile(url: string | null | undefined): boolean {
  const parsed = parseUrl(url);
  return !!parsed && /^https?:$/.test(parsed.protocol) && VIDEO_FILE.test(parsed.pathname);
}

/**
 * Qué reproducir en el visor 360°:
 * - Archivo MP4/WebM equirectangular → visor propio con three.js (se gira arrastrando o moviendo el celular).
 * - Enlace de YouTube → reproductor de YouTube incrustado (se ve plano: YouTube no activa el 360° al incrustarlo).
 * - Nada válido → en desarrollo, el video de prueba; en producción, null (se muestra la ilustración).
 */
export function resolveVideo360(url: string | null | undefined): Video360Source | null {
  if (isVideoFile(url)) return { kind: 'file', src: url!.trim() };
  const id = youtubeId(url);
  if (id) return { kind: 'youtube', embedUrl: `https://www.youtube.com/embed/${id}?rel=0&playsinline=1` };
  if (process.env.NODE_ENV === 'development') return { kind: 'file', src: TEST_VIDEO_360_URL };
  return null;
}
