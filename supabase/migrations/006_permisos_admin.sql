-- =====================================================
-- MiTienda3D
-- Migración 006: sistema de administradores
-- =====================================================


-- =====================================================
-- TABLA DE ADMINISTRADORES
-- =====================================================

create table if not exists public.admin_users (

    user_id uuid primary key
        references auth.users(id)
        on delete cascade,

    creado_en timestamptz
        default now()

);


-- =====================================================
-- ACTIVAR RLS EN ADMIN_USERS
-- =====================================================

alter table public.admin_users
enable row level security;


-- =====================================================
-- REGISTRAR NUESTRO ADMIN
-- =====================================================

insert into public.admin_users (
    user_id
)

values (
    'e4f2cff6-2c71-4e92-967a-95a73183d535'
)

on conflict (user_id)
do nothing;


-- =====================================================
-- FUNCIÓN PARA COMPROBAR SI EL USUARIO ES ADMIN
-- =====================================================

create or replace function public.is_admin()
returns boolean
language sql
security definer
set search_path = public
as $$

    select exists (
        select 1
        from public.admin_users
        where user_id = auth.uid()
    );

$$;


-- =====================================================
-- PERMISOS PARA LA FUNCIÓN
-- =====================================================

grant execute
on function public.is_admin()
to authenticated;


-- =====================================================
-- PERMISOS DE TABLAS PARA AUTHENTICATED
-- =====================================================

grant select, insert, update, delete
on public.productos
to authenticated;

grant select, insert, update, delete
on public.producto_tamanos
to authenticated;


-- =====================================================
-- PRODUCTOS
-- =====================================================

create policy "Admins pueden insertar productos"
on public.productos
for insert
to authenticated
with check (
    public.is_admin()
);


create policy "Admins pueden actualizar productos"
on public.productos
for update
to authenticated
using (
    public.is_admin()
)
with check (
    public.is_admin()
);


create policy "Admins pueden eliminar productos"
on public.productos
for delete
to authenticated
using (
    public.is_admin()
);


-- =====================================================
-- TAMAÑOS
-- =====================================================

create policy "Admins pueden insertar tamaños"
on public.producto_tamanos
for insert
to authenticated
with check (
    public.is_admin()
);


create policy "Admins pueden actualizar tamaños"
on public.producto_tamanos
for update
to authenticated
using (
    public.is_admin()
)
with check (
    public.is_admin()
);


create policy "Admins pueden eliminar tamaños"
on public.producto_tamanos
for delete
to authenticated
using (
    public.is_admin()
);