-- =====================================================
-- MiTienda3D
-- Migración 007: acceso seguro a admin_users
-- =====================================================

grant select
on public.admin_users
to authenticated;


create policy "Admins pueden ver administradores"
on public.admin_users
for select
to authenticated
using (
    public.is_admin()
);