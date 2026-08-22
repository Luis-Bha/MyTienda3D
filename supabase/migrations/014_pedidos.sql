-- =====================================================
-- MiTienda3D
-- Migración 014: ampliar pedidos existentes
-- =====================================================


-- =====================================================
-- DATOS DEL USUARIO
-- =====================================================

alter table public.pedidos
add column if not exists usuario_id uuid
references auth.users(id)
on delete set null;


-- =====================================================
-- DIRECCIÓN
-- =====================================================

alter table public.pedidos
add column if not exists direccion jsonb
default '{}'::jsonb;


-- =====================================================
-- PAGO COMPLETO
-- =====================================================

alter table public.pedidos
add column if not exists pago jsonb
default '{}'::jsonb;


-- =====================================================
-- PRODUCTOS
-- =====================================================

alter table public.pedidos
add column if not exists productos jsonb
default '[]'::jsonb;


-- =====================================================
-- CANTIDAD DE PRODUCTOS
-- =====================================================

alter table public.pedidos
add column if not exists cantidad_productos integer
default 0;


-- =====================================================
-- RLS
-- =====================================================

alter table public.pedidos
enable row level security;


-- =====================================================
-- PERMISOS
-- =====================================================

grant select, insert, update
on public.pedidos
to authenticated;


-- =====================================================
-- POLÍTICA: CLIENTE CREA SU PEDIDO
-- =====================================================

create policy "Usuarios pueden crear sus pedidos"
on public.pedidos
for insert
to authenticated
with check (
    auth.uid() = usuario_id
);


-- =====================================================
-- POLÍTICA: CLIENTE VE SUS PEDIDOS
-- =====================================================

create policy "Usuarios pueden ver sus pedidos"
on public.pedidos
for select
to authenticated
using (
    auth.uid() = usuario_id
);


-- =====================================================
-- POLÍTICA: ADMIN VE TODOS
-- =====================================================

create policy "Admins pueden ver todos los pedidos"
on public.pedidos
for select
to authenticated
using (
    public.is_admin()
);


-- =====================================================
-- POLÍTICA: ADMIN ACTUALIZA
-- =====================================================

create policy "Admins pueden actualizar pedidos"
on public.pedidos
for update
to authenticated
using (
    public.is_admin()
)
with check (
    public.is_admin()
);