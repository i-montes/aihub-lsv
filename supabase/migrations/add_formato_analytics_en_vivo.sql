-- Post redes: en qué formato se armó la pieza ("en-vivo" o "silla-nacional").
-- Correr antes de desplegar el modo Silla Nacional: la app ya manda la columna al guardar.
alter table public.analytics_en_vivo
  add column if not exists formato text not null default 'en-vivo';
