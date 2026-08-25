document.addEventListener('DOMContentLoaded', function () {
    const CLAVE_USUARIO = 'usuario';

    const zonaNoLogin = document.getElementById('zona-no-login');
    const zonaLogin = document.getElementById('zona-login');
    const formLogin = document.getElementById('form-login');
    const mensajeLogin = document.getElementById('mensaje-login');
    const botonCerrarSesion = document.getElementById('boton-cerrar-sesion');
    const formRegistro = document.getElementById('form-registro');
    const mensajeRegistro = document.getElementById('mensaje-registro');
    const mensajePedidos = document.getElementById('mensaje-pedidos');
    const tablaPedidos = document.getElementById('tabla-pedidos');
    const cuerpoPedidos = document.getElementById('cuerpo-pedidos');
    const detallePedido = document.getElementById('detalle-pedido');
    const tituloDetallePedido = document.getElementById('titulo-detalle-pedido');
    const cuerpoDetallePedido = document.getElementById('cuerpo-detalle-pedido');
    const botonEditarDatos = document.getElementById('boton-editar-datos');
    const botonGuardarDatos = document.getElementById('boton-guardar-datos');
    const botonCancelarEdicion = document.getElementById('boton-cancelar-edicion');
    const mensajeDatos = document.getElementById('mensaje-datos');
    const formClave = document.getElementById('form-clave');
    const mensajeClave = document.getElementById('mensaje-clave');
    const mensajePago = document.getElementById('mensaje-pago');
    const pagoForma = document.getElementById('pago-forma');
    const pagoTitular = document.getElementById('pago-titular');
    const pagoUltimos = document.getElementById('pago-ultimos');
    const pagoNumeroNuevo = document.getElementById('pago-numero-nuevo');
    const botonEditarPago = document.getElementById('boton-editar-pago');
    const botonGuardarPago = document.getElementById('boton-guardar-pago');
    const botonCancelarPago = document.getElementById('boton-cancelar-pago');

    const camposDatos = [
        'dato-nombre',
        'dato-apellidos',
        'dato-telefono',
        'dato-domicilio',
        'dato-poblacion',
        'dato-provincia',
        'dato-cp'
    ];

    let pedidoDetalleActual = null;
    let pedidosCargados = [];

    function cargarUsuario() {
        const usuarioGuardado = localStorage.getItem(CLAVE_USUARIO);

        if (!usuarioGuardado) {
            return null;
        }

        return JSON.parse(usuarioGuardado);
    }

    function escaparHTML(valor) {
        return String(valor ?? '')
            .replaceAll('&', '&amp;')
            .replaceAll('<', '&lt;')
            .replaceAll('>', '&gt;')
            .replaceAll('"', '&quot;')
            .replaceAll("'", '&#039;');
    }

    function obtenerCabecerasAutenticadas() {
        const usuario = cargarUsuario();

        if (!usuario || !usuario.token) {
            return {
                'Content-Type': 'application/x-www-form-urlencoded'
            };
        }

        return {
            'Content-Type': 'application/x-www-form-urlencoded',
            'Authorization': `Bearer ${usuario.token}`
        };
    }

    function guardarUsuario(usuario) {
        localStorage.setItem(CLAVE_USUARIO, JSON.stringify(usuario));

        if (usuario && usuario.token) {
            document.cookie = `tokenJWT=${usuario.token}; path=/; max-age=7200; SameSite=Lax`;
        }
    }

    function borrarUsuario() {
        localStorage.removeItem(CLAVE_USUARIO);
        document.cookie = 'tokenJWT=; path=/; max-age=0; SameSite=Lax';
    }

    function mostrarMensajeLogin(texto) {
        mensajeLogin.textContent = texto;
        mensajeLogin.style.display = 'block';
    }

    function ocultarMensajeLogin() {
        mensajeLogin.textContent = '';
        mensajeLogin.style.display = 'none';
    }

    function mostrarMensajeRegistro(texto, tipo = 'danger') {
        mensajeRegistro.className = `alert alert-${tipo}`;
        mensajeRegistro.textContent = texto;
        mensajeRegistro.style.display = 'block';
    }

    function ocultarMensajeRegistro() {
        mensajeRegistro.textContent = '';
        mensajeRegistro.style.display = 'none';
    }

    function pintarDatosUsuario(usuario) {
        document.getElementById('mensaje-bienvenida').textContent =
            `Bienvenido/a, ${usuario.nombre} ${usuario.apellidos}`;

        document.getElementById('dato-nombre').value = usuario.nombre || '';
        document.getElementById('dato-apellidos').value = usuario.apellidos || '';
        document.getElementById('dato-usuario').value = usuario.usuario || '';
        document.getElementById('dato-telefono').value = usuario.telefono || '';
        document.getElementById('dato-domicilio').value = usuario.domicilio || '';
        document.getElementById('dato-poblacion').value = usuario.poblacion || '';
        document.getElementById('dato-provincia').value = usuario.provincia || '';
        document.getElementById('dato-cp').value = usuario.cp || '';
    }

    function pintarDatosPago(usuario) {
        pagoForma.value = usuario.formaPagoPreferida || '';
        pagoTitular.value = usuario.titularPago || '';
        pagoUltimos.value = usuario.ultimosDigitosTarjeta || '';
        pagoNumeroNuevo.value = '';
    }

    function mostrarMensajePago(texto, tipo = 'success') {
        mensajePago.className = `alert alert-${tipo} mt-3`;
        mensajePago.textContent = texto;
        mensajePago.style.display = 'block';
    }

    function ocultarMensajePago() {
        mensajePago.textContent = '';
        mensajePago.style.display = 'none';
    }

    function activarEdicionPago() {
        ocultarMensajePago();

        pagoForma.removeAttribute('disabled');
        pagoTitular.removeAttribute('readonly');
        pagoNumeroNuevo.removeAttribute('readonly');

        botonEditarPago.style.display = 'none';
        botonGuardarPago.style.display = 'inline-block';
        botonCancelarPago.style.display = 'inline-block';

        actualizarEstadoCamposPago();
    }

    function desactivarEdicionPago() {
        pagoForma.setAttribute('disabled', 'disabled');
        pagoTitular.setAttribute('readonly', 'readonly');
        pagoUltimos.setAttribute('readonly', 'readonly');
        pagoNumeroNuevo.setAttribute('readonly', 'readonly');

        botonEditarPago.style.display = 'inline-block';
        botonGuardarPago.style.display = 'none';
        botonCancelarPago.style.display = 'none';
    }

    function actualizarEstadoCamposPago() {
        if (pagoForma.value === 'transferencia' || pagoForma.value === '') {
            pagoTitular.value = '';
            pagoUltimos.value = '';
            pagoNumeroNuevo.value = '';

            pagoTitular.setAttribute('readonly', 'readonly');
            pagoNumeroNuevo.setAttribute('readonly', 'readonly');
        } else {
            pagoTitular.removeAttribute('readonly');
            pagoNumeroNuevo.removeAttribute('readonly');
        }
    }

    function guardarDatosPago() {
        const usuario = cargarUsuario();

        if (!usuario) {
            alert('Debes iniciar sesión.');
            return;
        }

        ocultarMensajePago();

        const formaPago = pagoForma.value;
        const titularPago = pagoTitular.value.trim();
        const numeroTarjeta = pagoNumeroNuevo.value.trim();
        const ultimosDigitosTarjeta = pagoUltimos.value.trim();

        if (formaPago !== '' && formaPago !== 'tarjeta' && formaPago !== 'transferencia') {
            mostrarMensajePago('La forma de pago no es válida.', 'danger');
            return;
        }

        if (formaPago === 'tarjeta') {
            const numeroTarjetaLimpio = numeroTarjeta.replaceAll(' ', '');

            if (titularPago === '') {
                mostrarMensajePago('Debes indicar el titular de la tarjeta.', 'danger');
                return;
            }

            if (numeroTarjetaLimpio !== '' && !/^[0-9]{16}$/.test(numeroTarjetaLimpio)) {
                mostrarMensajePago('El número de tarjeta debe tener 16 dígitos.', 'danger');
                return;
            }

            if (numeroTarjetaLimpio === '' && ultimosDigitosTarjeta === '') {
                mostrarMensajePago('Debes introducir una tarjeta para guardar este método de pago.', 'danger');
                return;
            }
        }

        const datos = new URLSearchParams();
        datos.append('formaPago', formaPago);
        datos.append('titularPago', titularPago);
        datos.append('numeroTarjeta', numeroTarjeta);
        datos.append('ultimosDigitosTarjeta', ultimosDigitosTarjeta);

        fetch('actualizar-pago-usuario.html', {
            method: 'POST',
            headers: obtenerCabecerasAutenticadas(),
            body: datos
        })
            .then(response => response.json())
            .then(data => {
                if (!data.ok) {
                    mostrarMensajePago(data.mensaje, 'danger');
                    return;
                }

                usuario.formaPagoPreferida = data.pago.formaPagoPreferida;
                usuario.titularPago = data.pago.titularPago;
                usuario.ultimosDigitosTarjeta = data.pago.ultimosDigitosTarjeta;

                guardarUsuario(usuario);
                pintarDatosPago(usuario);
                desactivarEdicionPago();

                mostrarMensajePago(data.mensaje, 'success');
            })
            .catch(error => {
                console.error(error);
                mostrarMensajePago('No se han podido actualizar los datos de pago.', 'danger');
            });
    }

    function cargarPedidosUsuario(usuario) {
        mensajePedidos.className = 'alert alert-info';
        mensajePedidos.textContent = 'Cargando pedidos...';
        mensajePedidos.style.display = 'block';

        tablaPedidos.style.display = 'none';
        cuerpoPedidos.innerHTML = '';

        detallePedido.style.display = 'none';
        cuerpoDetallePedido.innerHTML = '';

        fetch(`obtener-pedidos.html?usuario=${usuario.codigo}`, {
            headers: obtenerCabecerasAutenticadas()
        })
            .then(response => response.json())
            .then(data => {
                if (!data.ok) {
                    mensajePedidos.className = 'alert alert-danger';
                    mensajePedidos.textContent = data.mensaje;
                    return;
                }

                pedidosCargados = data.pedidos;

                if (data.pedidos.length === 0) {
                    mensajePedidos.className = 'alert alert-info';
                    mensajePedidos.textContent = 'Todavía no has realizado ningún pedido.';
                    return;
                }

                mensajePedidos.style.display = 'none';
                tablaPedidos.style.display = 'table';

                data.pedidos.forEach(pedido => {
                    const fila = document.createElement('tr');

                    const puedeCancelar = pedido.estado === 2;

                    fila.innerHTML = `
                        <td>${escaparHTML(pedido.codigo)}</td>
                        <td>${escaparHTML(pedido.fecha)}</td>
                        <td>${pedido.importe.toFixed(2)} €</td>
                        <td>${escaparHTML(pedido.descripcionEstado)}</td>
                        <td>
                            <button type="button" class="btn btn-sm btn-primary btn-ver-detalle" data-pedido="${escaparHTML(pedido.codigo)}">
                                Ver detalle
                            </button>

                            ${
                                puedeCancelar
                                    ? `<button type="button" class="btn btn-sm btn-danger btn-cancelar-pedido" data-pedido="${escaparHTML(pedido.codigo)}">
                                        Cancelar
                                    </button>`
                                    : `<button type="button" class="btn btn-sm btn-secondary" disabled>
                                        Cancelar
                                    </button>`
                            }
                        </td>
                    `;

                    cuerpoPedidos.appendChild(fila);
                });
            })
            .catch(error => {
                console.error(error);
                mensajePedidos.className = 'alert alert-danger';
                mensajePedidos.textContent = 'No se han podido cargar los pedidos.';
            });
    }

    function obtenerPedidoPorCodigo(codigoPedido) {
        return pedidosCargados.find(pedido => pedido.codigo === codigoPedido);
    }

    function cargarDetallePedido(codigoPedido) {
        const usuario = cargarUsuario();

        if (!usuario) {
            alert('Debes iniciar sesión.');
            return;
        }

        pedidoDetalleActual = codigoPedido;

        detallePedido.style.display = 'block';
        tituloDetallePedido.textContent = `Detalle del pedido ${codigoPedido}`;
        cuerpoDetallePedido.innerHTML = `
            <tr>
                <td colspan="5">Cargando detalle...</td>
            </tr>
        `;

        fetch(`obtener-detalle-pedido.html?usuario=${usuario.codigo}&pedido=${codigoPedido}`, {
            headers: obtenerCabecerasAutenticadas()
        })
            .then(response => response.json())
            .then(data => {
                if (!data.ok) {
                    cuerpoDetallePedido.innerHTML = `
                        <tr>
                            <td colspan="5">${escaparHTML(data.mensaje)}</td>
                        </tr>
                    `;
                    return;
                }

                if (data.detalle.length === 0) {
                    cuerpoDetallePedido.innerHTML = `
                        <tr>
                            <td colspan="5">No hay líneas para este pedido.</td>
                        </tr>
                    `;
                    return;
                }

                cuerpoDetallePedido.innerHTML = '';

                data.detalle.forEach(linea => {
                    const fila = document.createElement('tr');

                    const pedido = obtenerPedidoPorCodigo(codigoPedido);
                    const puedeCancelarProducto = pedido && pedido.estado === 2;

                    fila.innerHTML = `
                        <td>${escaparHTML(linea.nombreProducto)}</td>
                        <td>${escaparHTML(linea.unidades)}</td>
                        <td>${linea.precioUnitario.toFixed(2)} €</td>
                        <td>${linea.subtotal.toFixed(2)} €</td>
                        <td>
                            ${
                                puedeCancelarProducto
                                    ? `<button type="button" class="btn btn-sm btn-danger btn-cancelar-producto"
                                        data-pedido="${escaparHTML(codigoPedido)}" data-producto="${escaparHTML(linea.codigoProducto)}">
                                        Cancelar producto
                                    </button>`
                                    : `<button type="button" class="btn btn-sm btn-secondary" disabled>
                                        No modificable
                                    </button>`
                            }
                        </td>
                    `;

                    cuerpoDetallePedido.appendChild(fila);
                });
            })
            .catch(error => {
                console.error(error);
                cuerpoDetallePedido.innerHTML = `
                    <tr>
                        <td colspan="5">No se ha podido cargar el detalle del pedido.</td>
                    </tr>
                `;
            });
    }

    function cancelarPedido(codigoPedido) {
        const usuario = cargarUsuario();

        if (!usuario) {
            alert('Debes iniciar sesión.');
            return;
        }

        const confirmado = confirm(`¿Seguro que quieres cancelar el pedido ${codigoPedido}?`);

        if (!confirmado) {
            return;
        }

        const datos = new URLSearchParams();
        datos.append('usuario', usuario.codigo);
        datos.append('pedido', codigoPedido);

        fetch('cancelar-pedido.html', {
            method: 'POST',
            headers: obtenerCabecerasAutenticadas(),
            body: datos
        })
            .then(response => response.json())
            .then(data => {
                alert(data.mensaje);

                if (data.ok) {
                    cargarPedidosUsuario(usuario);
                }
            })
            .catch(error => {
                console.error(error);
                alert('No se ha podido cancelar el pedido.');
            });
    }

    function cancelarProductoPedido(codigoPedido, codigoProducto) {
        const usuario = cargarUsuario();

        if (!usuario) {
            alert('Debes iniciar sesión.');
            return;
        }

        const confirmado = confirm(`¿Seguro que quieres cancelar este producto del pedido ${codigoPedido}?`);

        if (!confirmado) {
            return;
        }

        const datos = new URLSearchParams();
        datos.append('pedido', codigoPedido);
        datos.append('producto', codigoProducto);

        fetch('cancelar-producto-pedido.html', {
            method: 'POST',
            headers: obtenerCabecerasAutenticadas(),
            body: datos
        })
            .then(response => response.json())
            .then(data => {
                alert(data.mensaje);

                if (data.ok) {
                    cargarPedidosUsuario(usuario);
                    cargarDetallePedido(codigoPedido);
                }
            })
            .catch(error => {
                console.error(error);
                alert('No se ha podido cancelar el producto del pedido.');
            });
    }

    function mostrarMensajeDatos(texto, tipo = 'success') {
        mensajeDatos.className = `alert alert-${tipo} mt-3`;
        mensajeDatos.textContent = texto;
        mensajeDatos.style.display = 'block';
    }

    function ocultarMensajeDatos() {
        mensajeDatos.textContent = '';
        mensajeDatos.style.display = 'none';
    }

    function activarEdicionDatos() {
        ocultarMensajeDatos();

        camposDatos.forEach(id => {
            document.getElementById(id).removeAttribute('readonly');
        });

        botonEditarDatos.style.display = 'none';
        botonGuardarDatos.style.display = 'inline-block';
        botonCancelarEdicion.style.display = 'inline-block';
    }

    function desactivarEdicionDatos() {
        camposDatos.forEach(id => {
            document.getElementById(id).setAttribute('readonly', 'readonly');
        });

        botonEditarDatos.style.display = 'inline-block';
        botonGuardarDatos.style.display = 'none';
        botonCancelarEdicion.style.display = 'none';
    }

    function guardarCambiosDatos() {
        const usuario = cargarUsuario();

        if (!usuario) {
            alert('Debes iniciar sesión.');
            return;
        }

        const nombre = document.getElementById('dato-nombre').value.trim();
        const apellidos = document.getElementById('dato-apellidos').value.trim();
        const telefono = document.getElementById('dato-telefono').value.trim();
        const domicilio = document.getElementById('dato-domicilio').value.trim();
        const poblacion = document.getElementById('dato-poblacion').value.trim();
        const provincia = document.getElementById('dato-provincia').value.trim();
        const cp = document.getElementById('dato-cp').value.trim();

        if (nombre === '' || apellidos === '') {
            mostrarMensajeDatos('Nombre y apellidos son obligatorios.', 'danger');
            return;
        }

        if (cp !== '' && !/^[0-9]{5}$/.test(cp)) {
            mostrarMensajeDatos('El código postal debe tener 5 dígitos.', 'danger');
            return;
        }

        if (telefono !== '' && !/^[0-9]{9}$/.test(telefono)) {
            mostrarMensajeDatos('El teléfono debe tener 9 dígitos.', 'danger');
            return;
        }

        const datos = new URLSearchParams();
        datos.append('codigo', usuario.codigo);
        datos.append('nombre', nombre);
        datos.append('apellidos', apellidos);
        datos.append('domicilio', domicilio);
        datos.append('poblacion', poblacion);
        datos.append('provincia', provincia);
        datos.append('cp', cp);
        datos.append('telefono', telefono);

        fetch('actualizar-usuario.html', {
            method: 'POST',
            headers: obtenerCabecerasAutenticadas(),
            body: datos
        })
            .then(response => response.json())
            .then(data => {
                if (!data.ok) {
                    mostrarMensajeDatos(data.mensaje, 'danger');
                    return;
                }

                usuario.nombre = data.usuario.nombre;
                usuario.apellidos = data.usuario.apellidos;
                usuario.domicilio = data.usuario.domicilio;
                usuario.poblacion = data.usuario.poblacion;
                usuario.provincia = data.usuario.provincia;
                usuario.cp = data.usuario.cp;
                usuario.telefono = data.usuario.telefono;

                guardarUsuario(usuario);
                pintarDatosUsuario(usuario);
                desactivarEdicionDatos();

                mostrarMensajeDatos(data.mensaje, 'success');
            })
            .catch(error => {
                console.error(error);
                mostrarMensajeDatos('No se han podido actualizar los datos.', 'danger');
            });
    }

    function mostrarMensajeClave(texto, tipo = 'danger') {
        mensajeClave.className = `alert alert-${tipo}`;
        mensajeClave.textContent = texto;
        mensajeClave.style.display = 'block';
    }

    function ocultarMensajeClave() {
        mensajeClave.textContent = '';
        mensajeClave.style.display = 'none';
    }

    function cambiarClaveUsuario() {
        const usuario = cargarUsuario();

        if (!usuario) {
            alert('Debes iniciar sesión.');
            return;
        }

        ocultarMensajeClave();

        const claveActual = document.getElementById('claveActual').value.trim();
        const claveNueva = document.getElementById('claveNueva').value.trim();
        const claveNueva2 = document.getElementById('claveNueva2').value.trim();

        if (claveActual === '' || claveNueva === '' || claveNueva2 === '') {
            mostrarMensajeClave('Debes rellenar todos los campos.', 'danger');
            return;
        }

        if (claveNueva !== claveNueva2) {
            mostrarMensajeClave('Las nuevas contraseñas no coinciden.', 'danger');
            return;
        }

        const datos = new URLSearchParams();
        datos.append('codigo', usuario.codigo);
        datos.append('claveActual', claveActual);
        datos.append('claveNueva', claveNueva);
        datos.append('claveNueva2', claveNueva2);

        fetch('cambiar-clave.html', {
            method: 'POST',
            headers: obtenerCabecerasAutenticadas(),
            body: datos
        })
            .then(response => response.json())
            .then(data => {
                if (!data.ok) {
                    mostrarMensajeClave(data.mensaje, 'danger');
                    return;
                }

                mostrarMensajeClave(data.mensaje, 'success');
                formClave.reset();
            })
            .catch(error => {
                console.error(error);
                mostrarMensajeClave('No se ha podido cambiar la contraseña.', 'danger');
            });
    }

    function actualizarVista() {
        const usuario = cargarUsuario();

        if (usuario) {
            zonaNoLogin.style.display = 'none';
            zonaLogin.style.display = 'block';

            pintarDatosUsuario(usuario);
            pintarDatosPago(usuario);

            desactivarEdicionDatos();
            desactivarEdicionPago();

            cargarPedidosUsuario(usuario);
        } else {
            zonaNoLogin.style.display = 'block';
            zonaLogin.style.display = 'none';

            desactivarEdicionDatos();
            desactivarEdicionPago();
        }
    }

    formLogin.addEventListener('submit', function (event) {
        event.preventDefault();
        ocultarMensajeLogin();

        const datos = new URLSearchParams(new FormData(formLogin));

        fetch('login.html', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/x-www-form-urlencoded'
            },
            body: datos
        })
            .then(response => response.json())
            .then(data => {
                if (!data.ok) {
                    mostrarMensajeLogin(data.mensaje);
                    return;
                }

                data.usuario.token = data.token;
                guardarUsuario(data.usuario);

                window.dispatchEvent(new Event('usuarioActualizado'));

                formLogin.reset();

                const modalLogin = bootstrap.Modal.getInstance(document.getElementById('loginModal'));
                modalLogin.hide();

                actualizarVista();
            })
            .catch(error => {
                console.error(error);
                mostrarMensajeLogin('No se ha podido iniciar sesión.');
            });
    });

    botonCerrarSesion.addEventListener('click', function () {
        borrarUsuario();

        window.dispatchEvent(new Event('usuarioActualizado'));

        window.location.href = 'usuario.html';
    });

    formRegistro.addEventListener('submit', function (event) {
        event.preventDefault();
        ocultarMensajeRegistro();

        const usuario = document.getElementById('registroUsuario').value.trim();
        const clave = document.getElementById('registroClave').value.trim();
        const clave2 = document.getElementById('registroClave2').value.trim();
        const nombre = document.getElementById('registroNombre').value.trim();
        const apellidos = document.getElementById('registroApellidos').value.trim();
        const cp = document.getElementById('registroCp').value.trim();
        const telefono = document.getElementById('registroTelefono').value.trim();

        if (usuario === '' || clave === '' || clave2 === '' || nombre === '' || apellidos === '') {
            mostrarMensajeRegistro('Usuario, contraseña, nombre y apellidos son obligatorios.', 'danger');
            return;
        }

        if (clave !== clave2) {
            mostrarMensajeRegistro('Las contraseñas no coinciden.', 'danger');
            return;
        }

        if (cp !== '' && !/^[0-9]{5}$/.test(cp)) {
            mostrarMensajeRegistro('El código postal debe tener 5 dígitos.', 'danger');
            return;
        }

        if (telefono !== '' && !/^[0-9]{9}$/.test(telefono)) {
            mostrarMensajeRegistro('El teléfono debe tener 9 dígitos.', 'danger');
            return;
        }

        const datos = new URLSearchParams(new FormData(formRegistro));

        fetch('registro.html', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/x-www-form-urlencoded'
            },
            body: datos
        })
            .then(response => response.json())
            .then(data => {
                if (!data.ok) {
                    mostrarMensajeRegistro(data.mensaje, 'danger');
                    return;
                }

                mostrarMensajeRegistro(data.mensaje, 'success');
                formRegistro.reset();

                setTimeout(function () {
                    const modalRegistroElemento = document.getElementById('registroModal');
                    const modalLoginElemento = document.getElementById('loginModal');

                    const modalRegistro = bootstrap.Modal.getInstance(modalRegistroElemento);
                    modalRegistro.hide();

                    const modalLogin = new bootstrap.Modal(modalLoginElemento);
                    modalLogin.show();
                }, 1000);
            })
            .catch(error => {
                console.error(error);
                mostrarMensajeRegistro('No se ha podido registrar el usuario.', 'danger');
            });
    });

    cuerpoPedidos.addEventListener('click', function (event) {
        if (event.target.classList.contains('btn-ver-detalle')) {
            const codigoPedido = parseInt(event.target.dataset.pedido);
            cargarDetallePedido(codigoPedido);
        }

        if (event.target.classList.contains('btn-cancelar-pedido')) {
            const codigoPedido = parseInt(event.target.dataset.pedido);
            cancelarPedido(codigoPedido);
        }
    });

    cuerpoDetallePedido.addEventListener('click', function (event) {
        if (event.target.classList.contains('btn-cancelar-producto')) {
            const codigoPedido = parseInt(event.target.dataset.pedido);
            const codigoProducto = parseInt(event.target.dataset.producto);

            cancelarProductoPedido(codigoPedido, codigoProducto);
        }
    });

    botonEditarDatos.addEventListener('click', function () {
        activarEdicionDatos();
    });

    botonGuardarDatos.addEventListener('click', function () {
        guardarCambiosDatos();
    });

    botonCancelarEdicion.addEventListener('click', function () {
        const usuario = cargarUsuario();

        if (usuario) {
            pintarDatosUsuario(usuario);
        }

        desactivarEdicionDatos();
        ocultarMensajeDatos();
    });

    formClave.addEventListener('submit', function (event) {
        event.preventDefault();
        cambiarClaveUsuario();
    });

    const registroModal = document.getElementById('registroModal');
    registroModal.addEventListener('show.bs.modal', function () {
        ocultarMensajeRegistro();
    });

    const claveModal = document.getElementById('claveModal');
    claveModal.addEventListener('show.bs.modal', function () {
        ocultarMensajeClave();
        formClave.reset();
    });

    botonEditarPago.addEventListener('click', function () {
        activarEdicionPago();
    });

    botonGuardarPago.addEventListener('click', function () {
        guardarDatosPago();
    });

    botonCancelarPago.addEventListener('click', function () {
        const usuario = cargarUsuario();

        if (usuario) {
            pintarDatosPago(usuario);
        }

        desactivarEdicionPago();
        ocultarMensajePago();
    });

    pagoForma.addEventListener('change', function () {
        actualizarEstadoCamposPago();
    });

    actualizarVista();
});