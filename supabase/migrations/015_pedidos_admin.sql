-- =====================================================
-- MiTienda3D
-- Migración 015: funciones administrativas de pedidos
-- =====================================================

alter table public.pedidos
add column if not exists comentario_admin text;

alter table public.pedidos
add column if not exists oculto_admin boolean
default false
not null;