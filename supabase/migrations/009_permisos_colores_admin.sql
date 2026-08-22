-- =====================================================
-- MiTienda3D
-- Migración 009: permisos de administrador para colores
-- =====================================================

grant select, insert, update, delete
on public.colores
to authenticated;


create policy "Admins pueden ver colores"
on public.colores
for select
to authenticated
using (
    public.is_admin()
);


create policy "Admins pueden insertar colores"
on public.colores
for insert
to authenticated
with check (
    public.is_admin()
);


create policy "Admins pueden actualizar colores"
on public.colores
for update
to authenticated
using (
    public.is_admin()
)
with check (
    public.is_admin()
);


create policy "Admins pueden eliminar colores"
on public.colores
for delete
to authenticated
using (
    public.is_admin()
);