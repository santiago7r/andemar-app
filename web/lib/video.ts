/** Video 360° de prueba (YouTube) para desarrollo, mientras los tours no tengan su video real. */
export const TEST_VIDEO_360_URL = 'https://youtu.be/4iNr-roefRw';

const YOUTUBE_ID = /^[A-Za-z0-9_-]{11}$/;

/** Saca el ID de un enlace de YouTube (youtu.be, watch?v=, embed/, shorts/, live/). */
export function youtubeId(url: string | null | undefined): string | null {
  if (!url) return null;
  let parsed: URL;
  try {
    parsed = new URL(url.trim());
  } catch {
    return null;
  }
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

/**
 * URL lista para un iframe. YouTube no deja incrustar enlaces youtu.be ni watch?v=,
 * solo /embed/ID. Si el tour no tiene un video válido, en desarrollo usa el de prueba
 * y en producción devuelve null (se muestra la ilustración).
 */
export function video360EmbedUrl(url: string | null | undefined): string | null {
  const id = youtubeId(url) ?? (process.env.NODE_ENV === 'development' ? youtubeId(TEST_VIDEO_360_URL) : null);
  if (!id) return null;
  return `https://www.youtube.com/embed/${id}?rel=0&playsinline=1&modestbranding=1`;
}
