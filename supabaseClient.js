const SUPABASE_URL =
    "https://kqmuxuhuroejbkfjpkud.supabase.co";


const SUPABASE_PUBLISHABLE_KEY =
    "sb_publishable_FIRahPl3L8hq-GKh1so-vg_ld9DAjwK";


const supabaseClient =
    window.supabase.createClient(
        SUPABASE_URL,
        SUPABASE_PUBLISHABLE_KEY
    );


// =====================================================
// PRODUCTOS
// =====================================================

async function cargarProductosSupabase() {

    const {
        data,
        error
    } = await supabaseClient
        .from("productos")
        .select(`
            *,
            producto_tamanos (*),
            producto_categorias (categoria_id)
        `);

    if (
        error
    ) {

        console.error(
            "Error cargando productos:",
            error
        );

        return [];

    }

    return data || [];

}


// Deja los bloques de mayoreo limpios y ordenados:
// [{ desde: 5, precios: { pequeno: 0, mediano: 85, grande: 0 } }]
// Un precio en 0 significa "sin precio de mayoreo en ese tamaño".

function normalizarPreciosMayoreo(
    bloques
) {

    if (
        !Array.isArray(
            bloques
        )
    ) {

        return [];

    }


    return bloques
        .map(
            bloque => ({

                desde:
                    Math.floor(
                        Number(
                            bloque?.desde
                        )
                    ) || 0,

                precios: {

                    pequeno:
                        Number(
                            bloque?.precios?.pequeno
                        ) || 0,

                    mediano:
                        Number(
                            bloque?.precios?.mediano
                        ) || 0,

                    grande:
                        Number(
                            bloque?.precios?.grande
                        ) || 0

                }

            })
        )
        .filter(
            bloque =>
                bloque.desde >= 2
        )
        .sort(
            (a, b) =>
                a.desde - b.desde
        );

}


function convertirProductosSupabase(
    productos
) {

    const resultado = {};


    if (
        !Array.isArray(
            productos
        )
    ) {

        return resultado;

    }


    productos.forEach(
        producto => {

            const tamanos =
                producto.producto_tamanos ||
                [];


            const tamanosMap = {};


            tamanos.forEach(
                tamano => {

                    tamanosMap[
                        tamano.tamano
                    ] = {

                        precio:
                            Number(
                                tamano.precio
                            ) || 0,

                        peso:
                            Number(
                                tamano.peso
                            ) || 0,

                        porcentaje:
                            Number(
                                tamano.porcentaje
                            ) || 0,

                        medidas: {

                            x:
                                Number(
                                    tamano.x
                                ) || 0,

                            y:
                                Number(
                                    tamano.y
                                ) || 0,

                            z:
                                Number(
                                    tamano.z
                                ) || 0

                        }

                    };

                }
            );


            const idLocal =
                producto.local_id ||
                producto.id;


            resultado[idLocal] = {

                id:
                    idLocal,


                supabaseId:
                    producto.id,


                nombre:
                    producto.nombre || "",


                descripcion:
                    producto.descripcion || "",


                emoji:
                    producto.emoji ||
                    "📦",


                activo:
                    producto.activo !== false,


                // =====================================
                // NUEVOS CAMPOS
                // =====================================

                categoriaIds:
                    Array.isArray(
                        producto.producto_categorias
                    )
                        ? producto.producto_categorias
                            .map(
                                pc =>
                                    pc.categoria_id
                            )
                        : [],


                personalizable:
                    producto.personalizable === true,


                // =====================================
                // MEDIDAS
                // =====================================

                medidasBase: {

                    x:
                        tamanosMap
                            .mediano
                            ?.medidas
                            ?.x || 0,

                    y:
                        tamanosMap
                            .mediano
                            ?.medidas
                            ?.y || 0,

                    z:
                        tamanosMap
                            .mediano
                            ?.medidas
                            ?.z || 0

                },


                // =====================================
                // PRECIOS
                // =====================================

                precios: {

                    pequeno:
                        tamanosMap
                            .pequeno
                            ?.precio || 0,

                    mediano:
                        tamanosMap
                            .mediano
                            ?.precio || 0,

                    grande:
                        tamanosMap
                            .grande
                            ?.precio || 0

                },


                // =====================================
                // PESOS
                // =====================================

                pesos: {

                    pequeno:
                        tamanosMap
                            .pequeno
                            ?.peso || 0,

                    mediano:
                        tamanosMap
                            .mediano
                            ?.peso || 0,

                    grande:
                        tamanosMap
                            .grande
                            ?.peso || 0

                },


                // =====================================
                // IMÁGENES
                // =====================================

                imagenes:
                    Array.isArray(
                        producto.imagenes
                    )
                        ? producto.imagenes
                        : [],


                // =====================================
                // PRECIOS DE MAYOREO
                // =====================================

                preciosMayoreo:
                    normalizarPreciosMayoreo(
                        producto.precios_mayoreo
                    ),


                // =====================================
                // PRECIO EN TEXTO LIBRE (opcional)
                // =====================================

                precioTexto:
                    producto.precio_texto ||
                    ""

            };

        }
    );


    return resultado;

}


// =====================================================
// CONFIGURACIÓN
// =====================================================

async function cargarConfiguracionSupabase() {

    const {
        data,
        error
    } = await supabaseClient
        .from("configuracion_tienda")
        .select("*")
        .eq(
            "id",
            1
        )
        .single();


    if (
        error
    ) {

        console.error(
            "Error cargando configuración:",
            error
        );

        return null;

    }


    return data;

}


function convertirConfiguracionSupabase(
    config
) {

    if (
        !config
    ) {

        return null;

    }


    return {

        limites: {

            x:
                Number(
                    config.limite_x
                ) || 18,

            y:
                Number(
                    config.limite_y
                ) || 18,

            z:
                Number(
                    config.limite_z
                ) || 18

        },


        // Si la columna todavía no existe, la tienda sigue activa.
        tiendaActiva:
            config.tienda_activa !== false

    };

}


// =====================================================
// GUARDAR CONFIGURACIÓN
// =====================================================

async function guardarConfiguracionSupabase(
    configuracion
) {

    const {
        error
    } = await supabaseClient
        .from(
            "configuracion_tienda"
        )
        .update({

            limite_x:
                Number(
                    configuracion
                        ?.limites
                        ?.x
                ) || 18,

            limite_y:
                Number(
                    configuracion
                        ?.limites
                        ?.y
                ) || 18,

            limite_z:
                Number(
                    configuracion
                        ?.limites
                        ?.z
                ) || 18,

            actualizado_en:
                new Date()
                    .toISOString()

        })
        .eq(
            "id",
            1
        )
        .select("id")
        .single();


    if (
        error
    ) {

        throw error;

    }


    return true;

}


// =====================================================
// ESTADO DE LA TIENDA (suspender / reactivar)
// =====================================================

async function actualizarEstadoTiendaSupabase(
    activa
) {

    const {
        error
    } = await supabaseClient
        .from(
            "configuracion_tienda"
        )
        .update({

            tienda_activa:
                activa === true,

            actualizado_en:
                new Date()
                    .toISOString()

        })
        .eq(
            "id",
            1
        )
        .select("id")
        .single();


    if (
        error
    ) {

        throw error;

    }


    return true;

}


// =====================================================
// COLORES
// =====================================================

async function cargarColoresSupabase() {

    const {
        data,
        error
    } = await supabaseClient
        .from("colores")
        .select("*")
        .eq(
            "activo",
            true
        )
        .order(
            "nombre"
        );


    if (
        error
    ) {

        console.error(
            "Error cargando colores:",
            error
        );

        return [];

    }


    return data || [];

}


function convertirColoresSupabase(
    colores
) {

    if (
        !Array.isArray(
            colores
        )
    ) {

        return [];

    }


    return colores.map(
        color => ({

            id:
                color.id ||
                color.nombre
                    .toLowerCase()
                    .normalize("NFD")
                    .replace(
                        /[\u0300-\u036f]/g,
                        ""
                    )
                    .replace(
                        /\s+/g,
                        "-"
                    ),


            nombre:
                color.nombre,


            codigo:
                color.codigo,


            activo:
                color.activo !== false

        })
    );

}


// =====================================================
// CATEGORÍAS
// =====================================================

async function cargarCategoriasSupabase() {

    const {
        data,
        error
    } = await supabaseClient
        .from("categorias")
        .select("*")
        .eq(
            "activo",
            true
        )
        .order(
            "orden",
            {
                ascending: true
            }
        );


    if (
        error
    ) {

        console.error(
            "Error cargando categorías:",
            error
        );

        return [];

    }


    return data || [];

}


function convertirCategoriasSupabase(
    categorias
) {

    if (
        !Array.isArray(
            categorias
        )
    ) {

        return [];

    }


    return categorias.map(
        categoria => ({

            id:
                categoria.id,


            nombre:
                categoria.nombre,


            orden:
                Number(
                    categoria.orden
                ) || 0,


            activo:
                categoria.activo !== false,


            creadoEn:
                categoria.creado_en

        })
    );

}


async function crearCategoriaSupabase(
    nombre,
    orden = 0
) {

    const {
        data,
        error
    } = await supabaseClient
        .from("categorias")
        .insert({

            nombre:
                nombre.trim(),

            orden:
                Number(
                    orden
                ) || 0,

            activo:
                true

        })
        .select()
        .single();


    if (
        error
    ) {

        throw error;

    }


    return convertirCategoriasSupabase(
        [data]
    )[0];

}


async function eliminarCategoriaSupabase(
    categoriaId
) {

    const {
        error
    } = await supabaseClient
        .from("categorias")
        .update({

            activo:
                false

        })
        .eq(
            "id",
            categoriaId
        );


    if (
        error
    ) {

        throw error;

    }


    return true;

}


// =====================================================
// ACTUALIZAR PRODUCTO
// =====================================================

async function actualizarProductoSupabase(
    productoSupabaseId,
    datos
) {

    const {
        data,
        error
    } = await supabaseClient
        .from("productos")
        .update({

            nombre:
                datos.nombre,

            descripcion:
                datos.descripcion,

            emoji:
                datos.emoji,

            activo:
                datos.activo !== false,

            personalizable:
                datos.personalizable === true,

            imagenes:
                Array.isArray(
                    datos.imagenes
                )
                    ? datos.imagenes
                    : [],

            precio_texto:
                datos.precioTexto
                    ?.trim() ||
                null,

            precios_mayoreo:
                normalizarPreciosMayoreo(
                    datos.preciosMayoreo
                )

        })
        .eq(
            "id",
            productoSupabaseId
        )
        .select()
        .single();


    if (
        error
    ) {

        throw error;

    }


    return data;

}


// =====================================================
// CATEGORÍAS DEL PRODUCTO (varias por producto)
// =====================================================

async function guardarCategoriasProductoSupabase(
    productoId,
    categoriaIds
) {

    const {
        error: errorEliminar
    } = await supabaseClient
        .from("producto_categorias")
        .delete()
        .eq(
            "producto_id",
            productoId
        );

    if (
        errorEliminar
    ) {

        throw errorEliminar;

    }


    const idsValidos =
        Array.isArray(
            categoriaIds
        )
            ? categoriaIds.filter(
                Boolean
            )
            : [];


    if (
        idsValidos.length ===
        0
    ) {

        return true;

    }


    const filas =
        idsValidos.map(
            categoriaId => ({

                producto_id:
                    productoId,

                categoria_id:
                    categoriaId

            })
        );


    const {
        error: errorInsertar
    } = await supabaseClient
        .from("producto_categorias")
        .insert(
            filas
        );

    if (
        errorInsertar
    ) {

        throw errorInsertar;

    }


    return true;

}


// =====================================================
// CREAR PRODUCTO
// =====================================================

async function crearProductoSupabase(
    datos
) {

    const {
        data,
        error
    } = await supabaseClient
        .from("productos")
        .insert({

            nombre:
                datos.nombre,

            descripcion:
                datos.descripcion,

            emoji:
                datos.emoji,

            activo:
                datos.activo !== false,

            personalizable:
                datos.personalizable === true,

            imagenes:
                Array.isArray(
                    datos.imagenes
                )
                    ? datos.imagenes
                    : [],

            precio_texto:
                datos.precioTexto
                    ?.trim() ||
                null,

            precios_mayoreo:
                normalizarPreciosMayoreo(
                    datos.preciosMayoreo
                )

        })
        .select()
        .single();


    if (
        error
    ) {

        throw error;

    }


    return data;

}