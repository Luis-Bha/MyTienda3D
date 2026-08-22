-- =====================================================
-- MiTienda3D
-- Migración 005: relación entre ID local y UUID
-- =====================================================

alter table public.productos
add column if not exists local_id text;

update public.productos
set local_id = 'dragon'
where id = '11111111-1111-1111-1111-111111111111';

update public.productos
set local_id = 'robot'
where id = '22222222-2222-2222-2222-222222222222';

update public.productos
set local_id = 'gato'
where id = '33333333-3333-3333-3333-333333333333';

create unique index if not exists
idx_productos_local_id
on public.productos(local_id);