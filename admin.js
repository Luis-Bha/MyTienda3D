// =====================================================
// MiTienda3D - ADMIN.JS
// =====================================================


// =====================================================
// NOTIFICACIONES (reemplazo de alert())
// =====================================================

const ICONOS_TOAST = {
    exito: "✓",
    error: "✕",
    advertencia: "⚠"
};

const DURACION_TOAST = {
    exito: 2500,
    error: 5000,
    advertencia: 4500
};

function mostrarToast(
    mensaje,
    tipo = "exito"
) {

    const contenedor =
        document.querySelector(
            "#admin-toast-contenedor"
        );

    if (!contenedor) {

        // Respaldo por si el contenedor no existe todavía
        console.log(
            `[${tipo}]`,
            mensaje
        );

        return;

    }

    const toast =
        document.createElement(
            "div"
        );

    toast.className =
        `admin-toast ${tipo}`;

    toast.innerHTML = `

        <span class="admin-toast-icono">
            ${ICONOS_TOAST[tipo] || ICONOS_TOAST.exito}
        </span>

        <span class="admin-toast-texto"></span>

        <button
            type="button"
            class="admin-toast-cerrar"
            aria-label="Cerrar"
        >
            ×
        </button>

    `;

    toast.querySelector(
        ".admin-toast-texto"
    ).textContent =
        mensaje;

    const cerrar = () => {

        toast.classList.remove(
            "mostrar"
        );

        toast.classList.add(
            "salir"
        );

        setTimeout(
            () => toast.remove(),
            250
        );

    };

    toast.querySelector(
        ".admin-toast-cerrar"
    ).addEventListener(
        "click",
        cerrar
    );

    contenedor.appendChild(
        toast
    );

    requestAnimationFrame(
        () => {

            toast.classList.add(
                "mostrar"
            );

        }
    );

    setTimeout(
        cerrar,
        DURACION_TOAST[tipo] ||
        DURACION_TOAST.exito
    );

}


// =====================================================
// STORAGE LOCAL DE RESPALDO
// =====================================================

const STORAGE_PRODUCTOS =
    "productos3D";

const STORAGE_CONFIG =
    "configuracion3D";

const STORAGE_CATEGORIAS =
    "categorias3D";


// =====================================================
// CONFIGURACIÓN
// =====================================================

const CONFIG_DEFAULT = {

    limites: {
        x: 18,
        y: 18,
        z: 18
    },

    tiendaActiva: true

};


let configuracion =
    cargarConfiguracion();


// =====================================================
// PRODUCTOS
// =====================================================

let productos = {};

let categorias = [];

let productoEditando = null;

let bloquesMayoreo = [];

// Datos exclusivos del administrador. No se guardan en
// localStorage porque la tienda pública usa el mismo.

let costosTienda = null;

let enlacesModelos = {};

let imagenesEditor = [];

let modeloPersonalizable = false;

// =====================================================
// ELEMENTOS
// =====================================================

const listaModelos =
    document.querySelector(
        "#lista-modelos"
    );

const editor =
    document.querySelector(
        "#editor"
    );

const formularioModelo =
    document.querySelector(
        "#formulario-modelo"
    );

const listaCategorias =
    document.querySelector(
        "#lista-categorias"
    );

const modalCategoria =
    document.querySelector(
        "#modal-categoria"
    );

const nombreCategoriaInput =
    document.querySelector(
        "#nombre-categoria"
    );

const nuevaCategoria =
    document.querySelector(
        "#nueva-categoria"
    );

const guardarCategoria =
    document.querySelector(
        "#guardar-categoria"
    );

const cerrarModalCategoria =
    document.querySelector(
        "#cerrar-modal-categoria"
    );

const botonModeloPersonalizable =
    document.querySelector(
        "#modelo-personalizable"
    );


// =====================================================
// CONFIGURACIÓN
// =====================================================

function cargarConfiguracion() {

    const guardada =
        localStorage.getItem(
            STORAGE_CONFIG
        );

    if (!guardada) {

        const nueva =
            structuredClone(
                CONFIG_DEFAULT
            );

        localStorage.setItem(
            STORAGE_CONFIG,
            JSON.stringify(nueva)
        );

        return nueva;

    }

    try {

        const datos =
            JSON.parse(
                guardada
            );

        // El costo ya no se guarda junto a los datos públicos.
        delete datos.precioPorGramo;

        return {

            ...structuredClone(
                CONFIG_DEFAULT
            ),

            ...datos,

            limites: {

                ...CONFIG_DEFAULT.limites,

                ...(datos.limites || {})

            }

        };

    } catch {

        return structuredClone(
            CONFIG_DEFAULT
        );

    }

}


function guardarConfiguracionLocal() {

    localStorage.setItem(
        STORAGE_CONFIG,
        JSON.stringify(
            configuracion
        )
    );

}


async function cargarConfiguracionDesdeSupabase() {

    try {

        const datos =
            await cargarConfiguracionSupabase();

        if (!datos) {

            return;

        }

        configuracion = {

            ...configuracion,

            ...convertirConfiguracionSupabase(
                datos
            )

        };

        guardarConfiguracionLocal();

        cargarValoresConfiguracion();

        mostrarEstadoTienda();

    } catch (error) {

        console.error(
            "Error cargando configuración:",
            error
        );

    }

}


async function guardarConfiguracion() {

    const textoCosto =
        document.querySelector(
            "#costo-impresion"
        ).value.trim();

    const costoImpresion =
        Number(
            textoCosto
        );

    const multiplicadorVenta =
        Number(
            document.querySelector(
                "#multiplicador-venta"
            ).value
        );

    if (
        textoCosto === "" ||
        !(costoImpresion >= 0) ||
        !(multiplicadorVenta > 0)
    ) {

        mostrarToast(
            "Escribe el costo de impresión y un multiplicador mayor a 0.",
            "advertencia"
        );

        return;

    }


    configuracion.limites = {

        x:
            Number(
                document.querySelector(
                    "#limite-x"
                )?.value
            ) || 18,

        y:
            Number(
                document.querySelector(
                    "#limite-y"
                )?.value
            ) || 18,

        z:
            Number(
                document.querySelector(
                    "#limite-z"
                )?.value
            ) || 18

    };

    try {

        await guardarCostosTienda({
            costoImpresion,
            multiplicadorVenta
        });

        await guardarConfiguracionSupabase(
            configuracion
        );

        guardarConfiguracionLocal();

        actualizarCalculoVenta();

        actualizarAdvertencia();

        mostrarToast(
            "Configuración guardada correctamente.",
            "exito"
        );

    } catch (error) {

        console.error(
            "Error guardando configuración:",
            error
        );

        mostrarToast(
            mensajeErrorGuardado(
                error,
                "No se pudo guardar la configuración."
            ),
            "error"
        );

    }

}


function cargarValoresConfiguracion() {

    const limiteX =
        document.querySelector(
            "#limite-x"
        );

    const limiteY =
        document.querySelector(
            "#limite-y"
        );

    const limiteZ =
        document.querySelector(
            "#limite-z"
        );

    const costoImpresion =
        document.querySelector(
            "#costo-impresion"
        );

    const multiplicadorVenta =
        document.querySelector(
            "#multiplicador-venta"
        );

    if (limiteX) {

        limiteX.value =
            configuracion.limites.x;

    }

    if (limiteY) {

        limiteY.value =
            configuracion.limites.y;

    }

    if (limiteZ) {

        limiteZ.value =
            configuracion.limites.z;

    }

    // Si no se pudieron leer los costos, los campos quedan
    // vacíos para no guardar encima un valor equivocado.

    if (costoImpresion && costosTienda) {

        costoImpresion.value =
            costosTienda.costoImpresion;

    }

    if (multiplicadorVenta && costosTienda) {

        multiplicadorVenta.value =
            costosTienda.multiplicadorVenta;

    }

}


// =====================================================
// COSTOS (SOLO ADMINISTRADOR)
// =====================================================

function mensajeErrorGuardado(
    error,
    mensaje
) {

    // Columna o tabla inexistente: falta ejecutar el SQL.

    const faltaMigracion =
        [
            "PGRST202",
            "PGRST204",
            "PGRST205",
            "42P01",
            "42703"
        ].includes(
            error?.code
        );

    return faltaMigracion
        ? "Falta ejecutar la última migración SQL en Supabase."
        : mensaje;

}


async function cargarCostosTienda() {

    const {
        data,
        error
    } =
        await supabaseClient
            .from(
                "configuracion_privada"
            )
            .select(
                "costo_impresion, multiplicador_venta"
            )
            .eq(
                "id",
                1
            )
            .maybeSingle();

    if (
        error ||
        !data
    ) {

        console.error(
            "Error cargando costos:",
            error
        );

        mostrarToast(
            mensajeErrorGuardado(
                error,
                "No se pudo cargar el costo de impresión."
            ),
            "error"
        );

        return;

    }

    costosTienda = {

        costoImpresion:
            Number(
                data.costo_impresion
            ) || 0,

        multiplicadorVenta:
            Number(
                data.multiplicador_venta
            ) || 0

    };

    cargarValoresConfiguracion();

}


async function guardarCostosTienda(
    costos
) {

    const {
        error
    } =
        await supabaseClient
            .from(
                "configuracion_privada"
            )
            .upsert({

                id:
                    1,

                costo_impresion:
                    costos.costoImpresion,

                multiplicador_venta:
                    costos.multiplicadorVenta,

                actualizado_en:
                    new Date()
                        .toISOString()

            });

    if (error) {
        throw error;
    }

    costosTienda =
        costos;

}


// =====================================================
// ESTADO DE LA TIENDA
// =====================================================

const botonSuspenderTienda =
    document.querySelector(
        "#suspender-tienda"
    );

const botonReactivarTienda =
    document.querySelector(
        "#reactivar-tienda"
    );


function mostrarEstadoTienda() {

    const activa =
        configuracion.tiendaActiva !== false;

    document.querySelector(
        "#estado-tienda-titulo"
    ).textContent =
        activa
            ? "Tienda activa"
            : "Tienda suspendida";

    document.querySelector(
        "#estado-tienda-descripcion"
    ).textContent =
        activa
            ? "Tus clientes pueden ver el catálogo y hacer pedidos."
            : "Tus clientes ven una pantalla de fuera de servicio. Tus modelos, precios y configuración siguen guardados.";

    botonSuspenderTienda.classList.toggle(
        "oculto",
        !activa
    );

    botonReactivarTienda.classList.toggle(
        "oculto",
        activa
    );

    document.querySelector(
        "#aviso-tienda-suspendida"
    ).classList.toggle(
        "oculto",
        activa
    );

}


async function cambiarEstadoTienda(
    activa
) {

    if (
        !activa &&
        !confirm(
            "¿Suspender la tienda? Tus clientes dejarán de ver el catálogo hasta que la reactives. No se borra nada."
        )
    ) {
        return;
    }

    botonSuspenderTienda.disabled =
        true;

    botonReactivarTienda.disabled =
        true;

    try {

        await actualizarEstadoTiendaSupabase(
            activa
        );

        configuracion.tiendaActiva =
            activa;

        guardarConfiguracionLocal();

        mostrarEstadoTienda();

        mostrarToast(
            activa
                ? "La tienda está activa de nuevo."
                : "La tienda quedó suspendida.",
            "exito"
        );

    } catch (error) {

        console.error(
            "Error cambiando el estado de la tienda:",
            error
        );

        mostrarToast(
            mensajeErrorGuardado(
                error,
                "No se pudo cambiar el estado de la tienda."
            ),
            "error"
        );

    } finally {

        botonSuspenderTienda.disabled =
            false;

        botonReactivarTienda.disabled =
            false;

    }

}


botonSuspenderTienda.addEventListener(
    "click",
    () => cambiarEstadoTienda(false)
);

botonReactivarTienda.addEventListener(
    "click",
    () => cambiarEstadoTienda(true)
);


// =====================================================
// ENLACE DEL MODELO (SOLO ADMINISTRADOR)
// =====================================================

// Devuelve el enlace listo para guardar, "" si está vacío
// o null si no es un enlace web válido.

function normalizarEnlace(
    texto
) {

    const valor =
        texto.trim();

    if (!valor) {
        return "";
    }

    try {

        const url =
            new URL(
                /^[a-z][a-z0-9+.-]*:/i.test(valor)
                    ? valor
                    : `https://${valor}`
            );

        return (
            ["http:", "https:"].includes(
                url.protocol
            ) &&
            url.hostname.includes(".")
        )
            ? url.href
            : null;

    } catch {

        return null;

    }

}


async function cargarEnlacesModelos() {

    const {
        data,
        error
    } =
        await supabaseClient
            .from(
                "producto_privado"
            )
            .select(
                "producto_id, enlace_modelo"
            );

    if (error) {

        console.error(
            "Error cargando enlaces:",
            error
        );

        return;

    }

    enlacesModelos =
        Object.fromEntries(
            data.map(
                fila => [
                    fila.producto_id,
                    fila.enlace_modelo
                ]
            )
        );

}


async function guardarEnlaceModelo(
    productoSupabaseId,
    enlace
) {

    if (
        enlace ===
        (enlacesModelos[productoSupabaseId] || "")
    ) {
        return;
    }

    const {
        error
    } =
        await supabaseClient
            .from(
                "producto_privado"
            )
            .upsert({

                producto_id:
                    productoSupabaseId,

                enlace_modelo:
                    enlace,

                actualizado_en:
                    new Date()
                        .toISOString()

            });

    if (error) {
        throw error;
    }

    enlacesModelos[productoSupabaseId] =
        enlace;

}


// =====================================================
// CATEGORÍAS
// =====================================================

async function cargarCategoriasAdmin() {

    try {

        const datos =
            await cargarCategoriasSupabase();

        categorias =
            convertirCategoriasSupabase(
                datos
            );

        localStorage.setItem(
            STORAGE_CATEGORIAS,
            JSON.stringify(
                categorias
            )
        );

        renderizarCategorias();

        actualizarSelectorCategorias();

    } catch (error) {

        console.error(
            "Error cargando categorías:",
            error
        );

        categorias =
            cargarCategoriasLocal();

        renderizarCategorias();

        actualizarSelectorCategorias();

    }

}


function cargarCategoriasLocal() {

    const guardadas =
        localStorage.getItem(
            STORAGE_CATEGORIAS
        );

    if (!guardadas) {

        return [];

    }

    try {

        const datos =
            JSON.parse(
                guardadas
            );

        return Array.isArray(
            datos
        )
            ? datos
            : [];

    } catch {

        return [];

    }

}


function renderizarCategorias() {

    if (!listaCategorias) {

        return;

    }

    listaCategorias.innerHTML =
        "";

    if (!categorias.length) {

        listaCategorias.innerHTML = `

            <div class="panel-vacio">

                <div class="panel-vacio-icono">
                    🗂️
                </div>

                <h3>
                    Todavía no hay categorías
                </h3>

                <p>
                    Crea tu primera categoría para organizar tus productos.
                </p>

            </div>

        `;

        return;

    }

    categorias.forEach(
        categoria => {

            const cantidad =
                Object.values(
                    productos
                )
                .filter(
                    producto =>
                        producto.categoriaIds?.includes(
                            categoria.id
                        )
                )
                .length;

            const tarjeta =
                document.createElement(
                    "article"
                );

            tarjeta.className =
                "categoria-card";

            tarjeta.innerHTML = `

                <div class="categoria-card-info">

                    <div class="categoria-icono">
                        🗂️
                    </div>

                    <div>

                        <span class="categoria-etiqueta">
                            CATEGORÍA
                        </span>

                        <h3>
                            ${categoria.nombre}
                        </h3>

                        <p>
                            ${cantidad}
                            ${
                                cantidad === 1
                                    ? "producto"
                                    : "productos"
                            }
                        </p>

                    </div>

                </div>

                <div class="categoria-card-acciones">

                    <button
                        type="button"
                        class="boton-secundario categoria-productos"
                    >
                        Administrar productos
                    </button>

                    <button
                        type="button"
                        class="boton-secundario categoria-eliminar"
                    >
                        Eliminar
                    </button>

                </div>

            `;

            tarjeta
                .querySelector(
                    ".categoria-productos"
                )
                .addEventListener(
                    "click",
                    () => {

                        abrirEditorCategoria(
                            categoria.id
                        );

                    }
                );

            tarjeta
                .querySelector(
                    ".categoria-eliminar"
                )
                .addEventListener(
                    "click",
                    () => {

                        eliminarCategoria(
                            categoria.id
                        );

                    }
                );

            listaCategorias.appendChild(
                tarjeta
            );

        }
    );

}


function abrirModalCategoria() {

    if (!modalCategoria) {

        return;

    }

    nombreCategoriaInput.value =
        "";

    modalCategoria.classList.remove(
        "oculto"
    );

    nombreCategoriaInput.focus();

}


function cerrarModalCategoriaFuncion() {

    if (modalCategoria) {

        modalCategoria.classList.add(
            "oculto"
        );

    }

}


async function crearCategoria() {

    const nombre =
        nombreCategoriaInput.value.trim();

    if (!nombre) {

        mostrarToast(
            "Escribe el nombre de la categoría.",
            "advertencia"
        );

        return;

    }

    const existe =
        categorias.some(
            categoria =>
                categoria.nombre
                    .toLowerCase() ===
                nombre.toLowerCase()
        );

    if (existe) {

        mostrarToast(
            "Ya existe una categoría con ese nombre.",
            "advertencia"
        );

        return;

    }

    try {

        const categoria =
            await crearCategoriaSupabase(
                nombre,
                categorias.length
            );

        categorias.push(
            categoria
        );

        localStorage.setItem(
            STORAGE_CATEGORIAS,
            JSON.stringify(
                categorias
            )
        );

        renderizarCategorias();

        actualizarSelectorCategorias();

        cerrarModalCategoriaFuncion();

    } catch (error) {

        console.error(
            "Error creando categoría:",
            error
        );

        mostrarToast(
            "No se pudo crear la categoría.",
            "error"
        );

    }

}


async function eliminarCategoria(
    categoriaId
) {

    const categoria =
        categorias.find(
            item =>
                item.id ===
                categoriaId
        );

    if (!categoria) {

        return;

    }

    const tieneProductos =
        Object.values(
            productos
        )
        .some(
            producto =>
                producto.categoriaIds?.includes(
                    categoriaId
                )
        );

    const confirmar =
        confirm(
            tieneProductos

                ? `La categoría "${categoria.nombre}" tiene productos asignados. Al eliminarla quedarán sin categoría. ¿Continuar?`

                : `¿Seguro que quieres eliminar "${categoria.nombre}"?`
        );

    if (!confirmar) {

        return;

    }

    try {

        await eliminarCategoriaSupabase(
            categoriaId
        );

        categorias =
            categorias.filter(
                item =>
                    item.id !==
                    categoriaId
            );

        Object.values(
            productos
        )
        .forEach(
            producto => {

                if (
                    producto.categoriaIds?.includes(
                        categoriaId
                    )
                ) {

                    producto.categoriaIds =
                        producto.categoriaIds.filter(
                            id =>
                                id !==
                                categoriaId
                        );

                }

            }
        );

        guardarProductosLocal();

        localStorage.setItem(
            STORAGE_CATEGORIAS,
            JSON.stringify(
                categorias
            )
        );

        renderizarCategorias();

        actualizarSelectorCategorias();

        mostrarModelos();

    } catch (error) {

        console.error(
            "Error eliminando categoría:",
            error
        );

        mostrarToast(
            "No se pudo eliminar la categoría.",
            "error"
        );

    }

}


function abrirEditorCategoria(
    categoriaId
) {

    const categoria =
        categorias.find(
            item =>
                item.id ===
                categoriaId
        );

    if (!categoria) {

        return;

    }

    const modal =
        document.createElement(
            "div"
        );

    modal.className =
        "modal";

    modal.innerHTML = `

        <div class="modal-contenido categoria-productos-modal">

            <button
                type="button"
                class="modal-cerrar cerrar-modal-categoria-productos"
            >
                ×
            </button>

            <p class="etiqueta">
                CATEGORÍA
            </p>

            <h2>
                ${categoria.nombre}
            </h2>

            <p class="ayuda">
                Selecciona los productos de esta categoría.
            </p>

            <div class="categoria-productos-lista">

                ${
                    Object.values(
                        productos
                    )
                    .filter(
                        producto =>
                            producto.activo !== false
                    )
                    .map(
                        producto => `

                            <label class="categoria-producto-opcion">

                                <input
                                    type="checkbox"
                                    value="${producto.id}"
                                    ${
                                        producto.categoriaIds?.includes(
                                            categoria.id
                                        )
                                            ? "checked"
                                            : ""
                                    }
                                >

                                <span class="categoria-producto-imagen">

                                    ${
                                        producto.imagenes?.length

                                            ? `

                                                <img
                                                    src="${producto.imagenes[0]}"
                                                    alt="${producto.nombre}"
                                                >

                                            `

                                            : `
                                                <span>
                                                    ${producto.emoji || "📦"}
                                                </span>
                                            `
                                    }

                                </span>

                                <span class="categoria-producto-nombre">
                                    ${producto.nombre}
                                </span>

                            </label>

                        `
                    )
                    .join("")
                }

            </div>

            <button
                type="button"
                class="boton-principal guardar-productos-categoria"
            >
                Guardar productos
            </button>

        </div>

    `;

    document.body.appendChild(
        modal
    );

    modal
        .querySelector(
            ".cerrar-modal-categoria-productos"
        )
        .addEventListener(
            "click",
            () => {

                modal.remove();

            }
        );

    modal
        .querySelector(
            ".guardar-productos-categoria"
        )
        .addEventListener(
            "click",
            async () => {

                const seleccionados =
                    Array.from(
                        modal.querySelectorAll(
                            'input[type="checkbox"]:checked'
                        )
                    )
                    .map(
                        checkbox =>
                            checkbox.value
                    );

                try {

                    for (
                        const producto of Object.values(
                            productos
                        )
                    ) {

                        const debePertenecer =
                            seleccionados.includes(
                                producto.id
                            );

                        const yaPertenecia =
                            producto.categoriaIds?.includes(
                                categoria.id
                            ) ??
                            false;

                        if (
                            debePertenecer ===
                            yaPertenecia
                        ) {

                            // No cambió nada para este
                            // producto respecto a esta
                            // categoría, no hace falta
                            // tocar la base de datos.

                            continue;

                        }

                        const categoriaIdsActuales =
                            Array.isArray(
                                producto.categoriaIds
                            )
                                ? producto.categoriaIds
                                : [];

                        producto.categoriaIds =
                            debePertenecer
                                ? [
                                    ...categoriaIdsActuales,
                                    categoria.id
                                ]
                                : categoriaIdsActuales.filter(
                                    id =>
                                        id !==
                                        categoria.id
                                );

                        if (
                            producto.supabaseId
                        ) {

                            await guardarCategoriasProductoSupabase(
                                producto.supabaseId,
                                producto.categoriaIds
                            );

                        }

                    }

                    guardarProductosLocal();

                    renderizarCategorias();

                    mostrarModelos();

                    modal.remove();

                } catch (error) {

                    console.error(
                        "Error asignando productos:",
                        error
                    );

                    mostrarToast(
            "No se pudieron guardar los productos de la categoría.",
            "error"
        );

                }

            }
        );

}


// =====================================================
// SELECTOR DE CATEGORÍAS EN PRODUCTOS
// =====================================================

function actualizarSelectorCategorias() {

    const contenedor =
        document.querySelector(
            "#categorias-producto"
        );

    if (!contenedor) {

        return;

    }

    const seleccionActual =
        Array.from(
            contenedor.querySelectorAll(
                'input[type="checkbox"]:checked'
            )
        )
        .map(
            input =>
                input.value
        );

    if (
        categorias.length ===
        0
    ) {

        contenedor.innerHTML = `

            <p class="ayuda">
                No hay categorías creadas todavía.
            </p>

        `;

        return;

    }

    contenedor.innerHTML =
        categorias
        .map(
            categoria => `

                <label class="categoria-producto-check">

                    <input
                        type="checkbox"
                        value="${categoria.id}"
                    >

                    <span>
                        ${categoria.nombre}
                    </span>

                </label>

            `
        )
        .join("");

    contenedor
    .querySelectorAll(
        'input[type="checkbox"]'
    )
    .forEach(
        input => {

            if (
                seleccionActual.includes(
                    input.value
                )
            ) {

                input.checked =
                    true;

            }

            const etiqueta =
                input.closest(
                    ".categoria-producto-check"
                );

            const sincronizar =
                () => {

                    etiqueta.classList.toggle(
                        "marcada",
                        input.checked
                    );

                };

            sincronizar();

            input.addEventListener(
                "change",
                sincronizar
            );

        }
    );

}


function obtenerCategoriasSeleccionadasProducto() {

    const contenedor =
        document.querySelector(
            "#categorias-producto"
        );

    if (!contenedor) {

        return [];

    }

    return Array.from(
        contenedor.querySelectorAll(
            'input[type="checkbox"]:checked'
        )
    )
    .map(
        input =>
            input.value
    );

}


function marcarCategoriasProducto(
    categoriaIds
) {

    const contenedor =
        document.querySelector(
            "#categorias-producto"
        );

    if (!contenedor) {

        return;

    }

    const ids =
        Array.isArray(
            categoriaIds
        )
            ? categoriaIds
            : [];

    contenedor
    .querySelectorAll(
        'input[type="checkbox"]'
    )
    .forEach(
        input => {

            input.checked =
                ids.includes(
                    input.value
                );

            input
                .closest(
                    ".categoria-producto-check"
                )
                ?.classList.toggle(
                    "marcada",
                    input.checked
                );

        }
    );

}


// =====================================================
// PRODUCTOS
// =====================================================

async function cargarProductosAdmin() {

    try {

        const datos =
            await cargarProductosSupabase();

        productos =
            convertirProductosSupabase(
                datos
            );

        guardarProductosLocal();

        mostrarModelos();

        renderizarCategorias();

    } catch (error) {

        console.error(
            "Error cargando productos:",
            error
        );

        productos =
            cargarProductosLocal();

        mostrarModelos();

        renderizarCategorias();

    }

}


function cargarProductosLocal() {

    const guardados =
        localStorage.getItem(
            STORAGE_PRODUCTOS
        );

    if (!guardados) {

        return {};

    }

    try {

        const datos =
            JSON.parse(
                guardados
            );

        return datos || {};

    } catch {

        return {};

    }

}


function guardarProductosLocal() {

    localStorage.setItem(
        STORAGE_PRODUCTOS,
        JSON.stringify(
            productos
        )
    );

}


function mostrarModelos() {

    if (!listaModelos) {

        return;

    }

    listaModelos.innerHTML =
        "";

    const lista =
        Object.values(
            productos
        )
        .filter(
            producto =>
                producto.activo !== false
        );

    if (!lista.length) {

        listaModelos.innerHTML = `

            <div class="sin-modelos">

                No hay modelos todavía.

            </div>

        `;

        return;

    }

    lista.forEach(
        producto => {

            const tarjeta =
                document.createElement(
                    "article"
                );

            tarjeta.className =
                "modelo-admin";

            let imagen;

            if (
                Array.isArray(
                    producto.imagenes
                ) &&
                producto.imagenes.length
            ) {

                imagen = `

                    <img
                        src="${producto.imagenes[0]}"
                        alt="${producto.nombre}"
                    >

                `;

            } else {

                imagen = `

                    <div class="modelo-admin-emoji">

                        ${
                            producto.emoji ||
                            "📦"
                        }

                    </div>

                `;

            }

            const precio =
                Number(
                    producto.precios?.mediano
                ) || 0;

            const nombresCategorias =
                categorias
                .filter(
                    categoria =>
                        producto.categoriaIds?.includes(
                            categoria.id
                        )
                )
                .map(
                    categoria =>
                        categoria.nombre
                )
                .join(
                    ", "
                );

            tarjeta.innerHTML = `

                <div class="modelo-admin-imagen">

                    ${imagen}

                </div>

                <div class="modelo-admin-info">

                    <h3>
                        ${producto.nombre}
                    </h3>

                    ${
                        nombresCategorias

                            ? `
                                <p>
                                    ${nombresCategorias}
                                </p>
                            `

                            : ""
                    }

                    ${
                        producto.personalizable

                            ? `
                                <span
                                    class="producto-personalizable-admin"
                                >
                                    ✦ Personalizable
                                </span>
                            `

                            : ""
                    }

                    <strong>
                        $${precio.toFixed(2)}
                        MXN
                    </strong>

                    <div class="modelo-admin-acciones">

                        <button
                            type="button"
                            class="boton-secundario editar"
                        >
                            Editar
                        </button>

                        <button
                            type="button"
                            class="boton-secundario boton-eliminar eliminar"
                        >
                            Desactivar
                        </button>

                    </div>

                </div>

            `;

            tarjeta
                .querySelector(
                    ".editar"
                )
                .addEventListener(
                    "click",
                    () => {

                        editarModelo(
                            producto.id
                        );

                    }
                );

            tarjeta
                .querySelector(
                    ".eliminar"
                )
                .addEventListener(
                    "click",
                    () => {

                        eliminarModelo(
                            producto.id
                        );

                    }
                );

            const enlace =
                enlacesModelos[
                    producto.supabaseId
                ];

            if (enlace) {

                const boton =
                    document.createElement(
                        "a"
                    );

                boton.className =
                    "boton-secundario boton-enlace";

                boton.href =
                    enlace;

                boton.target =
                    "_blank";

                boton.rel =
                    "noopener noreferrer";

                boton.textContent =
                    "Enlace ↗";

                tarjeta
                    .querySelector(
                        ".modelo-admin-acciones"
                    )
                    .appendChild(
                        boton
                    );

            }

            listaModelos.appendChild(
                tarjeta
            );

        }
    );

}


// =====================================================
// NUEVO MODELO
// =====================================================

const nuevoModelo =
    document.querySelector(
        "#nuevo-modelo"
    );

if (nuevoModelo) {

    nuevoModelo.addEventListener(
        "click",
        () => {

            productoEditando =
                null;

            limpiarFormulario();

            document.querySelector(
                "#titulo-editor"
            ).textContent =
                "Nuevo modelo";

            editor.classList.remove(
                "oculto"
            );

            actualizarBotonPersonalizable();

            editor.scrollIntoView({

                behavior:
                    "smooth"

            });

        }
    );

}


// =====================================================
// EDITAR MODELO
// =====================================================

function editarModelo(
    id
) {

    const producto =
        productos[id];

    if (!producto) {

        return;

    }

    productoEditando =
        id;

    modeloPersonalizable =
        producto.personalizable ===
        true;

    document.querySelector(
        "#titulo-editor"
    ).textContent =
        "Editar modelo";

    document.querySelector(
        "#nombre"
    ).value =
        producto.nombre || "";

    document.querySelector(
        "#emoji"
    ).value =
        producto.emoji || "📦";

    document.querySelector(
        "#descripcion"
    ).value =
        producto.descripcion || "";

    actualizarSelectorCategorias();

    marcarCategoriasProducto(
        producto.categoriaIds
    );

    document.querySelector(
        "#precio-texto"
    ).value =
        producto.precioTexto || "";

    document.querySelector(
        "#medida-x"
    ).value =
        producto.medidasBase?.x || 0;

    document.querySelector(
        "#medida-y"
    ).value =
        producto.medidasBase?.y || 0;

    document.querySelector(
        "#medida-z"
    ).value =
        producto.medidasBase?.z || 0;

    document.querySelector(
        "#peso-50"
    ).value =
        producto.pesos?.pequeno || 0;

    document.querySelector(
        "#peso-100"
    ).value =
        producto.pesos?.mediano || 0;

    document.querySelector(
        "#peso-150"
    ).value =
        producto.pesos?.grande || 0;

    document.querySelector(
        "#precio-50"
    ).value =
        producto.precios?.pequeno || 0;

    document.querySelector(
        "#precio-100"
    ).value =
        producto.precios?.mediano || 0;

    document.querySelector(
        "#precio-150"
    ).value =
        producto.precios?.grande || 0;

    imagenesEditor =
        Array.isArray(
            producto.imagenes
        )
            ? [
                ...producto.imagenes
            ]
            : [];

    bloquesMayoreo =
        normalizarPreciosMayoreo(
            producto.preciosMayoreo
        );

    document.querySelector(
        "#enlace-modelo"
    ).value =
        enlacesModelos[
            producto.supabaseId
        ] || "";

    document.querySelector(
        "#ocultar-colores"
    ).checked =
        producto.ocultarColores === true;

    actualizarBotonPersonalizable();

    actualizarMedidas();

    mostrarImagenesEditor();

    actualizarCalculoVenta();

    mostrarMayoreoEditor();

    editor.classList.remove(
        "oculto"
    );

    editor.scrollIntoView({

        behavior:
            "smooth"

    });

}


// =====================================================
// PERSONALIZABLE
// =====================================================

function actualizarBotonPersonalizable() {

    if (!botonModeloPersonalizable) {

        return;

    }

    botonModeloPersonalizable.classList.toggle(
        "activo",
        modeloPersonalizable
    );

    botonModeloPersonalizable.setAttribute(
        "aria-pressed",
        String(
            modeloPersonalizable
        )
    );

}


if (botonModeloPersonalizable) {

    botonModeloPersonalizable.addEventListener(
        "click",
        () => {

            modeloPersonalizable =
                !modeloPersonalizable;

            actualizarBotonPersonalizable();

        }
    );

}


// =====================================================
// LIMPIAR FORMULARIO
// =====================================================

function limpiarFormulario() {

    formularioModelo.reset();

    productoEditando =
        null;

    modeloPersonalizable =
        false;

    document.querySelector(
        "#emoji"
    ).value =
        "📦";

    document.querySelector(
        "#medida-x"
    ).value =
        10;

    document.querySelector(
        "#medida-y"
    ).value =
        10;

    document.querySelector(
        "#medida-z"
    ).value =
        10;

    actualizarSelectorCategorias();

    marcarCategoriasProducto(
        []
    );

    imagenesEditor =
        [];

    bloquesMayoreo =
        [];

    actualizarBotonPersonalizable();

    mostrarImagenesEditor();


    actualizarMedidas();

    actualizarCalculoVenta();

    mostrarMayoreoEditor();

}


// =====================================================
// CERRAR EDITOR
// =====================================================

function cerrarEditor() {

    editor.classList.add(
        "oculto"
    );

    productoEditando =
        null;

}


const cerrarEditorBoton =
    document.querySelector(
        "#cerrar-editor"
    );

if (cerrarEditorBoton) {

    cerrarEditorBoton.addEventListener(
        "click",
        cerrarEditor
    );

}


const cancelarEditor =
    document.querySelector(
        "#cancelar"
    );

if (cancelarEditor) {

    cancelarEditor.addEventListener(
        "click",
        cerrarEditor
    );

}


// =====================================================
// MEDIDAS
// =====================================================

function calcularMedidas(
    x,
    y,
    z,
    factor
) {

    if (
        !x ||
        !y ||
        !z
    ) {

        return "";

    }

    return `${(
        Number(x) *
        factor
    ).toFixed(1)} × ${(
        Number(y) *
        factor
    ).toFixed(1)} × ${(
        Number(z) *
        factor
    ).toFixed(1)} cm`;

}


function obtenerNumeros(
    texto
) {

    const numeros =
        String(
            texto || ""
        )
        .match(
            /[\d.]+/g
        );

    if (
        !numeros ||
        numeros.length < 3
    ) {

        return null;

    }

    return {

        x:
            Number(
                numeros[0]
            ),

        y:
            Number(
                numeros[1]
            ),

        z:
            Number(
                numeros[2]
            )

    };

}


function actualizarMedidas() {

    const x =
        Number(
            document.querySelector(
                "#medida-x"
            )?.value
        );

    const y =
        Number(
            document.querySelector(
                "#medida-y"
            )?.value
        );

    const z =
        Number(
            document.querySelector(
                "#medida-z"
            )?.value
        );

    const med50 =
        document.querySelector(
            "#medidas-50"
        );

    const med100 =
        document.querySelector(
            "#medidas-100"
        );

    const med150 =
        document.querySelector(
            "#medidas-150"
        );

    if (med50) {

        med50.textContent =
            calcularMedidas(
                x,
                y,
                z,
                .5
            ) || "-";

    }

    if (med100) {

        med100.textContent =
            calcularMedidas(
                x,
                y,
                z,
                1
            ) || "-";

    }

    if (med150) {

        med150.textContent =
            calcularMedidas(
                x,
                y,
                z,
                1.5
            ) || "-";

    }

    actualizarAdvertencia();

}


function actualizarAdvertencia() {

    const contenedor =
        document.querySelector(
            "#advertencia-tamano"
        );

    if (!contenedor) {

        return;

    }

    const tamanos = [

        {
            nombre:
                "Pequeño",
            factor:
                .5
        },

        {
            nombre:
                "Mediano",
            factor:
                1
        },

        {
            nombre:
                "Grande",
            factor:
                1.5
        }

    ];

    const x =
        Number(
            document.querySelector(
                "#medida-x"
            )?.value
        );

    const y =
        Number(
            document.querySelector(
                "#medida-y"
            )?.value
        );

    const z =
        Number(
            document.querySelector(
                "#medida-z"
            )?.value
        );

    const errores = [];

    tamanos.forEach(
        tamano => {

            const tx =
                x *
                tamano.factor;

            const ty =
                y *
                tamano.factor;

            const tz =
                z *
                tamano.factor;

            const problemas = [];

            if (
                tx >
                configuracion.limites.x
            ) {

                problemas.push(
                    `X: ${tx.toFixed(1)} cm`
                );

            }

            if (
                ty >
                configuracion.limites.y
            ) {

                problemas.push(
                    `Y: ${ty.toFixed(1)} cm`
                );

            }

            if (
                tz >
                configuracion.limites.z
            ) {

                problemas.push(
                    `Z: ${tz.toFixed(1)} cm`
                );

            }

            if (problemas.length) {

                errores.push(
                    `<strong>${tamano.nombre}</strong>: ${problemas.join(", ")}`
                );

            }

        }
    );

    if (errores.length) {

        contenedor.innerHTML = `

            <div class="advertencia">

                ⚠️ <strong>
                    Advertencia de impresión
                </strong>

                <br><br>

                ${errores.join("<br>")}

            </div>

        `;

    } else {

        contenedor.innerHTML = `

            <div class="correcto">

                ✓ Todos los tamaños están dentro del límite de
                ${configuracion.limites.x}
                ×
                ${configuracion.limites.y}
                ×
                ${configuracion.limites.z}
                cm.

            </div>

        `;

    }

}


document
    .querySelectorAll(
        "#medida-x, #medida-y, #medida-z"
    )
    .forEach(
        input => {

            input.addEventListener(
                "input",
                actualizarMedidas
            );

        }
    );


// =====================================================
// PRECIO DE VENTA ESTIMADO (SOLO ADMINISTRADOR)
// Es informativo: nunca se guarda ni se muestra en la tienda.
// =====================================================

const TAMANOS_ADMIN = [
    {
        id: "pequeno",
        nombre: "Pequeño",
        porcentaje: "50"
    },
    {
        id: "mediano",
        nombre: "Mediano",
        porcentaje: "100"
    },
    {
        id: "grande",
        nombre: "Grande",
        porcentaje: "150"
    }
];


function formatoDinero(
    valor
) {

    return `$${Number(valor).toLocaleString(
        "es-MX",
        {
            minimumFractionDigits: 2,
            maximumFractionDigits: 2
        }
    )}`;

}


function leerNumero(
    selector
) {

    return (
        Number(
            document.querySelector(
                selector
            )?.value
        ) || 0
    );

}


function actualizarCalculoVenta() {

    const referencia =
        document.querySelector(
            "#calculo-venta-referencia"
        );

    const contenedor =
        document.querySelector(
            "#calculo-venta-tamanos"
        );

    contenedor.innerHTML =
        "";

    if (!costosTienda) {

        referencia.textContent =
            "No se pudo cargar el costo de impresión.";

        return;

    }

    const {
        costoImpresion,
        multiplicadorVenta
    } = costosTienda;

    referencia.textContent =
        `Costo de impresión: $${costoImpresion} por gramo. Multiplicador: ×${multiplicadorVenta}. Se cambian en Valores de tienda.`;

    TAMANOS_ADMIN.forEach(
        tamano => {

            const peso =
                leerNumero(
                    `#peso-${tamano.porcentaje}`
                );

            const costo =
                peso *
                costoImpresion;

            const estimado =
                costo *
                multiplicadorVenta;

            const tarjeta =
                document.createElement(
                    "div"
                );

            tarjeta.innerHTML =
                peso > 0
                    ? `
                        <span>${tamano.nombre}</span>
                        <strong>${formatoDinero(estimado)}</strong>
                        <small>
                            Costo ${formatoDinero(costo)} × ${multiplicadorVenta}
                        </small>
                    `
                    : `
                        <span>${tamano.nombre}</span>
                        <strong>-</strong>
                        <small>
                            Escribe el peso
                        </small>
                    `;

            contenedor.appendChild(
                tarjeta
            );

            const precio =
                document.querySelector(
                    `#precio-${tamano.porcentaje}`
                );

            if (precio) {

                precio.placeholder =
                    estimado.toFixed(2);

            }

        }
    );

}


document
    .querySelectorAll(
        "#peso-50, #peso-100, #peso-150"
    )
    .forEach(
        input => {

            input.addEventListener(
                "input",
                actualizarCalculoVenta
            );

        }
    );


// =====================================================
// PRECIOS DE MAYOREO
// El precio normal cubre desde 1 pieza hasta el primer
// bloque. Cada bloque termina donde empieza el siguiente.
// =====================================================

// "Mediano" siempre está a la venta. Los otros tamaños solo
// si tienen precio, igual que en la tienda pública.

function obtenerTamanosConPrecio() {

    return TAMANOS_ADMIN.filter(
        tamano =>
            tamano.id === "mediano" ||
            leerNumero(
                `#precio-${tamano.porcentaje}`
            ) > 0
    );

}


function textoRango(
    desde,
    hasta
) {

    if (!hasta) {
        return `${desde} o más piezas`;
    }

    if (hasta === desde) {

        return desde === 1
            ? "1 pieza"
            : `${desde} piezas`;

    }

    return `${desde}-${hasta} piezas`;

}


// Actualiza los textos sin volver a crear los campos, para
// no perder el cursor mientras se escribe.

function actualizarRangosMayoreo() {

    const inicios =
        bloquesMayoreo
            .map(
                bloque =>
                    bloque.desde
            )
            .filter(
                desde =>
                    desde >= 2
            )
            .sort(
                (a, b) =>
                    a - b
            );

    const calcularRango =
        desde => {

            const siguiente =
                inicios.find(
                    inicio =>
                        inicio > desde
                );

            return textoRango(
                desde,
                siguiente
                    ? siguiente - 1
                    : null
            );

        };

    document
        .querySelectorAll(
            "#mayoreo-editor [data-rango]"
        )
        .forEach(
            elemento => {

                const indice =
                    elemento.dataset.rango;

                const desde =
                    indice === "base"
                        ? 1
                        : bloquesMayoreo[indice].desde;

                elemento.textContent =
                    indice === "base" ||
                    desde >= 2
                        ? calcularRango(
                            desde
                        )
                        : "Escribe la cantidad";

            }
        );

    document
        .querySelectorAll(
            "#mayoreo-editor [data-precio-base]"
        )
        .forEach(
            elemento => {

                elemento.textContent =
                    formatoDinero(
                        leerNumero(
                            `#precio-${elemento.dataset.precioBase}`
                        )
                    );

            }
        );

}


function mostrarMayoreoEditor() {

    const contenedor =
        document.querySelector(
            "#mayoreo-editor"
        );

    contenedor.innerHTML =
        "";

    if (!bloquesMayoreo.length) {

        contenedor.innerHTML = `
            <span class="ayuda">
                Sin precios de mayoreo. Se usa el precio normal en cualquier cantidad.
            </span>
        `;

        return;

    }

    const tamanos =
        obtenerTamanosConPrecio();

    const unico =
        tamanos.length === 1;

    contenedor.innerHTML = `
        <div class="mayoreo-fila mayoreo-base">
            <div class="mayoreo-rango">
                <strong data-rango="base"></strong>
                <small>Precio normal</small>
            </div>
            <div class="mayoreo-precios">
                ${
                    tamanos.map(
                        tamano => `
                            <div>
                                <label>${unico ? "Precio por pieza" : tamano.nombre}</label>
                                <strong data-precio-base="${tamano.porcentaje}"></strong>
                            </div>
                        `
                    ).join("")
                }
            </div>
        </div>
    `;

    bloquesMayoreo.forEach(
        (
            bloque,
            indice
        ) => {

            const fila =
                document.createElement(
                    "div"
                );

            fila.className =
                "mayoreo-fila";

            fila.innerHTML = `
                <div class="mayoreo-rango">
                    <label>
                        Desde
                        <input
                            type="number"
                            min="2"
                            step="1"
                            value="${bloque.desde || ""}"
                            data-campo="desde"
                        >
                    </label>
                    <small data-rango="${indice}"></small>
                </div>
                <div class="mayoreo-precios">
                    ${
                        tamanos.map(
                            tamano => `
                                <label>
                                    ${unico ? "Precio por pieza" : tamano.nombre}
                                    <input
                                        type="number"
                                        min="0"
                                        step="any"
                                        placeholder="0.00"
                                        value="${bloque.precios[tamano.id] || ""}"
                                        data-campo="${tamano.id}"
                                    >
                                </label>
                            `
                        ).join("")
                    }
                </div>
                <button
                    type="button"
                    class="mayoreo-eliminar"
                    aria-label="Eliminar bloque"
                    title="Eliminar bloque"
                >
                    ×
                </button>
            `;

            fila
                .querySelectorAll(
                    "input"
                )
                .forEach(
                    input => {

                        input.addEventListener(
                            "input",
                            () => {

                                const valor =
                                    Number(
                                        input.value
                                    ) || 0;

                                if (
                                    input.dataset.campo ===
                                    "desde"
                                ) {

                                    bloque.desde =
                                        valor;

                                    actualizarRangosMayoreo();

                                } else {

                                    bloque.precios[
                                        input.dataset.campo
                                    ] =
                                        valor;

                                }

                            }
                        );

                    }
                );

            fila
                .querySelector(
                    ".mayoreo-eliminar"
                )
                .addEventListener(
                    "click",
                    () => {

                        bloquesMayoreo.splice(
                            indice,
                            1
                        );

                        mostrarMayoreoEditor();

                    }
                );

            contenedor.appendChild(
                fila
            );

        }
    );

    actualizarRangosMayoreo();

}


document
    .querySelector(
        "#agregar-bloque-mayoreo"
    )
    .addEventListener(
        "click",
        () => {

            const ultimo =
                Math.max(
                    0,
                    ...bloquesMayoreo.map(
                        bloque =>
                            bloque.desde
                    )
                );

            bloquesMayoreo.push({

                desde:
                    ultimo
                        ? ultimo + 5
                        : 5,

                precios: {
                    pequeno: 0,
                    mediano: 0,
                    grande: 0
                }

            });

            mostrarMayoreoEditor();

        }
    );


document
    .querySelectorAll(
        "#precio-50, #precio-100, #precio-150"
    )
    .forEach(
        input => {

            input.addEventListener(
                "input",
                mostrarMayoreoEditor
            );

        }
    );


// Devuelve el mensaje de error, o "" si todo está bien.

function validarBloquesMayoreo() {

    const tamanos =
        obtenerTamanosConPrecio();

    const cantidades =
        bloquesMayoreo.map(
            bloque =>
                bloque.desde
        );

    if (
        cantidades.some(
            desde =>
                !Number.isInteger(desde) ||
                desde < 2
        )
    ) {
        return "Cada bloque de mayoreo debe empezar en 2 piezas o más.";
    }

    if (
        new Set(cantidades).size !==
        cantidades.length
    ) {
        return "Hay dos bloques de mayoreo con la misma cantidad.";
    }

    if (
        bloquesMayoreo.some(
            bloque =>
                !tamanos.some(
                    tamano =>
                        bloque.precios[tamano.id] > 0
                )
        )
    ) {
        return "Escribe el precio por pieza en cada bloque de mayoreo.";
    }

    if (
        bloquesMayoreo.length &&
        tamanos.some(
            tamano =>
                leerNumero(
                    `#precio-${tamano.porcentaje}`
                ) <= 0
        )
    ) {
        return "Escribe el precio normal del modelo antes de usar mayoreo.";
    }

    return "";

}


// Quita los precios de tamaños que ya no están a la venta.

function obtenerBloquesParaGuardar() {

    const activos =
        obtenerTamanosConPrecio()
            .map(
                tamano =>
                    tamano.id
            );

    return normalizarPreciosMayoreo(
        bloquesMayoreo.map(
            bloque => ({

                desde:
                    bloque.desde,

                precios:
                    Object.fromEntries(
                        activos.map(
                            id => [
                                id,
                                bloque.precios[id]
                            ]
                        )
                    )

            })
        )
    );

}


// =====================================================
// CONTROLES NUMÉRICOS
// =====================================================

document
    .querySelectorAll(
        ".numero-btn"
    )
    .forEach(
        boton => {

            boton.addEventListener(
                "click",
                () => {

                    const input =
                        document.getElementById(
                            boton.dataset.target
                        );

                    if (!input) {

                        return;

                    }

                    let valor =
                        Number(
                            input.value
                        ) || 0;

                    valor +=
                        Number(
                            boton.dataset.step
                        );

                    if (
                        valor < 0
                    ) {

                        valor = 0;

                    }

                    input.value =
                        Math.round(
                            valor * 100
                        ) / 100;

                    input.dispatchEvent(
                        new Event(
                            "input"
                        )
                    );

                }
            );

        }
    );


// =====================================================
// PRODUCTO — GUARDAR
// =====================================================

formularioModelo.addEventListener(
    "submit",
    async event => {

        event.preventDefault();

        const nombre =
            document.querySelector(
                "#nombre"
            ).value.trim();

        const descripcion =
            document.querySelector(
                "#descripcion"
            ).value.trim();

        const emoji =
            document.querySelector(
                "#emoji"
            ).value.trim() ||
            "📦";

        const x =
            Number(
                document.querySelector(
                    "#medida-x"
                ).value
            );

        const y =
            Number(
                document.querySelector(
                    "#medida-y"
                ).value
            );

        const z =
            Number(
                document.querySelector(
                    "#medida-z"
                ).value
            );

        const categoriaIds =
            obtenerCategoriasSeleccionadasProducto();

        if (
            !nombre ||
            !descripcion ||
            !x ||
            !y ||
            !z
        ) {

            mostrarToast(
            "Completa nombre, descripción y medidas.",
            "advertencia"
        );

            return;

        }

        const enlaceModelo =
            normalizarEnlace(
                document.querySelector(
                    "#enlace-modelo"
                ).value
            );

        if (enlaceModelo === null) {

            mostrarToast(
                "El enlace del modelo no es válido.",
                "advertencia"
            );

            return;

        }

        const errorMayoreo =
            validarBloquesMayoreo();

        if (errorMayoreo) {

            mostrarToast(
                errorMayoreo,
                "advertencia"
            );

            return;

        }

        const idLocal =
            productoEditando ||
            `modelo-${Date.now()}`;

        const productoAnterior =
            productos[idLocal] ||
            {};

        const producto = {

            id:
                idLocal,

            supabaseId:
                productoAnterior.supabaseId ||
                null,

            nombre,

            emoji,

            descripcion,

            categoriaIds,

            precioTexto:
                document.querySelector(
                    "#precio-texto"
                )
                ?.value
                .trim() ||
                "",

            personalizable:
                modeloPersonalizable,

            medidasBase: {

                x:
                    Math.round(
                        x * 10
                    ) / 10,

                y:
                    Math.round(
                        y * 10
                    ) / 10,

                z:
                    Math.round(
                        z * 10
                    ) / 10

            },

            precios: {

                pequeno:
                    Number(
                        document.querySelector(
                            "#precio-50"
                        ).value
                    ) || 0,

                mediano:
                    Number(
                        document.querySelector(
                            "#precio-100"
                        ).value
                    ) || 0,

                grande:
                    Number(
                        document.querySelector(
                            "#precio-150"
                        ).value
                    ) || 0

            },

            pesos: {

                pequeno:
                    Number(
                        document.querySelector(
                            "#peso-50"
                        ).value
                    ) || 0,

                mediano:
                    Number(
                        document.querySelector(
                            "#peso-100"
                        ).value
                    ) || 0,

                grande:
                    Number(
                        document.querySelector(
                            "#peso-150"
                        ).value
                    ) || 0

            },

            imagenes:
                [
                    ...imagenesEditor
                ],

            ocultarColores:
                document.querySelector(
                    "#ocultar-colores"
                ).checked,


            preciosMayoreo:
                obtenerBloquesParaGuardar(),

            activo:
                productoAnterior.activo !== false

        };

        try {

            let productoSupabase;

            if (
                producto.supabaseId
            ) {

                productoSupabase =
                    await actualizarProductoSupabase(
                        producto.supabaseId,
                        producto
                    );

            } else {

                productoSupabase =
                    await crearProductoSupabase(
                        producto
                    );

                producto.supabaseId =
                    productoSupabase.id;

            }

            await guardarTamanosEnSupabaseAdmin(
                producto.supabaseId,
                producto
            );

            await guardarEnlaceModelo(

                producto.supabaseId,

                enlaceModelo

            );

            await guardarCategoriasProductoSupabase(
                producto.supabaseId,
                producto.categoriaIds
            );

            producto.id =
                producto.localId ||
                producto.id;

            productos[idLocal] =
                producto;

            guardarProductosLocal();

            mostrarModelos();

            renderizarCategorias();

            cerrarEditor();

            mostrarToast(
            "Modelo guardado correctamente.",
            "exito"
        );

        } catch (error) {

            console.error(
                "Error guardando modelo:",
                error
            );

            mostrarToast(
            mensajeErrorGuardado(
                error,
                "No se pudo guardar el modelo en Supabase."
            ),
            "error"
        );

        }

    }
);


// =====================================================
// TAMAÑOS SUPABASE
// =====================================================

async function guardarTamanosEnSupabaseAdmin(
    productoSupabaseId,
    producto
) {

    const tamanos = [

        {

            tamano:
                "pequeno",

            porcentaje:
                50,

            precio:
                producto.precios.pequeno,

            peso:
                producto.pesos.pequeno,

            x:
                producto.medidasBase.x * .5,

            y:
                producto.medidasBase.y * .5,

            z:
                producto.medidasBase.z * .5

        },

        {

            tamano:
                "mediano",

            porcentaje:
                100,

            precio:
                producto.precios.mediano,

            peso:
                producto.pesos.mediano,

            x:
                producto.medidasBase.x,

            y:
                producto.medidasBase.y,

            z:
                producto.medidasBase.z

        },

        {

            tamano:
                "grande",

            porcentaje:
                150,

            precio:
                producto.precios.grande,

            peso:
                producto.pesos.grande,

            x:
                producto.medidasBase.x * 1.5,

            y:
                producto.medidasBase.y * 1.5,

            z:
                producto.medidasBase.z * 1.5

        }

    ];

    const {
        error
    } =
        await supabaseClient
            .from(
                "producto_tamanos"
            )
            .upsert(
                tamanos.map(
                    tamano => ({

                        producto_id:
                            productoSupabaseId,

                        tamano:
                            tamano.tamano,

                        porcentaje:
                            tamano.porcentaje,

                        precio:
                            tamano.precio,

                        peso:
                            tamano.peso,

                        x:
                            tamano.x,

                        y:
                            tamano.y,

                        z:
                            tamano.z

                    })
                ),
                {
                    onConflict:
                        "producto_id,tamano"
                }
            );

    if (
        error
    ) {

        throw error;

    }

}


// =====================================================
// DESACTIVAR PRODUCTO
// =====================================================

async function eliminarModelo(
    id
) {

    const producto =
        productos[id];

    if (!producto) {

        return;

    }

    if (
        !confirm(
            `¿Seguro que quieres desactivar "${producto.nombre}"?`
        )
    ) {

        return;

    }

    try {

        if (
            producto.supabaseId
        ) {

            await actualizarProductoSupabase(
                producto.supabaseId,
                {
                    ...producto,
                    activo: false
                }
            );

        }

        producto.activo =
            false;

        guardarProductosLocal();

        mostrarModelos();

    } catch (error) {

        console.error(
            "Error desactivando producto:",
            error
        );

        mostrarToast(
            "No se pudo desactivar el producto.",
            "error"
        );

    }

}


// =====================================================
// IMÁGENES
// =====================================================

async function subirImagenAStorage(
    archivo,
    productoId
) {

    if (
        !archivo ||
        !archivo.type.startsWith(
            "image/"
        )
    ) {

        return null;

    }

    try {

        const extension =
            archivo.name
                .split(".")
                .pop()
                .toLowerCase();

        const nombreArchivo =
            `${Date.now()}-${Math.random()
                .toString(36)
                .slice(2)}.${extension}`;

        const ruta =
            `${productoId}/${nombreArchivo}`;

        const {
            error
        } =
            await supabaseClient
                .storage
                .from(
                    "productos-imagenes"
                )
                .upload(
                    ruta,
                    archivo,
                    {
                        cacheControl:
                            "3600",

                        upsert:
                            false,

                        contentType:
                            archivo.type

                    }
                );

        if (
            error
        ) {

            throw error;

        }

        const {
            data
        } =
            supabaseClient
                .storage
                .from(
                    "productos-imagenes"
                )
                .getPublicUrl(
                    ruta
                );

        return data.publicUrl;

    } catch (error) {

        console.error(
            "Error subiendo imagen:",
            error
        );

        return null;

    }

}


const agregarUrl =
    document.querySelector(
        "#agregar-url"
    );

if (agregarUrl) {

    agregarUrl.addEventListener(
        "click",
        () => {

            const input =
                document.querySelector(
                    "#imagen-url"
                );

            const url =
                input.value.trim();

            if (!url) {

                return;

            }

            imagenesEditor.push(
                url
            );

            input.value =
                "";

            mostrarImagenesEditor();

        }
    );

}


const imagenesArchivo =
    document.querySelector(
        "#imagenes-archivo"
    );

if (imagenesArchivo) {

    imagenesArchivo.addEventListener(
        "change",
        async event => {

            const archivos =
                Array.from(
                    event.target.files
                );

            if (
                !archivos.length
            ) {

                return;

            }

            const productoId =
                productos[
                    productoEditando
                ]?.supabaseId ||
                crypto.randomUUID();

            for (
                const archivo
                of archivos
            ) {

                const url =
                    await subirImagenAStorage(
                        archivo,
                        productoId
                    );

                if (
                    url
                ) {

                    imagenesEditor.push(
                        url
                    );

                    mostrarImagenesEditor();

                }

            }

            event.target.value =
                "";

        }
    );

}


function mostrarImagenesEditor() {

    const contenedor =
        document.querySelector(
            "#imagenes-editor"
        );

    if (!contenedor) {

        return;

    }

    contenedor.innerHTML =
        "";

    imagenesEditor.forEach(
        (
            imagen,
            indice
        ) => {

            const elemento =
                document.createElement(
                    "div"
                );

            elemento.className =
                "imagen-editor-item";

            if (
                indice === 0
            ) {

                elemento.classList.add(
                    "principal"
                );

            }

            elemento.innerHTML = `

                <img
                    src="${imagen}"
                    alt="Modelo"
                >

                <div class="imagen-controles">

                    <button
                        type="button"
                        class="hacer-principal"
                    >
                        Principal
                    </button>

                    <button
                        type="button"
                        class="eliminar-imagen"
                    >
                        Eliminar
                    </button>

                </div>

            `;

            elemento
                .querySelector(
                    ".hacer-principal"
                )
                .addEventListener(
                    "click",
                    () => {

                        const seleccionada =
                            imagenesEditor[
                                indice
                            ];

                        imagenesEditor.splice(
                            indice,
                            1
                        );

                        imagenesEditor.unshift(
                            seleccionada
                        );

                        mostrarImagenesEditor();

                    }
                );

            elemento
                .querySelector(
                    ".eliminar-imagen"
                )
                .addEventListener(
                    "click",
                    () => {

                        imagenesEditor.splice(
                            indice,
                            1
                        );

                        mostrarImagenesEditor();

                    }
                );

            contenedor.appendChild(
                elemento
            );

        }
    );

}


// =====================================================
// COLORES
// =====================================================

let coloresAdmin = [];

const coloresSeleccionados =
    new Set();

const botonSubirColores =
    document.querySelector(
        "#subir-colores"
    );

const botonBajarColores =
    document.querySelector(
        "#bajar-colores"
    );

const botonOrdenAutomatico =
    document.querySelector(
        "#orden-automatico-colores"
    );


async function cargarColoresAdmin() {

    const {
        data,
        error
    } =
        await supabaseClient
            .from(
                "colores"
            )
            .select("*");

    if (error) {

        console.error(
            "Error cargando colores:",
            error
        );

        mostrarToast(
            "No se pudieron cargar los colores.",
            "error"
        );

        return;

    }

    coloresAdmin =
        data;

    mostrarColoresAdmin();

}


function obtenerColoresActivos() {

    return ordenarColores(
        coloresAdmin.filter(
            color =>
                color.activo
        )
    );

}


function obtenerColoresDesactivados() {

    const fecha =
        color =>
            new Date(
                color.desactivado_en ||
                color.creado_en
            );

    return coloresAdmin
        .filter(
            color =>
                !color.activo
        )
        .sort(
            (a, b) =>
                fecha(b) - fecha(a)
        );

}


function mostrarColoresAdmin() {

    const activos =
        obtenerColoresActivos();

    const desactivados =
        obtenerColoresDesactivados();

    // Solo se pueden seleccionar los activos.

    const idsActivos =
        new Set(
            activos.map(
                color =>
                    color.id
            )
        );

    coloresSeleccionados.forEach(
        id => {

            if (!idsActivos.has(id)) {
                coloresSeleccionados.delete(id);
            }

        }
    );

    mostrarGrupoColores(
        "#colores-activos",
        activos,
        "No hay colores activos."
    );

    mostrarGrupoColores(
        "#colores-desactivados",
        desactivados,
        "No hay colores desactivados."
    );

    document.querySelector(
        "#total-colores-activos"
    ).textContent =
        activos.length;

    document.querySelector(
        "#total-colores-desactivados"
    ).textContent =
        desactivados.length;

    actualizarControlesOrden();

}


function mostrarGrupoColores(
    selector,
    colores,
    mensajeVacio
) {

    const contenedor =
        document.querySelector(
            selector
        );

    contenedor.innerHTML =
        "";

    if (!colores.length) {

        const vacio =
            document.createElement(
                "p"
            );

        vacio.className =
            "ayuda";

        vacio.textContent =
            mensajeVacio;

        contenedor.appendChild(
            vacio
        );

        return;

    }

    colores.forEach(
        color => {

            contenedor.appendChild(
                crearTarjetaColor(
                    color
                )
            );

        }
    );

}


function crearTarjetaColor(
    color
) {

    const tarjeta =
        document.createElement(
            "div"
        );

    tarjeta.className =
        `admin-color ${color.activo ? "activo" : "desactivado"}`;

    tarjeta.innerHTML = `
        <label class="admin-color-datos">
            ${
                color.activo
                    ? `<input type="checkbox">`
                    : ""
            }
            <span class="admin-color-circulo"></span>
            <span class="admin-color-nombre"></span>
        </label>
        <span class="admin-color-estado">
            ${color.activo ? "Activado" : "Desactivado"}
        </span>
        <div class="admin-color-acciones">
            <button
                type="button"
                class="boton-secundario cambiar-color"
            >
                ${color.activo ? "Desactivar" : "Activar"}
            </button>
            <button
                type="button"
                class="boton-secundario boton-eliminar eliminar-color"
            >
                Eliminar
            </button>
        </div>
    `;

    tarjeta.querySelector(
        ".admin-color-circulo"
    ).style.background =
        color.codigo;

    tarjeta.querySelector(
        ".admin-color-nombre"
    ).textContent =
        color.nombre;

    const casilla =
        tarjeta.querySelector(
            "input"
        );

    if (casilla) {

        casilla.checked =
            coloresSeleccionados.has(
                color.id
            );

        tarjeta.classList.toggle(
            "seleccionado",
            casilla.checked
        );

        casilla.addEventListener(
            "change",
            () => {

                if (casilla.checked) {

                    coloresSeleccionados.add(
                        color.id
                    );

                } else {

                    coloresSeleccionados.delete(
                        color.id
                    );

                }

                tarjeta.classList.toggle(
                    "seleccionado",
                    casilla.checked
                );

                actualizarControlesOrden();

            }
        );

    }

    const botones =
        tarjeta.querySelectorAll(
            "button"
        );

    const ejecutar =
        async accion => {

            botones.forEach(
                boton =>
                    boton.disabled = true
            );

            await accion(
                color
            );

            botones.forEach(
                boton =>
                    boton.disabled = false
            );

        };

    tarjeta
        .querySelector(
            ".cambiar-color"
        )
        .addEventListener(
            "click",
            () => ejecutar(cambiarEstadoColor)
        );

    tarjeta
        .querySelector(
            ".eliminar-color"
        )
        .addEventListener(
            "click",
            () => ejecutar(eliminarColor)
        );

    return tarjeta;

}


async function cambiarEstadoColor(
    color
) {

    const {
        data,
        error
    } =
        await supabaseClient
            .from(
                "colores"
            )
            .update({
                activo:
                    !color.activo
            })
            .eq(
                "id",
                color.id
            )
            .select()
            .single();

    if (error) {

        console.error(
            "Error actualizando color:",
            error
        );

        mostrarToast(
            "No se pudo actualizar el color.",
            "error"
        );

        return;

    }

    // La base de datos devuelve la fecha del cambio.

    coloresAdmin =
        coloresAdmin.map(
            item =>
                item.id === data.id
                    ? data
                    : item
        );

    mostrarColoresAdmin();

}


async function eliminarColor(
    color
) {

    if (
        !confirm(
            `¿Eliminar el color "${color.nombre}"? Dejará de aparecer en todos los modelos y no se puede deshacer.`
        )
    ) {
        return;
    }

    const {
        error
    } =
        await supabaseClient
            .from(
                "colores"
            )
            .delete()
            .eq(
                "id",
                color.id
            )
            .select("id")
            .single();

    if (error) {

        console.error(
            "Error eliminando color:",
            error
        );

        mostrarToast(
            "No se pudo eliminar el color.",
            "error"
        );

        return;

    }

    coloresAdmin =
        coloresAdmin.filter(
            item =>
                item.id !== color.id
        );

    mostrarColoresAdmin();

    mostrarToast(
        "Color eliminado.",
        "exito"
    );

}


// =====================================================
// ORDEN DE LOS COLORES ACTIVOS
// =====================================================

function actualizarControlesOrden() {

    const seleccion =
        obtenerColoresActivos()
            .map(
                color =>
                    coloresSeleccionados.has(
                        color.id
                    )
            );

    const total =
        coloresSeleccionados.size;

    document.querySelector(
        "#colores-seleccionados"
    ).textContent =
        total === 0
            ? "Selecciona uno o varios colores para moverlos."
            : `${total} ${total === 1 ? "seleccionado" : "seleccionados"}`;

    // Se puede subir si hay uno sin seleccionar por encima,
    // y bajar si hay uno sin seleccionar por debajo.

    botonSubirColores.disabled =
        !seleccion.some(
            (marcado, i) =>
                marcado &&
                i > 0 &&
                !seleccion[i - 1]
        );

    botonBajarColores.disabled =
        !seleccion.some(
            (marcado, i) =>
                marcado &&
                i < seleccion.length - 1 &&
                !seleccion[i + 1]
        );

    botonOrdenAutomatico.classList.toggle(
        "oculto",
        !tieneOrdenManual()
    );

}


function tieneOrdenManual() {

    return coloresAdmin.some(
        color =>
            color.activo &&
            color.orden != null
    );

}


// direccion: -1 sube, 1 baja. La selección se mueve junta.

function moverColores(
    direccion
) {

    const lista =
        obtenerColoresActivos();

    const marcado =
        i =>
            Boolean(lista[i]) &&
            coloresSeleccionados.has(
                lista[i].id
            );

    const indices =
        [...lista.keys()];

    if (direccion === 1) {
        indices.reverse();
    }

    indices.forEach(
        i => {

            const destino =
                i + direccion;

            if (
                marcado(i) &&
                lista[destino] &&
                !marcado(destino)
            ) {

                [lista[i], lista[destino]] =
                    [lista[destino], lista[i]];

            }

        }
    );

    lista.forEach(
        (color, i) => {

            color.orden =
                i + 1;

        }
    );

    mostrarColoresAdmin();

    guardarOrdenColores();

}


let guardandoOrden = false;

let ordenPendiente = false;


// Si se hacen varios movimientos seguidos, se guardan uno tras
// otro y el último orden siempre es el que queda.

async function guardarOrdenColores() {

    ordenPendiente =
        true;

    if (guardandoOrden) {
        return;
    }

    guardandoOrden =
        true;

    while (ordenPendiente) {

        ordenPendiente =
            false;

        const manual =
            tieneOrdenManual();

        const {
            error
        } =
            manual
                ? await supabaseClient.rpc(
                    "guardar_orden_colores",
                    {
                        ids:
                            obtenerColoresActivos()
                                .map(
                                    color =>
                                        color.id
                                )
                    }
                )
                : await supabaseClient
                    .from(
                        "colores"
                    )
                    .update({
                        orden:
                            null
                    })
                    .not(
                        "orden",
                        "is",
                        null
                    );

        if (error) {

            console.error(
                "Error guardando el orden:",
                error
            );

            mostrarToast(
                mensajeErrorGuardado(
                    error,
                    "No se pudo guardar el orden de los colores."
                ),
                "error"
            );

            ordenPendiente =
                false;

            await cargarColoresAdmin();

        }

    }

    guardandoOrden =
        false;

}


botonSubirColores.addEventListener(
    "click",
    () => moverColores(-1)
);

botonBajarColores.addEventListener(
    "click",
    () => moverColores(1)
);

botonOrdenAutomatico.addEventListener(
    "click",
    () => {

        if (
            !confirm(
                "¿Quitar tu orden personalizado? Los colores se ordenarán del activado más reciente al más antiguo."
            )
        ) {
            return;
        }

        coloresAdmin.forEach(
            color => {

                color.orden =
                    null;

            }
        );

        mostrarColoresAdmin();

        guardarOrdenColores();

    }
);


// =====================================================
// COLOR UNIVERSAL
// =====================================================

// Mismo nombre o mismo código, sin importar mayúsculas ni acentos.

function buscarColorRepetido(
    nombre,
    codigo
) {

    const simplificar =
        texto =>
            texto
                .trim()
                .toLowerCase()
                .normalize("NFD")
                .replace(
                    /[\u0300-\u036f]/g,
                    ""
                );

    return coloresAdmin.find(
        color =>
            simplificar(color.nombre) ===
                simplificar(nombre) ||
            simplificar(color.codigo) ===
                simplificar(codigo)
    );

}


const agregarColorUniversal =
    document.querySelector(
        "#agregar-color-universal"
    );

if (agregarColorUniversal) {

    agregarColorUniversal.addEventListener(
        "click",
        async () => {

            const nombre =
                prompt(
                    "Nombre del nuevo color:"
                );

            if (!nombre) {

                return;

            }

            const codigo =
                prompt(
                    "Código HEX. Ejemplo: #ff0000"
                );

            if (
                !codigo ||
                !/^#[0-9a-fA-F]{6}$/.test(
                    codigo
                )
            ) {

                mostrarToast(
            "Código HEX inválido.",
            "advertencia"
        );

                return;

            }

            const repetido =
                buscarColorRepetido(
                    nombre,
                    codigo
                );

            if (repetido) {

                mostrarToast(
                    repetido.activo
                        ? `Ya tienes ese color: "${repetido.nombre}".`
                        : `Ya tienes ese color: "${repetido.nombre}". Está desactivado, puedes activarlo.`,
                    "advertencia"
                );

                return;

            }

            try {

                const {
                    error
                } =
                    await supabaseClient
                        .from(
                            "colores"
                        )
                        .insert({

                            nombre:
                                nombre.trim(),

                            codigo:
                                codigo.trim(),

                            es_universal:
                                true,

                            activo:
                                true

                        });

                if (
                    error
                ) {

                    throw error;

                }

                await cargarColoresAdmin();

                mostrarToast(
            "Color añadido correctamente.",
            "exito"
        );

            } catch (error) {

                console.error(
                    "Error creando color:",
                    error
                );

                mostrarToast(
            "No se pudo crear el color.",
            "error"
        );

            }

        }
    );

}


// =====================================================
// INICIALIZAR VALORES DE TIENDA
// =====================================================

const guardarConfiguracionBoton =
    document.querySelector(
        "#guardar-configuracion"
    );

if (guardarConfiguracionBoton) {

    guardarConfiguracionBoton.addEventListener(
        "click",
        guardarConfiguracion
    );

}


// =====================================================
// NAVEGACIÓN DEL ADMIN
// =====================================================

const panelesAdmin = {

    productos:
        document.querySelector(
            "#panel-productos"
        ),

    categorias:
        document.querySelector(
            "#panel-categorias"
        ),

    colores:
        document.querySelector(
            "#panel-colores"
        ),

    valores:
        document.querySelector(
            "#panel-valores"
        )

};


const titulosPanelAdmin = {

    productos: {

        titulo:
            "Mis productos",

        descripcion:
            "Crea, modifica y administra tus modelos."

    },

    categorias: {

        titulo:
            "Categorías",

        descripcion:
            "Organiza tus productos para que sea fácil encontrarlos."

    },

    colores: {

        titulo:
            "Colores disponibles",

        descripcion:
            "Administra los colores universales disponibles en la tienda."

    },

    valores: {

        titulo:
            "Valores de tienda",

        descripcion:
            "Configura los valores generales que utiliza la tienda."

    }

};


function abrirPanelAdmin(
    panelId
) {

    Object.entries(
        panelesAdmin
    )
    .forEach(
        (
            [id, panel]
        ) => {

            if (!panel) {

                return;

            }

            panel.classList.toggle(
                "oculto",
                id !== panelId
            );

        }
    );

    document
        .querySelectorAll(
            ".admin-sidebar-item"
        )
        .forEach(
            boton => {

                boton.classList.toggle(
                    "activo",
                    boton.dataset.adminPanel ===
                    panelId
                );

            }
        );

    const informacion =
        titulosPanelAdmin[
            panelId
        ];

    if (informacion) {

        const titulo =
            document.querySelector(
                "#admin-panel-titulo"
            );

        const descripcion =
            document.querySelector(
                "#admin-panel-descripcion"
            );

        if (titulo) {

            titulo.textContent =
                informacion.titulo;

        }

        if (descripcion) {

            descripcion.textContent =
                informacion.descripcion;

        }

    }

    window.scrollTo({

        top: 0,

        behavior:
            "smooth"

    });

}


document
    .querySelectorAll(
        ".admin-sidebar-item"
    )
    .forEach(
        boton => {

            boton.addEventListener(
                "click",
                () => {

                    abrirPanelAdmin(
                        boton.dataset.adminPanel
                    );

                }
            );

        }
    );


if (nuevaCategoria) {

    nuevaCategoria.addEventListener(
        "click",
        abrirModalCategoria
    );

}


if (guardarCategoria) {

    guardarCategoria.addEventListener(
        "click",
        crearCategoria
    );

}


if (cerrarModalCategoria) {

    cerrarModalCategoria.addEventListener(
        "click",
        cerrarModalCategoriaFuncion
    );

}


if (modalCategoria) {

    modalCategoria.addEventListener(
        "click",
        event => {

            if (
                event.target ===
                modalCategoria
            ) {

                cerrarModalCategoriaFuncion();

            }

        }
    );

}


// =====================================================
// INICIO
// =====================================================

async function iniciarAdmin() {

    cargarValoresConfiguracion();

    await cargarConfiguracionDesdeSupabase();

    await Promise.all([
        cargarCostosTienda(),
        cargarEnlacesModelos()
    ]);

    await cargarCategoriasAdmin();

    await cargarProductosAdmin();

    await cargarColoresAdmin();

    actualizarSelectorCategorias();

    actualizarMedidas();

    actualizarCalculoVenta();

    mostrarMayoreoEditor();

}


iniciarAdmin();
