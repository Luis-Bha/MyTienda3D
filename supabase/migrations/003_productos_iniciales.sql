-- =====================================================
-- MiTienda3D
-- Migración 003: productos iniciales
-- =====================================================


-- =====================================================
-- PRODUCTO 1: DRAGÓN
-- =====================================================

insert into public.productos (
    id,
    nombre,
    descripcion,
    emoji,
    activo
)

values (
    '11111111-1111-1111-1111-111111111111',
    'Dragón articulado',
    'Figura articulada impresa en 3D. Sus diferentes segmentos permiten moverla y colocarla en distintas posiciones.',
    '🐉',
    true
)

on conflict (id) do update set
    nombre = excluded.nombre,
    descripcion = excluded.descripcion,
    emoji = excluded.emoji,
    activo = excluded.activo;


-- Pequeño

insert into public.producto_tamanos (
    producto_id,
    tamano,
    porcentaje,
    precio,
    peso,
    x,
    y,
    z
)

values (
    '11111111-1111-1111-1111-111111111111',
    'pequeno',
    50,
    100,
    10,
    7.5,
    4,
    6
)

on conflict (producto_id, tamano)
do update set
    porcentaje = excluded.porcentaje,
    precio = excluded.precio,
    peso = excluded.peso,
    x = excluded.x,
    y = excluded.y,
    z = excluded.z;


-- Mediano

insert into public.producto_tamanos (
    producto_id,
    tamano,
    porcentaje,
    precio,
    peso,
    x,
    y,
    z
)

values (
    '11111111-1111-1111-1111-111111111111',
    'mediano',
    100,
    180,
    53,
    15,
    8,
    12
)

on conflict (producto_id, tamano)
do update set
    porcentaje = excluded.porcentaje,
    precio = excluded.precio,
    peso = excluded.peso,
    x = excluded.x,
    y = excluded.y,
    z = excluded.z;


-- Grande

insert into public.producto_tamanos (
    producto_id,
    tamano,
    porcentaje,
    precio,
    peso,
    x,
    y,
    z
)

values (
    '11111111-1111-1111-1111-111111111111',
    'grande',
    150,
    280,
    140,
    22.5,
    12,
    18
)

on conflict (producto_id, tamano)
do update set
    porcentaje = excluded.porcentaje,
    precio = excluded.precio,
    peso = excluded.peso,
    x = excluded.x,
    y = excluded.y,
    z = excluded.z;


-- =====================================================
-- PRODUCTO 2: ROBOT
-- =====================================================

insert into public.productos (
    id,
    nombre,
    descripcion,
    emoji,
    activo
)

values (
    '22222222-2222-2222-2222-222222222222',
    'Robot mini',
    'Pequeño modelo decorativo para escritorio, ideal para coleccionar o decorar tu espacio.',
    '🤖',
    true
)

on conflict (id) do update set
    nombre = excluded.nombre,
    descripcion = excluded.descripcion,
    emoji = excluded.emoji,
    activo = excluded.activo;


-- Pequeño

insert into public.producto_tamanos (
    producto_id,
    tamano,
    porcentaje,
    precio,
    peso,
    x,
    y,
    z
)

values (
    '22222222-2222-2222-2222-222222222222',
    'pequeno',
    50,
    70,
    10,
    5,
    4,
    6
)

on conflict (producto_id, tamano)
do update set
    porcentaje = excluded.porcentaje,
    precio = excluded.precio,
    peso = excluded.peso,
    x = excluded.x,
    y = excluded.y,
    z = excluded.z;


-- Mediano

insert into public.producto_tamanos (
    producto_id,
    tamano,
    porcentaje,
    precio,
    peso,
    x,
    y,
    z
)

values (
    '22222222-2222-2222-2222-222222222222',
    'mediano',
    100,
    120,
    35,
    10,
    8,
    12
)

on conflict (producto_id, tamano)
do update set
    porcentaje = excluded.porcentaje,
    precio = excluded.precio,
    peso = excluded.peso,
    x = excluded.x,
    y = excluded.y,
    z = excluded.z;


-- Grande

insert into public.producto_tamanos (
    producto_id,
    tamano,
    porcentaje,
    precio,
    peso,
    x,
    y,
    z
)

values (
    '22222222-2222-2222-2222-222222222222',
    'grande',
    150,
    190,
    90,
    15,
    12,
    18
)

on conflict (producto_id, tamano)
do update set
    porcentaje = excluded.porcentaje,
    precio = excluded.precio,
    peso = excluded.peso,
    x = excluded.x,
    y = excluded.y,
    z = excluded.z;


-- =====================================================
-- PRODUCTO 3: GATO
-- =====================================================

insert into public.productos (
    id,
    nombre,
    descripcion,
    emoji,
    activo
)

values (
    '33333333-3333-3333-3333-333333333333',
    'Gato articulado',
    'Figura pequeña y articulada que puede adoptar diferentes posiciones.',
    '🐱',
    true
)

on conflict (id) do update set
    nombre = excluded.nombre,
    descripcion = excluded.descripcion,
    emoji = excluded.emoji,
    activo = excluded.activo;


-- Pequeño

insert into public.producto_tamanos (
    producto_id,
    tamano,
    porcentaje,
    precio,
    peso,
    x,
    y,
    z
)

values (
    '33333333-3333-3333-3333-333333333333',
    'pequeno',
    50,
    60,
    7,
    4,
    3,
    4
)

on conflict (producto_id, tamano)
do update set
    porcentaje = excluded.porcentaje,
    precio = excluded.precio,
    peso = excluded.peso,
    x = excluded.x,
    y = excluded.y,
    z = excluded.z;


-- Mediano

insert into public.producto_tamanos (
    producto_id,
    tamano,
    porcentaje,
    precio,
    peso,
    x,
    y,
    z
)

values (
    '33333333-3333-3333-3333-333333333333',
    'mediano',
    100,
    100,
    30,
    8,
    6,
    8
)

on conflict (producto_id, tamano)
do update set
    porcentaje = excluded.porcentaje,
    precio = excluded.precio,
    peso = excluded.peso,
    x = excluded.x,
    y = excluded.y,
    z = excluded.z;


-- Grande

insert into public.producto_tamanos (
    producto_id,
    tamano,
    porcentaje,
    precio,
    peso,
    x,
    y,
    z
)

values (
    '33333333-3333-3333-3333-333333333333',
    'grande',
    150,
    160,
    70,
    12,
    9,
    12
)

on conflict (producto_id, tamano)
do update set
    porcentaje = excluded.porcentaje,
    precio = excluded.precio,
    peso = excluded.peso,
    x = excluded.x,
    y = excluded.y,
    z = excluded.z;