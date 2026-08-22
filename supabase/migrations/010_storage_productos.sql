-- =====================================================
-- MiTienda3D
-- Migración 010: Storage para imágenes de productos
-- =====================================================

insert into storage.buckets (
    id,
    name,
    public,
    file_size_limit,
    allowed_mime_types
)

values (
    'productos-imagenes',
    'productos-imagenes',
    true,
    5242880,
    array[
        'image/jpeg',
        'image/png',
        'image/webp',
        'image/gif'
    ]
)

on conflict (id)
do nothing;


-- =====================================================
-- ADMIN: SUBIR IMÁGENES
-- =====================================================

create policy "Admins pueden subir imagenes de productos"
on storage.objects
for insert
to authenticated
with check (
    bucket_id = 'productos-imagenes'
    and public.is_admin()
);


-- =====================================================
-- ADMIN: ACTUALIZAR IMÁGENES
-- =====================================================

create policy "Admins pueden actualizar imagenes de productos"
on storage.objects
for update
to authenticated
using (
    bucket_id = 'productos-imagenes'
    and public.is_admin()
)
with check (
    bucket_id = 'productos-imagenes'
    and public.is_admin()
);


-- =====================================================
-- ADMIN: ELIMINAR IMÁGENES
-- =====================================================

create policy "Admins pueden eliminar imagenes de productos"
on storage.objects
for delete
to authenticated
using (
    bucket_id = 'productos-imagenes'
    and public.is_admin()
);