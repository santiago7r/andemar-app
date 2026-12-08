-- Migración para función F1: Código de referido al registrarse
-- Agrega columna referred_by_id en la tabla profiles para asociar viajeros a vendedores

ALTER TABLE public.profiles
ADD COLUMN IF NOT EXISTS referred_by_id UUID REFERENCES public.profiles(id);

CREATE INDEX IF NOT EXISTS idx_profiles_referred_by ON public.profiles(referred_by_id);

-- Comentario informativo
COMMENT ON COLUMN public.profiles.referred_by_id IS 'ID del vendedor que refirió a este usuario al momento de su registro';
