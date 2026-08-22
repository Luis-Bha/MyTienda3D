-- =====================================================
-- MiTienda3D - BASE DE DATOS INICIAL
-- Migración 001
-- =====================================================

-- =====================================================
-- EXTENSIONES
-- =====================================================

create extension if not exists "pgcrypto";


-- =====================================================
-- PRODUCTOS
-- =====================================================

create table if not exists public.productos (
    id uuid primary key default gen_random_uuid(),

    nombre text not null,

    descripcion text default '',

    emoji text default '📦',

    activo boolean not null default true,

    creado_en timestamptz not null default now(),

    actualizado_en timestamptz not null default now()
);


-- =====================================================
-- TAMAÑOS DE PRODUCTOS
-- =====================================================

create table if not exists public.producto_tamanos (
    id uuid primary key default gen_random_uuid(),

    producto_id uuid not null
        references public.productos(id)
        on delete cascade,

    tamano text not null
        check (
            tamano in (
                'pequeno',
                'mediano',
                'grande'
            )
        ),

    porcentaje numeric not null,

    precio numeric(10,2) not null default 0,

    peso numeric(10,2) not null default 0,

    x numeric(10,2) not null default 0,

    y numeric(10,2) not null default 0,

    z numeric(10,2) not null default 0,

    creado_en timestamptz not null default now(),

    unique(producto_id, tamano)
);


-- =====================================================
-- IMÁGENES
-- =====================================================

create table if not exists public.producto_imagenes (
    id uuid primary key default gen_random_uuid(),

    producto_id uuid not null
        references public.productos(id)
        on delete cascade,

    url text not null,

    orden integer not null default 0,

    creado_en timestamptz not null default now()
);


-- =====================================================
-- COLORES
-- =====================================================

create table if not exists public.colores (
    id uuid primary key default gen_random_uuid(),

    nombre text not null,

    codigo text not null,

    es_universal boolean not null default true,

    activo boolean not null default true,

    creado_en timestamptz not null default now()
);


-- =====================================================
-- COLORES DISPONIBLES POR PRODUCTO
-- =====================================================

create table if not exists public.producto_colores (
    producto_id uuid not null
        references public.productos(id)
        on delete cascade,

    color_id uuid not null
        references public.colores(id)
        on delete cascade,

    creado_en timestamptz not null default now(),

    primary key (producto_id, color_id)
);


-- =====================================================
-- CONFIGURACIÓN UNIVERSAL
-- =====================================================

create table if not exists public.configuracion_tienda (
    id integer primary key default 1,

    limite_x numeric(10,2) not null default 18,

    limite_y numeric(10,2) not null default 18,

    limite_z numeric(10,2) not null default 18,

    actualizado_en timestamptz not null default now(),

    constraint una_sola_configuracion
        check (id = 1)
);


-- =====================================================
-- PEDIDOS
-- =====================================================

create table if not exists public.pedidos (
    id uuid primary key default gen_random_uuid(),

    numero_pedido bigint generated always as identity unique,

    cliente_nombre text not null,

    cliente_email text not null,

    cliente_telefono text default '',

    estado text not null default 'recibido'
        check (
            estado in (
                'recibido',
                'confirmado',
                'imprimiendo',
                'impreso',
                'preparando',
                'enviado',
                'entregado',
                'cancelado'
            )
        ),

    estado_pago text not null default 'pendiente'
        check (
            estado_pago in (
                'pendiente',
                'aprobado',
                'rechazado',
                'reembolsado'
            )
        ),

    subtotal numeric(10,2) not null default 0,

    envio numeric(10,2) not null default 0,

    total numeric(10,2) not null default 0,

    creado_en timestamptz not null default now(),

    actualizado_en timestamptz not null default now()
);


-- =====================================================
-- DIRECCIÓN DEL PEDIDO
-- =====================================================

create table if not exists public.pedido_direcciones (
    id uuid primary key default gen_random_uuid(),

    pedido_id uuid not null
        references public.pedidos(id)
        on delete cascade,

    estado text not null default 'Nuevo León',

    ciudad text not null default 'Monterrey',

    colonia text not null default '',

    calle text not null default '',

    numero_exterior text not null default '',

    numero_interior text default '',

    codigo_postal text not null default '',

    referencias text default '',

    creado_en timestamptz not null default now()
);


-- =====================================================
-- PRODUCTOS DEL PEDIDO
-- =====================================================

create table if not exists public.pedido_productos (
    id uuid primary key default gen_random_uuid(),

    pedido_id uuid not null
        references public.pedidos(id)
        on delete cascade,

    producto_id uuid
        references public.productos(id)
        on delete set null,

    nombre_producto text not null,

    tamano text not null,

    porcentaje numeric not null default 100,

    color text default '',

    cantidad integer not null default 1
        check (cantidad > 0),

    precio_unitario numeric(10,2) not null default 0,

    subtotal numeric(10,2) not null default 0,

    medidas text default '',

    imagen text default '',

    creado_en timestamptz not null default now()
);


-- =====================================================
-- PERSONALIZACIONES
-- =====================================================

create table if not exists public.pedido_personalizaciones (
    id uuid primary key default gen_random_uuid(),

    pedido_producto_id uuid not null
        references public.pedido_productos(id)
        on delete cascade,

    texto text default '',

    color text default '',

    instrucciones text default '',

    creado_en timestamptz not null default now()
);


-- =====================================================
-- HISTORIAL DE ESTADOS
-- =====================================================

create table if not exists public.pedido_historial (
    id uuid primary key default gen_random_uuid(),

    pedido_id uuid not null
        references public.pedidos(id)
        on delete cascade,

    estado text not null,

    comentario text default '',

    creado_en timestamptz not null default now()
);


-- =====================================================
-- ÍNDICES
-- =====================================================

create index if not exists idx_productos_activo
on public.productos(activo);


create index if not exists idx_producto_tamanos_producto
on public.producto_tamanos(producto_id);


create index if not exists idx_producto_imagenes_producto
on public.producto_imagenes(producto_id);


create index if not exists idx_producto_colores_producto
on public.producto_colores(producto_id);


create index if not exists idx_pedidos_estado
on public.pedidos(estado);


create index if not exists idx_pedidos_estado_pago
on public.pedidos(estado_pago);


create index if not exists idx_pedidos_creado
on public.pedidos(creado_en);


create index if not exists idx_pedido_productos_pedido
on public.pedido_productos(pedido_id);


create index if not exists idx_pedido_historial_pedido
on public.pedido_historial(pedido_id);


-- =====================================================
-- CONFIGURACIÓN INICIAL
-- =====================================================

insert into public.configuracion_tienda (
    id,
    limite_x,
    limite_y,
    limite_z
)
values (
    1,
    18,
    18,
    18
)
on conflict (id) do nothing;


-- =====================================================
-- COLORES UNIVERSALES INICIALES
-- =====================================================

insert into public.colores (
    nombre,
    codigo,
    es_universal,
    activo
)
values
    ('Rojo', '#e63946', true, true),
    ('Naranja', '#f97316', true, true),
    ('Amarillo', '#facc15', true, true),
    ('Verde', '#16a34a', true, true),
    ('Verde oscuro', '#166534', true, true),
    ('Azul', '#2563eb', true, true),
    ('Azul claro', '#60a5fa', true, true),
    ('Celeste', '#67e8f9', true, true),
    ('Morado', '#7c3aed', true, true),
    ('Rosa', '#ec4899', true, true),
    ('Rosa claro', '#f9a8d4', true, true),
    ('Café', '#92400e', true, true),
    ('Beige', '#d6b88c', true, true),
    ('Blanco', '#ffffff', true, true),
    ('Gris', '#737373', true, true),
    ('Gris claro', '#d4d4d4', true, true),
    ('Negro', '#171717', true, true),
    ('Dorado', '#d4af37', true, true),
    ('Plateado', '#c0c0c0', true, true),
    ('Turquesa', '#14b8a6', true, true),
    ('Vino', '#7f1d1d', true, true),
    ('Azul marino', '#1e3a8a', true, true),
    ('Lima', '#84cc16', true, true),
    ('Magenta', '#d946ef', true, true);