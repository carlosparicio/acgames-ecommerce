class Cabecera extends HTMLElement {
    connectedCallback() {
        this.renderizar();

        window.addEventListener('usuarioActualizado', () => {
            this.renderizar();
        });
    }

    renderizar() {
        const usuario = this.obtenerUsuario();

        const textoUsuario = usuario
            ? usuario.nombre
            : 'Usuario';

        this.innerHTML = `
            <nav class="navbar navbar-expand-lg navbar-dark">
                <div class="container-fluid">
                    <a class="navbar-brand" href="index.html">
                        <span class="brand-red">A</span><span class="brand-red">C</span>Games.com
                    </a>

                    <button class="navbar-toggler" type="button" data-bs-toggle="collapse"
                        data-bs-target="#menuPrincipal" aria-controls="menuPrincipal"
                        aria-expanded="false" aria-label="Abrir menú">
                        <span class="navbar-toggler-icon"></span>
                    </button>

                    <div class="collapse navbar-collapse" id="menuPrincipal">
                        <ul class="navbar-nav me-auto">
                            <li class="nav-item">
                                <a class="nav-link" href="index.html">Inicio</a>
                            </li>

                            <li class="nav-item">
                                <a class="nav-link" href="empresa.html">Empresa</a>
                            </li>

                            <li class="nav-item">
                                <a class="nav-link" href="contacto.html">Contacto</a>
                            </li>

                            <li class="nav-item">
                                <a class="nav-link" href="productos.html">Productos</a>
                            </li>

                            <li class="nav-item">
                                <a class="nav-link" href="carrito.html">Carrito</a>
                            </li>
                        </ul>

                        <div class="translate-box mx-lg-3 my-3 my-lg-0">
                            <label for="ac-select-idioma" class="translate-label">Idioma</label>

                            <select id="ac-select-idioma" class="translate-select" aria-label="Seleccionar idioma">
                                <option value="es">ES</option>
                                <option value="en">EN</option>
                                <option value="fr">FR</option>
                                <option value="it">IT</option>
                                <option value="de">DE</option>
                            </select>

                            <div id="google_translate_element"></div>
                        </div>

                        <ul class="navbar-nav ms-auto">
                            <li class="nav-item dropdown">
                                <a class="nav-link dropdown-toggle" href="#" id="menuUsuario" role="button"
                                    data-bs-toggle="dropdown" aria-expanded="false">
                                    ${this.escaparHTML(textoUsuario)}
                                </a>

                                <ul class="dropdown-menu dropdown-menu-end" aria-labelledby="menuUsuario">
                                    ${
                                        usuario
                                            ? `
                                                <li>
                                                    <a class="dropdown-item" href="usuario.html">Mi cuenta</a>
                                                </li>
                                                <li>
                                                    <button type="button" class="dropdown-item" id="cerrar-sesion-cabecera">
                                                        Cerrar sesión
                                                    </button>
                                                </li>
                                              `
                                            : `
                                                <li>
                                                    <a class="dropdown-item" href="usuario.html">Iniciar sesión / Registrarme</a>
                                                </li>
                                              `
                                    }
                                </ul>
                            </li>
                        </ul>
                    </div>
                </div>
            </nav>
        `;

        const botonCerrarSesion = this.querySelector('#cerrar-sesion-cabecera');

        if (botonCerrarSesion) {
            botonCerrarSesion.addEventListener('click', function () {
                localStorage.removeItem('usuario');
                document.cookie = 'tokenJWT=; path=/; max-age=0; SameSite=Lax';

                window.dispatchEvent(new Event('usuarioActualizado'));

                window.location.href = 'usuario.html';
            });
        }
    }

    escaparHTML(valor) {
        return String(valor ?? '')
            .replaceAll('&', '&amp;')
            .replaceAll('<', '&lt;')
            .replaceAll('>', '&gt;')
            .replaceAll('"', '&quot;')
            .replaceAll("'", '&#039;');
    }

    obtenerUsuario() {
        const usuarioGuardado = localStorage.getItem('usuario');

        if (!usuarioGuardado) {
            return null;
        }

        try {
            return JSON.parse(usuarioGuardado);
        } catch (error) {
            localStorage.removeItem('usuario');
            return null;
        }
    }
}

customElements.define('mi-cabecera', Cabecera);