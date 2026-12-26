// =====================================================
// MiTienda3D - SCRIPT.JS
// =====================================================


// =====================================================
// CONFIGURACIÓN
// =====================================================

const STORAGE_PRODUCTOS =
    "productos3D";

const STORAGE_CONFIG =
    "configuracion3D";

const STORAGE_CATEGORIAS =
    "categorias3D";


const CONFIG_DEFAULT = {

    limites: {

        x: 18,

        y: 18,

        z: 18

    },

    tiendaActiva:
        true

};


// =====================================================
// ESTADO
// =====================================================

let configuracion =
    structuredClone(
        CONFIG_DEFAULT
    );

let productos =
    {};

let categorias =
    [];

let productoActual =
    null;

let tamanoActual =
    "mediano";

let cantidadActual =
    1;

let precioActual =
    0;

let colorActual =
    null;

let categoriaSeleccionada =
    "todos";


// =====================================================
// ELEMENTOS
// =====================================================

const modelosSection =
    document.querySelector(
        "#modelos"
    );

const productosContainer =
    document.querySelector(
        ".productos"
    );

const filtroCategorias =
    document.querySelector(
        "#filtro-categorias"
    );

const detalleSection =
    document.querySelector(
        "#detalle-producto"
    );

const botonVolver =
    document.querySelector(
        "#volver-modelos"
    );

const detalleNombre =
    document.querySelector(
        "#detalle-nombre"
    );

const detalleDescripcion =
    document.querySelector(
        "#detalle-descripcion"
    );

const detallePrecio =
    document.querySelector(
        "#detalle-precio"
    );

const detalleMedidas =
    document.querySelector(
        "#detalle-medidas"
    );

const detalleModelo =
    document.querySelector(
        "#detalle-modelo"
    );

const detalleImagenContenedor =
    document.querySelector(
        "#detalle-imagen"
    );

const detalleMiniaturas =
    document.querySelector(
        "#detalle-miniaturas"
    );

const detalleTamanos =
    document.querySelector(
        "#detalle-tamanos"
    );

const detalleColores =
    document.querySelector(
        "#detalle-colores"
    );

const detalleColorNombre =
    document.querySelector(
        "#detalle-color-nombre"
    );

const detalleCategoria =
    document.querySelector(
        "#detalle-categoria"
    );

const detallePersonalizable =
    document.querySelector(
        "#detalle-personalizable"
    );

const cantidadElemento =
    document.querySelector(
        "#cantidad"
    );

const botonCantidadMenos =
    document.querySelector(
        "#cantidad-menos"
    );

const botonCantidadMas =
    document.querySelector(
        "#cantidad-mas"
    );

const detalleSubtotal =
    document.querySelector(
        "#detalle-subtotal"
    );

const botonComprar =
    document.querySelector(
        "#boton-comprar"
    );


// =====================================================
// NAVEGACIÓN
// =====================================================

const enlaceInicio =
    document.querySelector(
        'nav a[href="#inicio"]'
    );

const enlaceModelos =
    document.querySelector(
        'nav a[href="#modelos"]'
    );

const enlacePersonalizado =
    document.querySelector(
        'nav a[href="#personalizado"]'
    );

const heroSection =
    document.querySelector(
        "#inicio"
    );

const servicioSection =
    document.querySelector(
        "#servicio-cliente"
    );

const enlaceAyuda =
    document.querySelector(
        'nav a[href="#servicio-cliente"]'
    );


// =====================================================
// MOSTRAR / OCULTAR SECCIONES AL VER UN PRODUCTO
// =====================================================

function ocultarSeccionesFueraDelDetalle() {

    if (heroSection) {
        heroSection.style.display = "none";
    }

    if (servicioSection) {
        servicioSection.style.display = "none";
    }

}

function restaurarSeccionesFueraDelDetalle() {

    if (heroSection) {
        heroSection.style.display = "";
    }

    if (servicioSection) {
        servicioSection.style.display = "";
    }

}


// =====================================================
// UTILIDADES
// =====================================================

function redondear(
    numero
) {

    return Math.round(
        Number(numero) * 10
    ) / 10;

}


function formatoPrecio(
    numero
) {

    const valor =
        Number(numero);

    if (
        !Number.isFinite(
            valor
        )
    ) {

        return "0";

    }

    return valor.toLocaleString(
        "es-MX",
        {
            minimumFractionDigits:
                Number.isInteger(valor)
                    ? 0
                    : 2,

            maximumFractionDigits:
                2
        }
    );

}


// =====================================================
// TAMAÑOS
// =====================================================

const TAMANOS = {

    pequeno: {

        nombre:
            "Pequeño",

        porcentaje:
            50,

        factor:
            0.5

    },

    mediano: {

        nombre:
            "Mediano",

        porcentaje:
            100,

        factor:
            1

    },

    grande: {

        nombre:
            "Grande",

        porcentaje:
            150,

        factor:
            1.5

    }

};


// =====================================================
// CONFIGURACIÓN LOCAL
// =====================================================

function cargarConfiguracionLocal() {

    const guardada =
        localStorage.getItem(
            STORAGE_CONFIG
        );

    if (!guardada) {

        return structuredClone(
            CONFIG_DEFAULT
        );

    }

    try {

        const datos =
            JSON.parse(
                guardada
            );

        // Dato antiguo que ya no es público.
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


// =====================================================
// CATEGORÍAS
// =====================================================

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


async function cargarCategoriasPublicas() {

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

        return true;

    } catch (error) {

        console.error(
            "Error cargando categorías:",
            error
        );

        categorias =
            cargarCategoriasLocal();

        return false;

    }

}


// =====================================================
// CONFIGURACIÓN DESDE SUPABASE
// =====================================================

async function cargarConfiguracionPublica() {

    try {

        const datos =
            await cargarConfiguracionSupabase();

        if (!datos) {

            configuracion =
                cargarConfiguracionLocal();

            return false;

        }

        const convertida =
            convertirConfiguracionSupabase(
                datos
            );

        if (
            convertida
        ) {

            configuracion = {

                ...configuracion,

                ...convertida

            };

            localStorage.setItem(
                STORAGE_CONFIG,
                JSON.stringify(
                    configuracion
                )
            );

            aplicarEstadoTienda();

        }

        return true;

    } catch (error) {

        console.error(
            "Error cargando configuración:",
            error
        );

        configuracion =
            cargarConfiguracionLocal();

        return false;

    }

}


// =====================================================
// PRODUCTOS
// =====================================================

function convertirProductoPublico(
    producto
) {

    const resultado = {

        ...producto

    };


    resultado.id =
        resultado.id ||
        resultado.local_id ||
        crypto.randomUUID();


    resultado.supabaseId =
        resultado.supabaseId ||
        resultado.id;


    resultado.nombre =
        resultado.nombre ||
        "Producto";


    resultado.descripcion =
        resultado.descripcion ||
        "";


    resultado.emoji =
        resultado.emoji ||
        "📦";


    resultado.activo =
        resultado.activo !== false;


    resultado.categoriaIds =
        Array.isArray(
            resultado.categoriaIds
        )
            ? resultado.categoriaIds
            : [];


    resultado.personalizable =
        resultado.personalizable === true;


    resultado.medidasBase =
        resultado.medidasBase || {

            x: 10,

            y: 10,

            z: 10

        };


    resultado.precios =
        resultado.precios || {

            pequeno: 0,

            mediano: 0,

            grande: 0

        };


    resultado.pesos =
        resultado.pesos || {

            pequeno: 0,

            mediano: 0,

            grande: 0

        };


    resultado.imagenes =
        Array.isArray(
            resultado.imagenes
        )
            ? resultado.imagenes
            : [];


    resultado.preciosMayoreo =
        normalizarPreciosMayoreo(
            resultado.preciosMayoreo
        );


    return resultado;

}


async function cargarProductosPublicos() {

    try {

        const datos =
            await cargarProductosSupabase();

        if (
            !Array.isArray(
                datos
            )
        ) {

            throw new Error(
                "Supabase no devolvió una lista de productos."
            );

        }

        productos =
            convertirProductosSupabase(
                datos
            );


        Object.keys(
            productos
        )
        .forEach(
            id => {

                productos[id] =
                    convertirProductoPublico(
                        productos[id]
                    );

            }
        );


        localStorage.setItem(
            STORAGE_PRODUCTOS,
            JSON.stringify(
                productos
            )
        );


        return true;

    } catch (error) {

        console.error(
            "Error cargando productos desde Supabase:",
            error
        );


        try {

            const guardados =
                localStorage.getItem(
                    STORAGE_PRODUCTOS
                );


            if (guardados) {

                const datos =
                    JSON.parse(
                        guardados
                    );


                if (
                    datos &&
                    typeof datos ===
                    "object"
                ) {

                    productos =
                        datos;


                    Object.keys(
                        productos
                    )
                    .forEach(
                        id => {

                            productos[id] =
                                convertirProductoPublico(
                                    productos[id]
                                );

                        }
                    );

                }

            }

        } catch (
            errorLocal
        ) {

            console.error(
                "Error cargando respaldo local:",
                errorLocal
            );

            productos =
                {};

        }

        return false;

    }

}


// =====================================================
// COLORES
// =====================================================

async function cargarColoresPublicos() {

    try {

        const datos =
            await cargarColoresSupabase();

        if (
            !Array.isArray(
                datos
            )
        ) {

            return false;

        }

        configuracion.coloresUniversales =
            convertirColoresSupabase(
                datos
            );


        const configuracionGuardada = {

            ...configuracion

        };


        localStorage.setItem(
            STORAGE_CONFIG,
            JSON.stringify(
                configuracionGuardada
            )
        );


        return true;

    } catch (error) {

        console.error(
            "Error cargando colores:",
            error
        );

        return false;

    }

}


// =====================================================
// MEDIDAS
// =====================================================

function obtenerMedidas(
    producto,
    tamano
) {

    const datosTamano =
        producto
            ?.precios
            ? null
            : null;

    const factor =
        TAMANOS[tamano]?.factor ||
        1;


    return {

        x:
            redondear(
                Number(
                    producto
                        ?.medidasBase
                        ?.x
                ) *
                factor
            ),

        y:
            redondear(
                Number(
                    producto
                        ?.medidasBase
                        ?.y
                ) *
                factor
            ),

        z:
            redondear(
                Number(
                    producto
                        ?.medidasBase
                        ?.z
                ) *
                factor
            )

    };

}


function medidasTexto(
    medidas
) {

    return `${Number(
        medidas.x
    ).toFixed(
        1
    )} × ${Number(
        medidas.y
    ).toFixed(
        1
    )} × ${Number(
        medidas.z
    ).toFixed(
        1
    )} cm`;

}


// =====================================================
// LÍMITES
// =====================================================

function comprobarLimite(
    medidas
) {

    return (

        medidas.x <=
        Number(
            configuracion
                ?.limites
                ?.x
        ) &&

        medidas.y <=
        Number(
            configuracion
                ?.limites
                ?.y
        ) &&

        medidas.z <=
        Number(
            configuracion
                ?.limites
                ?.z
        )

    );

}


// =====================================================
// CATEGORÍAS — INTERFAZ
// =====================================================

function obtenerCategoriaPorId(
    id
) {

    return categorias.find(
        categoria =>
            String(
                categoria.id
            ) ===
            String(
                id
            )
    );

}


function obtenerNombreCategoria(
    id
) {

    const categoria =
        obtenerCategoriaPorId(
            id
        );

    return categoria
        ? categoria.nombre
        : "";

}


function obtenerNombresCategorias(
    ids
) {

    if (
        !Array.isArray(
            ids
        )
    ) {

        return "";

    }

    return ids
        .map(
            id =>
                obtenerNombreCategoria(
                    id
                )
        )
        .filter(
            Boolean
        )
        .join(
            ", "
        );

}


function mostrarFiltroCategorias() {

    if (
        !filtroCategorias
    ) {

        return;

    }

    filtroCategorias.innerHTML =
        "";


    const botonTodos =
        document.createElement(
            "button"
        );


    botonTodos.type =
        "button";


    botonTodos.className =
        "filtro-categoria";


    botonTodos.dataset.categoria =
        "todos";


    botonTodos.textContent =
        "Todos";


    botonTodos.addEventListener(
        "click",
        () => {

            categoriaSeleccionada =
                "todos";

            actualizarBotonesFiltro();

            mostrarProductos();

        }
    );


    filtroCategorias.appendChild(
        botonTodos
    );


    categorias.forEach(
        categoria => {

            const boton =
                document.createElement(
                    "button"
                );


            boton.type =
                "button";


            boton.className =
                "filtro-categoria";


            boton.dataset.categoria =
                categoria.id;


            boton.textContent =
                categoria.nombre;


            boton.addEventListener(
                "click",
                () => {

                    categoriaSeleccionada =
                        categoria.id;


                    actualizarBotonesFiltro();


                    mostrarProductos();

                }
            );


            filtroCategorias.appendChild(
                boton
            );

        }
    );


    actualizarBotonesFiltro();

}


function actualizarBotonesFiltro() {

    document
        .querySelectorAll(
            ".filtro-categoria"
        )
        .forEach(
            boton => {

                boton.classList.toggle(

                    "activo",

                    String(
                        boton.dataset.categoria
                    ) ===
                    String(
                        categoriaSeleccionada
                    )

                );

            }
        );

}


// =====================================================
// PRODUCTOS VISIBLES
// =====================================================

function obtenerProductosVisibles() {

    return Object.values(
        productos
    )
    .filter(
        producto =>
            producto.activo !== false
    )
    .filter(
        producto => {

            if (
                categoriaSeleccionada ===
                "todos"
            ) {

                return true;

            }


            return (
                producto.categoriaIds ||
                []
            )
            .map(
                id =>
                    String(
                        id
                    )
            )
            .includes(
                String(
                    categoriaSeleccionada
                )
            );

        }
    );

}


// =====================================================
// COLORES DISPONIBLES
// =====================================================

function obtenerColoresDisponibles() {

    return (
        configuracion
            .coloresUniversales ||
        []
    )
    .filter(
        color =>
            color.activo !== false
    );

}


// =====================================================
// MOSTRAR PRODUCTOS
// =====================================================

// Lista de precios por cantidad de un tamaño:
// [{ desde: 1, hasta: 4, precio: 100 }, { desde: 5, hasta: null, precio: 85 }]

function obtenerEscalas(
    producto,
    tamano
) {

    const escalas = [
        {
            desde:
                1,
            precio:
                Number(
                    producto
                        ?.precios
                        ?.[tamano]
                ) || 0
        },
        ...(
            producto
                ?.preciosMayoreo ||
            []
        )
        .map(
            bloque => ({
                desde:
                    bloque.desde,
                precio:
                    bloque.precios[tamano]
            })
        )
        .filter(
            escala =>
                escala.precio > 0
        )
    ];


    return escalas.map(
        (
            escala,
            indice
        ) => ({
            ...escala,
            hasta:
                escalas[indice + 1]
                    ? escalas[indice + 1].desde - 1
                    : null
        })
    );

}


function obtenerPrecioUnitario(
    producto,
    tamano,
    cantidad
) {

    return obtenerEscalas(
        producto,
        tamano
    )
    .findLast(
        escala =>
            cantidad >=
            escala.desde
    )
    ?.precio || 0;

}


// Etiqueta de la tarjeta del catálogo.

function obtenerTextoMayoreo(
    producto
) {

    const primero =
        producto
            ?.preciosMayoreo
            ?.[0];

    return primero
        ? `
            <span class="mayoreo-badge">
                Mayoreo desde ${primero.desde} piezas
            </span>
        `
        : "";

}


function mostrarMayoreo() {

    const contenedor =
        document.querySelector(
            "#detalle-mayoreo"
        );

    const lista =
        document.querySelector(
            "#detalle-mayoreo-lista"
        );

    if (
        !contenedor ||
        !lista
    ) {
        return;
    }


    const escalas =
        obtenerEscalas(
            productoActual,
            tamanoActual
        );


    contenedor.classList.toggle(
        "oculto",
        escalas.length < 2
    );

    lista.innerHTML =
        "";


    if (
        escalas.length < 2
    ) {
        return;
    }


    escalas.forEach(
        escala => {

            const activa =
                cantidadActual >= escala.desde &&
                (
                    !escala.hasta ||
                    cantidadActual <= escala.hasta
                );


            const fila =
                document.createElement(
                    "button"
                );

            fila.type =
                "button";

            fila.className =
                "mayoreo-escala";

            fila.classList.toggle(
                "activa",
                activa
            );

            fila.setAttribute(
                "aria-pressed",
                String(
                    activa
                )
            );


            let rango =
                `${escala.desde}-${escala.hasta} piezas`;

            if (
                !escala.hasta
            ) {

                rango =
                    `${escala.desde} o más piezas`;

            } else if (
                escala.hasta ===
                escala.desde
            ) {

                rango =
                    escala.desde === 1
                        ? "1 pieza"
                        : `${escala.desde} piezas`;

            }


            fila.innerHTML = `
                <span>
                    ${rango}
                </span>
                <strong>
                    $${formatoPrecio(escala.precio)} c/u
                </strong>
            `;


            // Al tocar un rango se selecciona su cantidad mínima.

            fila.addEventListener(
                "click",
                () => {

                    if (
                        activa
                    ) {
                        return;
                    }

                    cantidadActual =
                        escala.desde;

                    actualizarCantidad();

                }
            );


            lista.appendChild(
                fila
            );

        }
    );

}


function obtenerPrecioDesde(
    producto
) {

    const precios =
        [

            producto
                ?.precios
                ?.pequeno,

            producto
                ?.precios
                ?.mediano,

            producto
                ?.precios
                ?.grande

        ]
        .map(
            valor =>
                Number(
                    valor
                ) || 0
        )
        .filter(
            valor =>
                valor >
                0
        );

    if (
        !precios.length
    ) {

        return 0;

    }

    return Math.min(
        ...precios
    );

}


function mostrarProductos() {

    if (
        !productosContainer
    ) {

        return;

    }


    if (
        configuracion.tiendaActiva ===
        false
    ) {

        productosContainer.innerHTML =
            "";

        return;

    }


    mostrarFiltroCategorias();


    productosContainer.innerHTML =
        "";


    const lista =
        obtenerProductosVisibles();


    if (
        !lista.length
    ) {

        productosContainer.innerHTML = `

            <div class="sin-productos">

                <div class="sin-productos-icono">
                    📦
                </div>

                <h3>

                    ${
                        categoriaSeleccionada ===
                        "todos"

                            ? "No hay modelos disponibles todavía."

                            : "No hay modelos en esta categoría."

                    }

                </h3>

                ${
                    categoriaSeleccionada !==
                    "todos"

                        ? `

                            <button
                                type="button"
                                id="limpiar-filtro-categoria"
                                class="boton secundario"
                            >
                                Ver todos los modelos
                            </button>

                        `

                        : ""

                }

            </div>

        `;


        const limpiar =
            document.querySelector(
                "#limpiar-filtro-categoria"
            );


        if (
            limpiar
        ) {

            limpiar.addEventListener(
                "click",
                () => {

                    categoriaSeleccionada =
                        "todos";

                    mostrarProductos();

                }
            );

        }


        return;

    }


    lista.forEach(
        producto => {

            const tarjeta =
                document.createElement(
                    "article"
                );


            tarjeta.className =
                "producto";


            let imagenHTML;


            if (
                Array.isArray(
                    producto.imagenes
                ) &&
                producto.imagenes.length
            ) {

                imagenHTML = `

                    <img
                        src="${producto.imagenes[0]}"
                        alt="${producto.nombre}"
                        class="imagen-real"
                    >

                `;

            } else {

                imagenHTML = `

                    <div class="modelo-prueba">

                        ${
                            producto.emoji ||
                            "📦"
                        }

                    </div>

                `;

            }


            const categoria =
                obtenerNombresCategorias(
                    producto.categoriaIds
                );


            tarjeta.innerHTML = `

                <div class="imagen-producto">

                    ${imagenHTML}

                </div>


                <div class="informacion">

                    ${
                        categoria

                            ? `

                                <span class="producto-categoria">

                                    ${categoria}

                                </span>

                            `

                            : ""

                    }


                    <h3>
                        ${producto.nombre}
                    </h3>


                    ${
                        producto.personalizable

                            ? `

                                <span class="personalizable-badge">

                                    ✦ Modelo Personalizable
                                </span>
                            `
                            : ""
                    }


                    ${
                        obtenerTextoMayoreo(
                            producto
                        )
                    }


                    <p class="descripcion">

                        ${producto.descripcion}

                    </p>


                    <div class="producto-abajo">

                        <strong>

                            ${
                                producto.precioTexto

                                    ? producto.precioTexto

                                    : `Desde $${formatoPrecio(
                                        obtenerPrecioDesde(
                                            producto
                                        )
                                    )} MXN`

                            }

                        </strong>


                        <button
                            class="boton-modelo"
                            data-producto="${producto.id}"
                            type="button"
                        >

                            Ver modelo

                        </button>

                    </div>

                </div>

            `;


            productosContainer.appendChild(
                tarjeta
            );

        }
    );


    conectarBotonesModelo();

}


// =====================================================
// BOTONES MODELO
// =====================================================

function conectarBotonesModelo() {

    document
        .querySelectorAll(
            ".boton-modelo"
        )
        .forEach(
            boton => {

                boton.addEventListener(
                    "click",
                    event => {

                        event.preventDefault();

                        event.stopPropagation();


                        const id =
                            boton.dataset.producto;


                        if (
                            !id
                        ) {

                            return;

                        }


                        mostrarProducto(
                            id
                        );

                    }
                );

            }
        );

}


// =====================================================
// MOSTRAR PRODUCTO
// =====================================================

function mostrarProducto(
    id
) {

    const producto =
        productos[id];


    if (
        !producto
    ) {

        alert(
            "No se encontró este modelo."
        );

        return;

    }


    productoActual =
        producto;


    tamanoActual =
        "mediano";


    cantidadActual =
        1;


    precioActual =
        Number(
            producto
                ?.precios
                ?.mediano
        ) || 0;


    const colores =
        obtenerColoresDisponibles();


    colorActual =
        colores.length
            ? colores[0]
            : null;


    if (
        detalleNombre
    ) {

        detalleNombre.textContent =
            producto.nombre;

    }


    if (
        detalleDescripcion
    ) {

        detalleDescripcion.textContent =
            producto.descripcion;

    }


    if (
        detallePersonalizable
    ) {

        detallePersonalizable.classList.toggle(

            "oculto",

            producto.personalizable !==
            true

        );

    }


    if (
        detalleCategoria
    ) {

        const categoria =
            obtenerNombresCategorias(
                producto.categoriaIds
            );


        detalleCategoria.textContent =
            categoria;


        detalleCategoria.classList.toggle(
            "oculto",
            !categoria
        );

    }


    mostrarTamanos();

    mostrarColores();

    mostrarImagenes();

    actualizarProducto();


    if (
        modelosSection
    ) {

        modelosSection.style.display =
            "none";

    }


    ocultarSeccionesFueraDelDetalle();


    if (
        detalleSection
    ) {

        detalleSection.classList.add(
            "activo"
        );

    }


    window.scrollTo({

        top: 0,

        behavior:
            "smooth"

    });

}


// =====================================================
// TAMAÑOS
// =====================================================

function mostrarTamanos() {

    if (
        !detalleTamanos ||
        !productoActual
    ) {

        return;

    }


    detalleTamanos.innerHTML =
        "";


    const tamanosDisponibles =
        Object.entries(
            TAMANOS
        )
        .filter(
            ([id]) => {

                // "Mediano" siempre se muestra (es el tamaño base).
                // "Pequeño" y "Grande" solo se muestran si el
                // administrador les puso un precio mayor a 0.

                if (
                    id ===
                    "mediano"
                ) {

                    return true;

                }

                return (
                    Number(
                        productoActual
                            ?.precios
                            ?.[id]
                    ) || 0
                ) > 0;

            }
        );


    // Si el único tamaño disponible es "Mediano", no tiene
    // caso mostrar un selector: se muestra como predeterminado.

    if (
        tamanosDisponibles.length <=
        1
    ) {

        tamanoActual =
            "mediano";

        const etiqueta =
            document.createElement(
                "div"
            );

        etiqueta.className =
            "tamano-predeterminado";

        etiqueta.innerHTML = `

            <strong>
                Predeterminado
            </strong>

            <small>
                Tamaño único disponible
            </small>

        `;

        detalleTamanos.appendChild(
            etiqueta
        );

        return;

    }


    tamanosDisponibles
    .forEach(
        (
            [id, tamano]
        ) => {

            const medidas =
                obtenerMedidas(
                    productoActual,
                    id
                );


            const disponible =
                comprobarLimite(
                    medidas
                );


            const boton =
                document.createElement(
                    "button"
                );


            boton.type =
                "button";


            boton.className =
                "tamano";


            if (
                id ===
                tamanoActual
            ) {

                boton.classList.add(
                    "seleccionado"
                );

            }


            boton.innerHTML = `

                <strong>
                    ${
                        id === "mediano"
                            ? "Predeterminado"
                            : tamano.nombre
                    }
                </strong>

                <small>
                    ${tamano.porcentaje}%
                </small>

            `;


            if (
                !disponible
            ) {

                boton.style.opacity =
                    ".45";


                boton.title =
                    "Este tamaño supera el límite de impresión.";

            }


            boton.addEventListener(
                "click",
                () => {

                    if (
                        !disponible
                    ) {

                        alert(
                            "Este tamaño supera el límite de impresión."
                        );

                        return;

                    }


                    tamanoActual =
                        id;


                    mostrarTamanos();

                    actualizarProducto();

                }
            );


            detalleTamanos.appendChild(
                boton
            );

        }
    );

}


// =====================================================
// ACTUALIZAR PRODUCTO
// =====================================================

function actualizarProducto() {

    if (
        !productoActual
    ) {

        return;

    }


    const medidas =
        obtenerMedidas(
            productoActual,
            tamanoActual
        );




    if (
        detalleMedidas
    ) {

        detalleMedidas.textContent =
            medidasTexto(
                medidas
            );

    }


    actualizarCantidad();

}


// =====================================================
// COLORES
// =====================================================

function mostrarColores() {

    if (
        !detalleColores ||
        !productoActual
    ) {

        return;

    }


    detalleColores.innerHTML =
        "";


    const colores =
        obtenerColoresDisponibles();


    if (
        !colores.length
    ) {

        if (
            detalleColorNombre
        ) {

            detalleColorNombre.textContent =
                "Sin colores disponibles.";

        }

        return;

    }


    if (
        !colorActual ||
        !colores.some(
            color =>
                (
                    color.id ||
                    color.codigo
                ) ===
                (
                    colorActual.id ||
                    colorActual.codigo
                )
        )
    ) {

        colorActual =
            colores[0];

    }


    colores.forEach(
        color => {

            const boton =
                document.createElement(
                    "button"
                );


            boton.type =
                "button";


            boton.className =
                "color";


            boton.style.backgroundColor =
                color.codigo;


            boton.title =
                color.nombre;


            boton.setAttribute(
                "aria-label",
                color.nombre
            );


            if (
                colorActual &&
                (
                    colorActual.id ||
                    colorActual.codigo
                ) ===
                (
                    color.id ||
                    color.codigo
                )
            ) {

                boton.classList.add(
                    "seleccionado"
                );

            }


            boton.addEventListener(
                "click",
                () => {

                    colorActual =
                        color;


                    mostrarColores();

                }
            );


            detalleColores.appendChild(
                boton
            );

        }
    );


    if (
        detalleColorNombre
    ) {

        detalleColorNombre.textContent =
            colorActual
                ? colorActual.nombre
                : "-";

    }

}


// =====================================================
// IMÁGENES
// =====================================================

function mostrarImagenes() {

    if (
        !detalleMiniaturas ||
        !detalleModelo ||
        !productoActual
    ) {

        return;

    }


    detalleMiniaturas.innerHTML =
        "";


    const imagenes =
        Array.isArray(
            productoActual.imagenes
        )
            ? productoActual.imagenes
            : [];


    if (
        !imagenes.length
    ) {

        detalleModelo.textContent =
            productoActual.emoji ||
            "📦";


        return;

    }


    mostrarImagenPrincipal(
        0
    );


    imagenes.forEach(
        (
            imagen,
            indice
        ) => {

            const miniatura =
                document.createElement(
                    "button"
                );


            miniatura.type =
                "button";


            miniatura.className =
                "miniatura";


            if (
                indice ===
                0
            ) {

                miniatura.classList.add(
                    "seleccionada"
                );

            }


            miniatura.innerHTML = `

                <img
                    src="${imagen}"
                    alt="${productoActual.nombre}"
                >

            `;


            miniatura.addEventListener(
                "click",
                () => {

                    mostrarImagenPrincipal(
                        indice
                    );

                }
            );


            detalleMiniaturas.appendChild(
                miniatura
            );

        }
    );

}


// =====================================================
// IMAGEN AMPLIADA (LIGHTBOX)
// =====================================================

function abrirImagenAmpliada(
    src,
    alt
) {

    let overlay =
        document.querySelector(
            "#lightbox-imagen"
        );

    if (!overlay) {

        overlay =
            document.createElement(
                "div"
            );

        overlay.id =
            "lightbox-imagen";

        overlay.className =
            "lightbox-imagen";

        overlay.innerHTML = `

            <button
                type="button"
                class="lightbox-cerrar"
                aria-label="Cerrar"
            >
                ×
            </button>

            <img alt="">

        `;

        document.body.appendChild(
            overlay
        );

        overlay.addEventListener(
            "click",
            event => {

                if (
                    event.target ===
                        overlay ||
                    event.target.classList.contains(
                        "lightbox-cerrar"
                    )
                ) {

                    cerrarImagenAmpliada();

                }

            }
        );

        document.addEventListener(
            "keydown",
            event => {

                if (
                    event.key ===
                    "Escape"
                ) {

                    cerrarImagenAmpliada();

                }

            }
        );

    }

    const img =
        overlay.querySelector(
            "img"
        );

    img.src =
        src;

    img.alt =
        alt ||
        "";

    overlay.classList.add(
        "activo"
    );

    document.body.style.overflow =
        "hidden";

}


function cerrarImagenAmpliada() {

    const overlay =
        document.querySelector(
            "#lightbox-imagen"
        );

    if (overlay) {

        overlay.classList.remove(
            "activo"
        );

    }

    document.body.style.overflow =
        "";

}


if (
    detalleImagenContenedor
) {

    detalleImagenContenedor.addEventListener(
        "click",
        () => {

            const img =
                detalleModelo?.querySelector(
                    "img"
                );

            if (img) {

                abrirImagenAmpliada(
                    img.src,
                    img.alt
                );

            }

        }
    );

}


function mostrarImagenPrincipal(
    indice
) {

    if (
        !productoActual ||
        !detalleModelo
    ) {

        return;

    }


    const imagenes =
        productoActual.imagenes ||
        [];


    if (
        !imagenes.length ||
        !imagenes[indice]
    ) {

        return;

    }


    detalleModelo.innerHTML = `

        <img
            src="${imagenes[indice]}"
            alt="${productoActual.nombre}"
            class="detalle-imagen-real"
        >

    `;


    document
        .querySelectorAll(
            ".miniatura"
        )
        .forEach(
            (
                miniatura,
                indiceMiniatura
            ) => {

                miniatura.classList.toggle(

                    "seleccionada",

                    indiceMiniatura ===
                    indice

                );

            }
        );

}


// =====================================================
// CANTIDAD
// =====================================================

function actualizarCantidad() {

    if (
        cantidadElemento
    ) {

        cantidadElemento.textContent =
            cantidadActual;

    }


    precioActual =
        obtenerPrecioUnitario(
            productoActual,
            tamanoActual,
            cantidadActual
        );


    if (
        detallePrecio
    ) {

        detallePrecio.textContent =
            `$${formatoPrecio(
                precioActual
            )} MXN`;

    }


    mostrarMayoreo();


    const subtotal =
        precioActual *
        cantidadActual;


    if (
        detalleSubtotal
    ) {

        detalleSubtotal.textContent =
            `$${formatoPrecio(
                subtotal
            )} MXN`;

    }

}


if (
    botonCantidadMas
) {

    botonCantidadMas.addEventListener(
        "click",
        () => {

            cantidadActual++;

            actualizarCantidad();

        }
    );

}


if (
    botonCantidadMenos
) {

    botonCantidadMenos.addEventListener(
        "click",
        () => {

            if (
                cantidadActual <=
                1
            ) {

                return;

            }


            cantidadActual--;

            actualizarCantidad();

        }
    );

}


// =====================================================
// WHATSAPP
// =====================================================

if (
    botonComprar
) {

    botonComprar.addEventListener(
        "click",
        () => {

            if (
                !productoActual
            ) {

                return;

            }


            const nombre =
                productoActual.nombre;


            const tamano =
                TAMANOS[
                    tamanoActual
                ]?.nombre ||
                "Mediano";


            const color =
                colorActual?.nombre ||
                "Sin especificar";


            const cantidad =
                cantidadActual;


            const subtotal =
                precioActual *
                cantidad;


            const mensaje =
                `Hola, quiero preguntar sobre la disponibilidad de este modelo:\n\n` +
                `Modelo: ${nombre}\n` +
                `Tamaño: ${tamano}\n` +
                `Color: ${color}\n` +
                `Cantidad: ${cantidad}\n` +
                `Precio por pieza: $${formatoPrecio(precioActual)} MXN\n` +
                `Subtotal aproximado: $${formatoPrecio(subtotal)} MXN\n` +
                `Envío: A cotizar\n\n` +
                `¿Me podrían confirmar disponibilidad? Gracias.`;


            const url =
                `https://wa.me/528130911814?text=${encodeURIComponent(
                    mensaje
                )}`;


            window.open(
                url,
                "_blank"
            );

        }
    );

}


// =====================================================
// VOLVER A MODELOS
// =====================================================

function volverAModelos() {

    productoActual =
        null;


    mostrarProductos();


    if (
        detalleSection
    ) {

        detalleSection.classList.remove(
            "activo"
        );

    }


    restaurarSeccionesFueraDelDetalle();


    if (
        modelosSection
    ) {

        modelosSection.style.display =
            "";

        modelosSection.scrollIntoView({

            behavior:
                "smooth",

            block:
                "start"

        });

    }

}


if (
    botonVolver
) {

    botonVolver.addEventListener(
        "click",
        volverAModelos
    );

}


// =====================================================
// NAVBAR — MODELOS
// =====================================================

if (
    enlaceModelos
) {

    enlaceModelos.addEventListener(
        "click",
        event => {

            event.preventDefault();

            volverAModelos();

        }
    );

}


// =====================================================
// NAVBAR — INICIO
// =====================================================

if (
    enlaceInicio
) {

    enlaceInicio.addEventListener(
        "click",
        event => {

            event.preventDefault();


            if (
                detalleSection
            ) {

                detalleSection.classList.remove(
                    "activo"
                );

            }


            if (
                modelosSection
            ) {

                modelosSection.style.display =
                    "";

            }


            restaurarSeccionesFueraDelDetalle();


            document
                .querySelector(
                    "#inicio"
                )
                ?.scrollIntoView({

                    behavior:
                        "smooth",

                    block:
                        "start"

                });

        }
    );

}


// =====================================================
// NAVBAR — AYUDA
// =====================================================

if (
    enlaceAyuda
) {

    enlaceAyuda.addEventListener(
        "click",
        () => {

            if (
                detalleSection?.classList.contains(
                    "activo"
                )
            ) {

                detalleSection.classList.remove(
                    "activo"
                );

                if (modelosSection) {
                    modelosSection.style.display = "";
                }

                restaurarSeccionesFueraDelDetalle();

            }

        }
    );

}


// =====================================================
// NAVBAR — PERSONALIZADO
// =====================================================

if (
    enlacePersonalizado
) {

    enlacePersonalizado.addEventListener(
        "click",
        event => {

            event.preventDefault();


            if (
                detalleSection
            ) {

                detalleSection.classList.remove(
                    "activo"
                );

            }


            if (
                modelosSection
            ) {

                modelosSection.style.display =
                    "";

            }


            restaurarSeccionesFueraDelDetalle();


            document
                .querySelector(
                    "#personalizado"
                )
                ?.scrollIntoView({

                    behavior:
                        "smooth",

                    block:
                        "start"

                });

        }
    );

}


// =====================================================
// PERSONALIZADO
// =====================================================

const subirModelo =
    document.querySelector(
        "#subir-modelo"
    );


if (
    subirModelo
) {

    subirModelo.addEventListener(
        "click",
        () => {

            alert(
                "El sistema de modelos personalizados será añadido próximamente."
            );

        }
    );

}


const buscarModelo =
    document.querySelector(
        "#buscar-modelo"
    );


if (
    buscarModelo
) {

    buscarModelo.addEventListener(
        "click",
        () => {

            alert(
                "Aquí conectaremos posteriormente la búsqueda de modelos."
            );

        }
    );

}


// =====================================================
// ESCUCHAR CAMBIOS DE OTRA PESTAÑA
// =====================================================

window.addEventListener(
    "storage",
    event => {

        if (
            event.key ===
            STORAGE_CATEGORIAS
        ) {

            categorias =
                cargarCategoriasLocal();

            mostrarFiltroCategorias();

            mostrarProductos();

        }


        if (
            event.key ===
            STORAGE_PRODUCTOS
        ) {

            cargarProductosPublicos();

            mostrarProductos();

        }


        if (
            event.key ===
            STORAGE_CONFIG
        ) {

            configuracion =
                cargarConfiguracionLocal();

            aplicarEstadoTienda();

            mostrarProductos();

        }

    }
);


// =====================================================
// INICIAR
// =====================================================

// Muestra la tienda o la pantalla de fuera de servicio.

function aplicarEstadoTienda() {

    const suspendida =
        configuracion.tiendaActiva ===
        false;

    const antes =
        document.body.classList.contains(
            "tienda-suspendida"
        );

    document.body.classList.toggle(
        "tienda-suspendida",
        suspendida
    );

    if (
        suspendida &&
        !antes
    ) {

        cerrarImagenAmpliada();

        if (
            productosContainer
        ) {

            productosContainer.innerHTML =
                "";

        }

        window.scrollTo(
            0,
            0
        );

    }

}


// Detecta el cambio en páginas que ya estaban abiertas.

async function comprobarEstadoTienda() {

    if (
        document.hidden
    ) {
        return;
    }

    const antes =
        configuracion.tiendaActiva;

    await cargarConfiguracionPublica();

    if (
        antes === false &&
        configuracion.tiendaActiva !== false
    ) {

        await Promise.all([
            cargarCategoriasPublicas(),
            cargarProductosPublicos(),
            cargarColoresPublicos()
        ]);

        mostrarProductos();

    }

}


document.addEventListener(
    "visibilitychange",
    comprobarEstadoTienda
);

setInterval(
    comprobarEstadoTienda,
    60000
);


async function iniciarTienda() {

    configuracion =
        cargarConfiguracionLocal();

    aplicarEstadoTienda();


    categorias =
        cargarCategoriasLocal();


    mostrarFiltroCategorias();


    mostrarProductos();


    await Promise.all([

        cargarConfiguracionPublica(),

        cargarCategoriasPublicas(),

        cargarProductosPublicos(),

        cargarColoresPublicos()

    ]);


    mostrarFiltroCategorias();


    mostrarProductos();

}


iniciarTienda();