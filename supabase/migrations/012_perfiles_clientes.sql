-- =====================================================
-- MiTienda3D
-- Migración 012: perfiles de clientes
-- =====================================================

create table if not exists public.profiles (

    id uuid primary key
        references auth.users(id)
        on delete cascade,

    nombre text,

    telefono text,

    creado_en timestamptz
        default now(),

    actualizado_en timestamptz
        default now()

);


-- =====================================================
-- RLS
-- =====================================================

alter table public.profiles
enable row level security;


-- =====================================================
-- PERMISOS
-- =====================================================

grant select, insert, update
on public.profiles
to authenticated;


-- =====================================================
-- CADA USUARIO PUEDE VER SU PERFIL
-- =====================================================

create policy "Usuarios pueden ver su perfil"
on public.profiles
for select
to authenticated
using (
    auth.uid() = id
);


-- =====================================================
-- CADA USUARIO PUEDE CREAR SU PERFIL
-- =====================================================

create policy "Usuarios pueden crear su perfil"
on public.profiles
for insert
to authenticated
with check (
    auth.uid() = id
);


-- =====================================================
-- CADA USUARIO PUEDE ACTUALIZAR SU PERFIL
-- =====================================================

create policy "Usuarios pueden actualizar su perfil"
on public.profiles
for update
to authenticated
using (
    auth.uid() = id
)
with check (
    auth.uid() = id
);