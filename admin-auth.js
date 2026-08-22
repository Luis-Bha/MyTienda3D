// =====================================================
// MiTienda3D - ADMIN AUTH
// =====================================================

const authOverlay = document.createElement("div");

authOverlay.id = "admin-auth-overlay";

authOverlay.innerHTML = `

    <div class="admin-auth-card">

        <div class="admin-auth-logo">
            MiTienda<span>3D</span>
        </div>

        <p class="admin-auth-etiqueta">
            ADMINISTRACIÓN
        </p>

        <h1>
            Acceso privado
        </h1>

        <p class="admin-auth-descripcion">
            Inicia sesión para acceder al panel de administración.
        </p>

        <div
            id="admin-auth-error"
            class="admin-auth-error oculto"
        ></div>

        <form id="admin-auth-form">

            <div class="admin-auth-campo">

                <label for="admin-auth-email">
                    Correo electrónico
                </label>

                <input
                    id="admin-auth-email"
                    type="email"
                    autocomplete="email"
                    required
                >

            </div>

            <div class="admin-auth-campo">

                <label for="admin-auth-password">
                    Contraseña
                </label>

                <input
                    id="admin-auth-password"
                    type="password"
                    autocomplete="current-password"
                    required
                >

            </div>

            <button
                id="admin-auth-submit"
                class="admin-auth-boton"
                type="submit"
            >
                Entrar al panel
            </button>

        </form>

    </div>

`;

document.body.appendChild(authOverlay);


// =====================================================
// ESTILOS
// =====================================================

const estilos = document.createElement("style");

estilos.textContent = `

    #admin-auth-overlay {

        position: fixed;
        inset: 0;
        z-index: 999999;

        display: flex;
        align-items: center;
        justify-content: center;

        padding: 20px;

        background:
            linear-gradient(
                135deg,
                #f7f7f7,
                #ffffff
            );

    }

    #admin-auth-overlay.oculto {
        display: none !important;
    }

    .admin-auth-card {

        width: min(420px, 100%);

        padding: 35px;

        border: 1px solid #e7e7e7;

        border-radius: 22px;

        background: #ffffff;

        box-shadow:
            0 20px 60px
            rgba(0,0,0,.08);

    }

    .admin-auth-logo {

        margin-bottom: 30px;

        font-size: 24px;

        font-weight: 800;

    }

    .admin-auth-logo span {
        color: #777777;
    }

    .admin-auth-etiqueta {

        margin-bottom: 8px;

        color: #888888;

        font-size: 10px;

        font-weight: 800;

        letter-spacing: 2px;

    }

    .admin-auth-card h1 {

        margin-bottom: 8px;

        font-size: 30px;

        letter-spacing: -1px;

    }

    .admin-auth-descripcion {

        margin-bottom: 25px;

        color: #777777;

        font-size: 13px;

    }

    .admin-auth-campo {

        margin-bottom: 16px;

    }

    .admin-auth-campo label {

        display: block;

        margin-bottom: 7px;

        color: #555555;

        font-size: 12px;

        font-weight: 600;

    }

    .admin-auth-campo input {

        width: 100%;

        padding: 13px 14px;

        border: 1px solid #dddddd;

        border-radius: 10px;

        outline: none;

        background: white;

        color: #171717;

        font-size: 14px;

    }

    .admin-auth-campo input:focus {

        border-color: #999999;

        box-shadow:
            0 0 0 3px
            rgba(0,0,0,.05);

    }

    .admin-auth-boton {

        width: 100%;

        min-height: 50px;

        margin-top: 8px;

        border: none;

        border-radius: 11px;

        background: #171717;

        color: white;

        font-size: 14px;

        font-weight: 700;

        cursor: pointer;

    }

    .admin-auth-boton:hover {
        background: #333333;
    }

    .admin-auth-boton:disabled {

        opacity: .55;

        cursor: wait;

    }

    .admin-auth-error {

        margin-bottom: 15px;

        padding: 11px 12px;

        border: 1px solid #fecaca;

        border-radius: 9px;

        background: #fff1f2;

        color: #b91c1c;

        font-size: 12px;

    }

    .admin-auth-error.oculto {
        display: none;
    }

`;

document.head.appendChild(
    estilos
);


// =====================================================
// UTILIDADES
// =====================================================

function mostrarErrorAuth(
    mensaje
) {

    const error =
        document.querySelector(
            "#admin-auth-error"
        );

    if (!error) {
        return;
    }

    error.textContent =
        mensaje;

    error.classList.remove(
        "oculto"
    );

}


function ocultarErrorAuth() {

    const error =
        document.querySelector(
            "#admin-auth-error"
        );

    if (!error) {
        return;
    }

    error.textContent =
        "";

    error.classList.add(
        "oculto"
    );

}


// =====================================================
// COMPROBAR ADMIN
// =====================================================

async function comprobarAdmin() {

    const {
        data,
        error
    } =
        await supabaseClient
            .rpc(
                "is_admin"
            );

    if (
        error
    ) {

        console.error(
            "Error comprobando administrador:",
            error
        );

        throw error;

    }

    return data === true;

}


// =====================================================
// CARGAR PANEL
// =====================================================

function cargarPanelAdmin() {

    authOverlay.classList.add(
        "oculto"
    );

    const script =
        document.createElement(
            "script"
        );

    script.src =
        "admin.js";

    script.onerror =
        () => {

            authOverlay.classList.remove(
                "oculto"
            );

            mostrarErrorAuth(
                "No se pudo cargar el panel de administración."
            );

        };

    document.body.appendChild(
        script
    );

}


// =====================================================
// SESIÓN EXISTENTE
// =====================================================

async function comprobarSesionExistente() {

    const {
        data,
        error
    } =
        await supabaseClient
            .auth
            .getUser();

    if (
        error ||
        !data?.user
    ) {

        return false;

    }

    return (
        await comprobarAdmin()
    );

}


// =====================================================
// LOGIN
// =====================================================

const formularioAuth =
    document.querySelector(
        "#admin-auth-form"
    );

const botonAuth =
    document.querySelector(
        "#admin-auth-submit"
    );


if (!formularioAuth) {

    console.error(
        "No se encontró el formulario de autenticación del administrador."
    );

} else {

    formularioAuth.addEventListener(
        "submit",
        async event => {

            event.preventDefault();

            ocultarErrorAuth();

            const email =
                document.querySelector(
                    "#admin-auth-email"
                )
                .value
                .trim();

            const password =
                document.querySelector(
                    "#admin-auth-password"
                )
                .value;

            botonAuth.disabled =
                true;

            botonAuth.textContent =
                "Comprobando...";

            try {

                const {
                    error
                } =
                    await supabaseClient
                        .auth
                        .signInWithPassword({

                            email,

                            password

                        });

                if (
                    error
                ) {

                    throw error;

                }

                const esAdmin =
                    await comprobarAdmin();

                if (
                    !esAdmin
                ) {

                    await supabaseClient
                        .auth
                        .signOut();

                    throw new Error(
                        "Esta cuenta no tiene permisos de administrador."
                    );

                }

                cargarPanelAdmin();

            } catch (
                error
            ) {

                console.error(
                    "Error iniciando sesión:",
                    error
                );

                mostrarErrorAuth(
                    error.message ||
                    "No se pudo iniciar sesión."
                );

                botonAuth.disabled =
                    false;

                botonAuth.textContent =
                    "Entrar al panel";

            }

        }
    );

}


// =====================================================
// INICIO
// =====================================================

(async function iniciarAuthAdmin() {

    try {

        const esAdmin =
            await comprobarSesionExistente();

        if (
            esAdmin
        ) {

            cargarPanelAdmin();

        }

    } catch (
        error
    ) {

        console.error(
            "Error comprobando sesión:",
            error
        );

    }

})();