alter table public.productos
add column if not exists imagenes jsonb
default '[]'::jsonb;