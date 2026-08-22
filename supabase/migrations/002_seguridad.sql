-- =====================================================
-- MiTienda3D - SEGURIDAD
-- Migración 002
-- =====================================================


-- =====================================================
-- ACTIVAR RLS
-- =====================================================

alter table public.productos
enable row level security;

alter table public.producto_tamanos
enable row level security;

alter table public.producto_imagenes
enable row level security;

alter table public.colores
enable row level security;

alter table public.producto_colores
enable row level security;

alter table public.configuracion_tienda
enable row level security;

alter table public.pedidos
enable row level security;

alter table public.pedido_direcciones
enable row level security;

alter table public.pedido_productos
enable row level security;

alter table public.pedido_personalizaciones
enable row level security;

alter table public.pedido_historial
enable row level security;


-- =====================================================
-- LECTURA PÚBLICA DEL CATÁLOGO
-- =====================================================

create policy "Productos activos visibles públicamente"
on public.productos
for select
to anon, authenticated
using (
    activo = true
);


create policy "Tamaños de productos activos visibles"
on public.producto_tamanos
for select
to anon, authenticated
using (
    exists (
        select 1
        from public.productos p
        where p.id = producto_id
        and p.activo = true
    )
);


create policy "Imágenes de productos activos visibles"
on public.producto_imagenes
for select
to anon, authenticated
using (
    exists (
        select 1
        from public.productos p
        where p.id = producto_id
        and p.activo = true
    )
);


create policy "Colores activos visibles"
on public.colores
for select
to anon, authenticated
using (
    activo = true
);


create policy "Colores de productos activos visibles"
on public.producto_colores
for select
to anon, authenticated
using (
    exists (
        select 1
        from public.productos p
        where p.id = producto_id
        and p.activo = true
    )
);


create policy "Configuración pública visible"
on public.configuracion_tienda
for select
to anon, authenticated
using (
    id = 1
);


-- =====================================================
-- PEDIDOS
-- =====================================================

-- Por ahora NO permitimos que el navegador lea,
-- cree, modifique ni elimine pedidos directamente.
--
-- Más adelante lo haremos mediante Auth + funciones
-- seguras de Supabase.
--
-- Al tener RLS activado y ninguna política para estas
-- operaciones, quedarán bloqueadas por defecto.


-- =====================================================
-- TABLAS DE PEDIDOS
-- =====================================================

-- Igualmente quedan protegidas sin políticas públicas.
-- Esto evita exponer:
--
-- nombres
-- teléfonos
-- correos
-- direcciones
-- productos comprados
-- información de pago
--
-- mientras construimos el sistema de usuarios y pedidos.


-- =====================================================
-- PERMISOS DE LECTURA DEL CATÁLOGO
-- =====================================================

grant select
on public.productos
to anon, authenticated;

grant select
on public.producto_tamanos
to anon, authenticated;

grant select
on public.producto_imagenes
to anon, authenticated;

grant select
on public.colores
to anon, authenticated;

grant select
on public.producto_colores
to anon, authenticated;

grant select
on public.configuracion_tienda
to anon, authenticated;


-- =====================================================
-- NO DAR PERMISOS DE ESCRITURA AL CLIENTE
-- =====================================================

revoke insert, update, delete
on public.productos
from anon, authenticated;

revoke insert, update, delete
on public.producto_tamanos
from anon, authenticated;

revoke insert, update, delete
on public.producto_imagenes
from anon, authenticated;

revoke insert, update, delete
on public.colores
from anon, authenticated;

revoke insert, update, delete
on public.producto_colores
from anon, authenticated;

revoke insert, update, delete
on public.configuracion_tienda
from anon, authenticated;


-- =====================================================
-- TABLAS SENSIBLES
-- =====================================================

revoke all
on public.pedidos
from anon, authenticated;

revoke all
on public.pedido_direcciones
from anon, authenticated;

revoke all
on public.pedido_productos
from anon, authenticated;

revoke all
on public.pedido_personalizaciones
from anon, authenticated;

revoke all
on public.pedido_historial
from anon, authenticated;