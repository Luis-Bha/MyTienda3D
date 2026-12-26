-- =====================================================
-- MiTienda3D
-- Migración 019:
--   1. Orden manual y fechas de activación de los colores
--   2. Ocultar los colores en modelos específicos
--
-- Se puede ejecutar más de una vez sin perder datos.
-- =====================================================

begin;


-- =====================================================
-- 1. COLORES: ORDEN Y FECHAS
-- orden = null significa "orden automático por fecha".
-- =====================================================

alter table public.colores
add column if not exists orden integer;

alter table public.colores
add column if not exists activado_en timestamptz;

alter table public.colores
add column if not exists desactivado_en timestamptz;

-- De los colores que ya existen no hay historial:
-- se parte de su fecha de creación.
update public.colores
set activado_en = creado_en
where activado_en is null;

update public.colores
set desactivado_en = creado_en
where desactivado_en is null
and activo = false;

alter table public.colores
alter column activado_en set default now();


-- Registra la fecha en cada cambio de estado. El orden manual
-- solo pertenece a los activos, por eso se limpia al cambiar.

create or replace function public.registrar_estado_color()
returns trigger
language plpgsql
set search_path = ''
as $$
begin

    if new.activo is distinct from old.activo then

        if new.activo then
            new.activado_en := now();
        else
            new.desactivado_en := now();
        end if;

        new.orden := null;

    end if;

    return new;

end;
$$;

drop trigger if exists registrar_estado_color
on public.colores;

create trigger registrar_estado_color
before update of activo
on public.colores
for each row
execute function public.registrar_estado_color();


-- Guarda el orden completo en una sola operación. Se ejecuta con
-- los permisos de quien la llama: solo un administrador puede
-- modificar la tabla de colores.

create or replace function public.guardar_orden_colores(
    ids uuid[]
)
returns void
language sql
security invoker
set search_path = ''
as $$
    update public.colores c
    set orden = lista.posicion
    from unnest(ids) with ordinality as lista(id, posicion)
    where c.id = lista.id
    and c.activo = true;
$$;

revoke execute
on function public.guardar_orden_colores(uuid[])
from public, anon;

grant execute
on function public.guardar_orden_colores(uuid[])
to authenticated;


-- =====================================================
-- 2. OCULTAR COLORES EN UN MODELO
-- =====================================================

alter table public.productos
add column if not exists ocultar_colores boolean
not null default false;

comment on column public.productos.ocultar_colores
is 'true = la tienda no muestra la sección de colores en este modelo.';

commit;


-- Actualiza la API de Supabase con los cambios.
notify pgrst, 'reload schema';
