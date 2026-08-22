-- =====================================================
-- MiTienda3D
-- Migración 013: datos de dirección en profiles
-- =====================================================

alter table public.profiles
add column if not exists calle text;

alter table public.profiles
add column if not exists colonia text;

alter table public.profiles
add column if not exists codigo_postal text;

alter table public.profiles
add column if not exists ciudad text;

alter table public.profiles
add column if not exists estado text;