-- =====================================================
-- MiTienda3D
-- Migración 008: administradores pueden ver productos
-- =====================================================

grant select
on public.productos
to authenticated;

create policy "Admins pueden ver todos los productos"
on public.productos
for select
to authenticated
using (
    public.is_admin()
);