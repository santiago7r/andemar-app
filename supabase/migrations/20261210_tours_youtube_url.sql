-- Enlace opcional a un video largo del tour en YouTube (no listado: solo se ve con el enlace).
-- El video 360° corto (10–15 s) sigue en video_360_url.
-- Aplícalo a mano en Supabase → SQL Editor.
alter table tours add column if not exists youtube_url text;
