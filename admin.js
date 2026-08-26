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

    precioPorGramo: 0.80

};


let configuracion =
    cargarConfiguracion();


// =====================================================
// PRODUCTOS
// =====================================================

let productos = {};

let categorias = [];

let productoEditando = null;

let coloresEditor = [];

let imagenesEditor = [];

let modeloPersonalizable = false;

let accionColor = null;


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

const modalColor =
    document.querySelector(
        "#modal-color"
    );

const paleta =
    document.querySelector(
        "#paleta"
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

    } catch (error) {

        console.error(
            "Error cargando configuración:",
            error
        );

    }

}


async function guardarConfiguracion() {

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

    configuracion.precioPorGramo =
        Math.max(
            0,
            Number(
                document.querySelector(
                    "#precio-gramo"
                )?.value
            ) || 0
        );

    try {

        await guardarConfiguracionSupabase(
            configuracion
        );

        guardarConfiguracionLocal();

        actualizarPreciosPorPeso();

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
            "No se pudo guardar la configuración.",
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

    const precioPorGramo =
        document.querySelector(
            "#precio-gramo"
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

    if (precioPorGramo) {

        precioPorGramo.value =
            configuracion.precioPorGramo;

    }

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

    coloresEditor =
        Array.isArray(
            producto.coloresExtra
        )
            ? [
                ...producto.coloresExtra
            ]
            : [];

    actualizarBotonPersonalizable();

    actualizarMedidas();

    mostrarImagenesEditor();

    mostrarColoresEditor();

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

    coloresEditor =
        [];

    actualizarBotonPersonalizable();

    mostrarImagenesEditor();

    mostrarColoresEditor();

    actualizarMedidas();

    actualizarPreciosPorPeso();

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
// PRECIO POR GRAMO
// =====================================================

function obtenerPrecioPorGramo() {

    return Math.max(
        0,
        Number(
            configuracion
                .precioPorGramo
        ) || 0
    );

}


function calcularPrecioPorPeso(
    peso
) {

    const gramos =
        Number(
            peso
        ) || 0;

    return (
        gramos *
        obtenerPrecioPorGramo()
    );

}


function actualizarPreciosPorPeso() {

    // Esto ya NO escribe el precio por el usuario: solo deja
    // un "placeholder" (texto guía) con el precio sugerido
    // según el peso y el precio por gramo de la tienda.
    // El precio real que se guarda es el que el admin escriba
    // a mano en el campo.

    const relaciones = [

        [
            "#peso-50",
            "#precio-50"
        ],

        [
            "#peso-100",
            "#precio-100"
        ],

        [
            "#peso-150",
            "#precio-150"
        ]

    ];

    relaciones.forEach(
        (
            [pesoSelector, precioSelector]
        ) => {

            const peso =
                document.querySelector(
                    pesoSelector
                );

            const precio =
                document.querySelector(
                    precioSelector
                );

            if (
                !peso ||
                !precio
            ) {

                return;

            }

            precio.placeholder =
                calcularPrecioPorPeso(
                    peso.value
                ).toFixed(2);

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
                actualizarPreciosPorPeso
            );

        }
    );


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

            coloresExtra:
                [
                    ...coloresEditor
                ],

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

            await guardarColoresProductoSupabase(
                producto.supabaseId,
                producto.coloresExtra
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
            "No se pudo guardar el modelo en Supabase.",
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
// COLORES EXCLUSIVOS DEL PRODUCTO
// =====================================================

async function guardarColoresProductoSupabase(
    productoId,
    colores
) {

    await supabaseClient
        .from(
            "producto_colores"
        )
        .delete()
        .eq(
            "producto_id",
            productoId
        );

    if (
        !Array.isArray(
            colores
        ) ||
        !colores.length
    ) {

        return;

    }

    for (
        const color of colores
    ) {

        let colorId =
            color.supabaseId ||
            null;

        if (!colorId) {

            const {
                data,
                error
            } =
                await supabaseClient
                    .from(
                        "colores"
                    )
                    .insert({

                        nombre:
                            color.nombre,

                        codigo:
                            color.codigo,

                        es_universal:
                            false,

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

            colorId =
                data.id;

        }

        const {
            error
        } =
            await supabaseClient
                .from(
                    "producto_colores"
                )
                .insert({

                    producto_id:
                        productoId,

                    color_id:
                        colorId

                });

        if (
            error
        ) {

            throw error;

        }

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

async function cargarColoresAdmin() {

    try {

        const datos =
            await cargarColoresSupabase();

        mostrarColoresUniversales(
            datos
        );

    } catch (error) {

        console.error(
            "Error cargando colores:",
            error
        );

    }

}


function mostrarColoresUniversales(
    colores
) {

    const contenedor =
        document.querySelector(
            "#colores-universales"
        );

    if (!contenedor) {

        return;

    }

    contenedor.innerHTML =
        "";

    colores
        .filter(
            color =>
                color.es_universal
        )
        .forEach(
            color => {

                const elemento =
                    document.createElement(
                        "div"
                    );

                elemento.className =
                    "admin-color";

                elemento.classList.toggle(
                    "activo",
                    color.activo
                );

                elemento.classList.toggle(
                    "desactivado",
                    !color.activo
                );

                elemento.innerHTML = `

                    <span
                        class="admin-color-circulo"
                        style="background:${color.codigo}"
                    ></span>

                    <span class="admin-color-nombre">

                        ${color.nombre}

                    </span>

                    <span class="admin-color-estado">

                        ${
                            color.activo
                                ? "Activo"
                                : "Desactivado"
                        }

                    </span>

                `;

                elemento.addEventListener(
                    "click",
                    async () => {

                        try {

                            const {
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
                                    );

                            if (
                                error
                            ) {

                                throw error;

                            }

                            color.activo =
                                !color.activo;

                            elemento.classList.toggle(
                                "activo",
                                color.activo
                            );

                            elemento.classList.toggle(
                                "desactivado",
                                !color.activo
                            );

                            const estado =
                                elemento.querySelector(
                                    ".admin-color-estado"
                                );

                            if (estado) {

                                estado.textContent =
                                    color.activo
                                        ? "Activo"
                                        : "Desactivado";

                            }

                        } catch (error) {

                            console.error(
                                "Error actualizando color:",
                                error
                            );

                            mostrarToast(
            "No se pudo actualizar el color.",
            "error"
        );

                        }

                    }
                );

                contenedor.appendChild(
                    elemento
                );

            }
        );

}


// =====================================================
// PALETA
// =====================================================

async function cargarPaletaDesdeSupabase() {

    const {
        data,
        error
    } =
        await supabaseClient
            .from(
                "colores"
            )
            .select("*")
            .order(
                "nombre"
            );

    if (
        error
    ) {

        throw error;

    }

    return data || [];

}


async function abrirPaleta(
    callback
) {

    accionColor =
        callback;

    paleta.innerHTML =
        "";

    try {

        const colores =
            await cargarPaletaDesdeSupabase();

        colores.forEach(
            color => {

                const boton =
                    document.createElement(
                        "button"
                    );

                boton.type =
                    "button";

                boton.className =
                    "paleta-color";

                boton.style.backgroundColor =
                    color.codigo;

                boton.title =
                    color.nombre;

                boton.addEventListener(
                    "click",
                    () => {

                        accionColor({

                            id:
                                color.id,

                            nombre:
                                color.nombre,

                            codigo:
                                color.codigo,

                            activo:
                                color.activo,

                            supabaseId:
                                color.id

                        });

                        cerrarModal();

                    }
                );

                paleta.appendChild(
                    boton
                );

            }
        );

        modalColor.classList.remove(
            "oculto"
        );

    } catch (error) {

        console.error(
            "Error cargando paleta:",
            error
        );

        mostrarToast(
            "No se pudieron cargar los colores.",
            "error"
        );

    }

}


function cerrarModal() {

    if (modalColor) {

        modalColor.classList.add(
            "oculto"
        );

    }

}


const cerrarModalColor =
    document.querySelector(
        "#cerrar-modal"
    );

if (cerrarModalColor) {

    cerrarModalColor.addEventListener(
        "click",
        cerrarModal
    );

}


// =====================================================
// COLORES EXCLUSIVOS
// =====================================================

function mostrarColoresEditor() {

    const contenedor =
        document.querySelector(
            "#colores-editor"
        );

    if (!contenedor) {

        return;

    }

    contenedor.innerHTML =
        "";

    if (!coloresEditor.length) {

        contenedor.innerHTML = `

            <span class="ayuda">

                No hay colores exclusivos
                para este modelo.

            </span>

        `;

        return;

    }

    coloresEditor.forEach(
        (
            color,
            indice
        ) => {

            const elemento =
                document.createElement(
                    "div"
                );

            elemento.className =
                "color-editor";

            elemento.innerHTML = `

                <span
                    class="color-preview"
                    style="background:${color.codigo}"
                ></span>

                <span class="color-nombre">
                    ${color.nombre}
                </span>

                <span class="color-tipo">
                    Exclusivo
                </span>

                <button
                    type="button"
                    class="eliminar-color"
                >
                    ×
                </button>

            `;

            elemento
                .querySelector(
                    ".eliminar-color"
                )
                .addEventListener(
                    "click",
                    () => {

                        coloresEditor.splice(
                            indice,
                            1
                        );

                        mostrarColoresEditor();

                    }
                );

            contenedor.appendChild(
                elemento
            );

        }
    );

}


const agregarColor =
    document.querySelector(
        "#agregar-color"
    );

if (agregarColor) {

    agregarColor.addEventListener(
        "click",
        () => {

            abrirPaleta(
                color => {

                    if (
                        !coloresEditor.some(
                            item =>
                                item.supabaseId ===
                                color.supabaseId
                        )
                    ) {

                        coloresEditor.push(
                            color
                        );

                    }

                    mostrarColoresEditor();

                }
            );

        }
    );

}


// =====================================================
// COLOR UNIVERSAL
// =====================================================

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
// COLOR PERSONALIZADO DESDE MODAL
// =====================================================

const crearColor =
    document.querySelector(
        "#crear-color"
    );

if (crearColor) {

    crearColor.addEventListener(
        "click",
        async () => {

            const nombre =
                document.querySelector(
                    "#nuevo-color-nombre"
                )
                .value
                .trim();

            const codigo =
                document.querySelector(
                    "#nuevo-color-hex"
                )
                .value
                .trim();

            if (!nombre) {

                mostrarToast(
            "Escribe el nombre del color.",
            "advertencia"
        );

                return;

            }

            if (
                !/^#[0-9a-fA-F]{6}$/.test(
                    codigo
                )
            ) {

                mostrarToast(
            "El código HEX debe tener el formato #000000.",
            "advertencia"
        );

                return;

            }

            try {

                const {
                    data,
                    error
                } =
                    await supabaseClient
                        .from(
                            "colores"
                        )
                        .insert({

                            nombre,

                            codigo,

                            es_universal:
                                false,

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

                if (
                    accionColor
                ) {

                    accionColor({

                        id:
                            data.id,

                        supabaseId:
                            data.id,

                        nombre:
                            data.nombre,

                        codigo:
                            data.codigo,

                        activo:
                            true

                    });

                }

                document.querySelector(
                    "#nuevo-color-nombre"
                ).value =
                    "";

                document.querySelector(
                    "#nuevo-color-hex"
                ).value =
                    "";

                cerrarModal();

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

    await cargarCategoriasAdmin();

    await cargarProductosAdmin();

    await cargarColoresAdmin();

    actualizarSelectorCategorias();

    actualizarMedidas();

    actualizarPreciosPorPeso();

}


iniciarAdmin();