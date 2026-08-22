-- =====================================================
-- MiTienda3D - Catálogo simplificado
-- Migración 016
-- =====================================================


-- =====================================================
-- PRODUCTOS
-- =====================================================

alter table public.productos

add column if not exists personalizable
boolean not null default false;


-- =====================================================
-- CONFIGURACIÓN DE TIENDA
-- =====================================================

alter table public.configuracion_tienda

add column if not exists precio_por_gramo
numeric(10,2) not null default 0.80;


-- =====================================================
-- VALOR INICIAL
-- =====================================================

update public.configuracion_tienda

set precio_por_gramo = 0.80

where precio_por_gramo is null;


-- =====================================================
-- COMENTARIOS
-- =====================================================

comment on column public.productos.personalizable
is 'Indica si el producto puede ser personalizado por el cliente.';


comment on column public.configuracion_tienda.precio_por_gramo
is 'Precio utilizado como referencia para calcular el costo según el peso del modelo.';