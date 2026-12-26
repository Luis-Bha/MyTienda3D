-- =====================================================
-- MiTienda3D
-- Migración 018:
--   1. Precios de mayoreo por modelo (públicos)
--   2. Enlace del modelo (solo administradores)
--   3. Costo de impresión y multiplicador (solo administradores)
--   4. Suspender / reactivar la tienda
--
-- Se puede ejecutar más de una vez sin perder datos.
-- =====================================================

begin;


-- =====================================================
-- 1. PRECIOS DE MAYOREO
-- Lista de bloques, por ejemplo:
-- [{"desde": 5, "precios": {"mediano": 85}}]
-- El precio normal del modelo aplica hasta el primer bloque.
-- =====================================================

alter table public.productos
add column if not exists precios_mayoreo jsonb
not null default '[]'::jsonb;

alter table public.productos
drop constraint if exists productos_precios_mayoreo_lista;

alter table public.productos
add constraint productos_precios_mayoreo_lista
check (
    jsonb_typeof(precios_mayoreo) = 'array'
);

comment on column public.productos.precios_mayoreo
is 'Bloques de precio por cantidad. Es información pública.';


-- =====================================================
-- 2. DATOS PRIVADOS DEL MODELO
-- =====================================================

create table if not exists public.producto_privado (

    producto_id uuid primary key
        references public.productos(id)
        on delete cascade,

    enlace_modelo text not null default '',

    actualizado_en timestamptz not null default now()

);

alter table public.producto_privado
enable row level security;

revoke all
on public.producto_privado
from anon, authenticated;

grant select, insert, update, delete
on public.producto_privado
to authenticated;

drop policy if exists "Admins administran datos privados de productos"
on public.producto_privado;

create policy "Admins administran datos privados de productos"
on public.producto_privado
for all
to authenticated
using (
    public.is_admin()
)
with check (
    public.is_admin()
);


-- =====================================================
-- 3. CONFIGURACIÓN PRIVADA
-- =====================================================

create table if not exists public.configuracion_privada (

    id integer primary key default 1,

    costo_impresion numeric(10,4) not null default 0.80
        check (costo_impresion >= 0),

    multiplicador_venta numeric(10,4) not null default 1.6
        check (multiplicador_venta >= 0),

    actualizado_en timestamptz not null default now(),

    constraint una_sola_configuracion_privada
        check (id = 1)

);

alter table public.configuracion_privada
enable row level security;

revoke all
on public.configuracion_privada
from anon, authenticated;

grant select, insert, update
on public.configuracion_privada
to authenticated;

drop policy if exists "Admins administran configuración privada"
on public.configuracion_privada;

create policy "Admins administran configuración privada"
on public.configuracion_privada
for all
to authenticated
using (
    public.is_admin()
)
with check (
    public.is_admin()
);

-- Conserva el valor que ya tenías en "Precio por gramo".
insert into public.configuracion_privada (
    id,
    costo_impresion
)
select
    1,
    precio_por_gramo
from public.configuracion_tienda
where id = 1
on conflict (id) do nothing;

-- La tabla configuracion_tienda es pública: se borra de ahí
-- el costo para que los clientes no puedan consultarlo.
update public.configuracion_tienda
set precio_por_gramo = 0
where id = 1;

comment on column public.configuracion_tienda.precio_por_gramo
is 'Sin uso. El costo está en configuracion_privada.costo_impresion.';


-- =====================================================
-- 4. ESTADO DE LA TIENDA
-- =====================================================

alter table public.configuracion_tienda
add column if not exists tienda_activa boolean
not null default true;

comment on column public.configuracion_tienda.tienda_activa
is 'false = la tienda pública muestra la pantalla de fuera de servicio.';

-- Los visitantes solo pueden leer esta tabla.
revoke insert, update, delete, truncate
on public.configuracion_tienda
from anon;

grant select
on public.configuracion_tienda
to anon, authenticated;

grant update
on public.configuracion_tienda
to authenticated;

drop policy if exists "Admins pueden actualizar la configuración"
on public.configuracion_tienda;

create policy "Admins pueden actualizar la configuración"
on public.configuracion_tienda
for update
to authenticated
using (
    public.is_admin()
)
with check (
    public.is_admin()
);

-- Restrictiva: aunque exista otra política más abierta,
-- nadie que no sea administrador puede modificar la tabla.
drop policy if exists "Solo admins modifican la configuración"
on public.configuracion_tienda;

create policy "Solo admins modifican la configuración"
on public.configuracion_tienda
as restrictive
for update
to authenticated
using (
    public.is_admin()
)
with check (
    public.is_admin()
);

commit;


-- Actualiza la API de Supabase con las columnas nuevas.
notify pgrst, 'reload schema';
