document.addEventListener('DOMContentLoaded', function () {
    const CLAVE_CARRITO = 'carrito';
    const CLAVE_USUARIO = 'usuario';

    let carrito = [];

    const cuerpoTabla = document.getElementById('cart-items-body');
    const elementoTotal = document.getElementById('cart-total');
    const botonVaciar = document.getElementById('clear-cart');
    const botonFinalizar = document.getElementById('checkout-cart');
    const mensajeCarrito = document.getElementById('mensaje-carrito');

    const direccionEnvio = document.getElementById('direccion-envio');
    const formaPago = document.getElementById('forma-pago');
    const titularPago = document.getElementById('titular-pago');
    const numeroTarjeta = document.getElementById('numero-tarjeta');
    const tarjetaGuardada = document.getElementById('tarjeta-guardada');

    const resguardoCompra = document.getElementById('resguardo-compra');
    const contenidoResguardo = document.getElementById('contenido-resguardo');

    function cargarCarrito() {
        const carritoGuardado = localStorage.getItem(CLAVE_CARRITO);

        if (carritoGuardado) {
            carrito = JSON.parse(carritoGuardado);
        } else {
            carrito = [];
        }
    }

    function guardarCarrito() {
        localStorage.setItem(CLAVE_CARRITO, JSON.stringify(carrito));
    }

    function obtenerUsuarioLogueado() {
        const usuarioGuardado = localStorage.getItem(CLAVE_USUARIO);

        if (!usuarioGuardado) {
            return null;
        }

        try {
            return JSON.parse(usuarioGuardado);
        } catch (error) {
            localStorage.removeItem(CLAVE_USUARIO);
            return null;
        }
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
        const usuario = obtenerUsuarioLogueado();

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

    function mostrarMensaje(texto, tipo = 'info') {
        mensajeCarrito.className = `alert alert-${tipo}`;
        mensajeCarrito.textContent = texto;
        mensajeCarrito.style.display = 'block';
    }

    function ocultarMensaje() {
        mensajeCarrito.textContent = '';
        mensajeCarrito.style.display = 'none';
    }

    function eliminarProducto(idProducto) {
        carrito = carrito.filter(item => item.id !== idProducto);
        guardarCarrito();
    }

    function vaciarCarrito() {
        carrito = [];
        localStorage.removeItem(CLAVE_CARRITO);
    }

    function actualizarCantidad(idProducto, nuevaCantidad) {
        const producto = carrito.find(item => item.id === idProducto);

        if (producto) {
            producto.cantidad = nuevaCantidad;

            if (producto.cantidad <= 0) {
                carrito = carrito.filter(item => item.id !== idProducto);
            }

            guardarCarrito();
        }
    }

    function calcularTotal() {
        let total = 0;

        carrito.forEach(item => {
            total += item.precio * item.cantidad;
        });

        return total;
    }

    function obtenerUltimosDigitosGuardados() {
        const usuario = obtenerUsuarioLogueado();

        if (usuario && usuario.ultimosDigitosTarjeta) {
            return usuario.ultimosDigitosTarjeta;
        }

        return '';
    }

    function renderizarCarrito() {
        if (!cuerpoTabla || !elementoTotal) {
            return;
        }

        cuerpoTabla.innerHTML = '';

        if (carrito.length === 0) {
            cuerpoTabla.innerHTML = `
                <tr>
                    <td colspan="5" class="text-center">
                        El carrito está vacío.
                    </td>
                </tr>
            `;

            elementoTotal.textContent = '0.00 €';

            if (botonFinalizar) {
                botonFinalizar.disabled = true;
            }

            return;
        }

        if (botonFinalizar) {
            botonFinalizar.disabled = false;
        }

        let total = 0;

        carrito.forEach(item => {
            const subTotal = item.precio * item.cantidad;
            total += subTotal;

            const fila = document.createElement('tr');

            fila.innerHTML = `
                <td>${escaparHTML(item.nombre)}</td>
                <td>${item.precio.toFixed(2)} €</td>
                <td>
                    <input type="number" min="1" value="${escaparHTML(item.cantidad)}" data-id="${escaparHTML(item.id)}"
                        class="form-control cantidad-input" style="width: 90px;">
                </td>
                <td>${subTotal.toFixed(2)} €</td>
                <td>
                    <button class="btn btn-danger btn-sm btn-eliminar" data-id="${escaparHTML(item.id)}">
                        Eliminar
                    </button>
                </td>
            `;

            cuerpoTabla.appendChild(fila);
        });

        elementoTotal.textContent = total.toFixed(2) + ' €';
    }

    function rellenarDatosDesdeUsuario() {
        const usuario = obtenerUsuarioLogueado();

        if (!usuario) {
            return;
        }

        if (direccionEnvio) {
            const partesDireccion = [
                usuario.domicilio,
                usuario.poblacion,
                usuario.provincia,
                usuario.cp
            ].filter(parte => parte && parte.trim() !== '');

            if (partesDireccion.length > 0 && direccionEnvio.value.trim() === '') {
                direccionEnvio.value = partesDireccion.join(', ');
            }
        }

        if (formaPago && usuario.formaPagoPreferida) {
            formaPago.value = usuario.formaPagoPreferida;
        }

        if (titularPago && usuario.titularPago) {
            titularPago.value = usuario.titularPago;
        }

        if (tarjetaGuardada) {
            if (usuario.ultimosDigitosTarjeta) {
                tarjetaGuardada.value = `Tarjeta terminada en ${usuario.ultimosDigitosTarjeta}`;
            } else {
                tarjetaGuardada.value = '';
            }
        }

        actualizarEstadoCamposPago();
    }

    function actualizarEstadoCamposPago() {
        if (!formaPago || !titularPago || !numeroTarjeta) {
            return;
        }

        if (formaPago.value === 'transferencia') {
            titularPago.value = '';
            numeroTarjeta.value = '';
            titularPago.disabled = true;
            numeroTarjeta.disabled = true;

            if (tarjetaGuardada) {
                tarjetaGuardada.value = '';
            }
        } else {
            titularPago.disabled = false;
            numeroTarjeta.disabled = false;

            const usuario = obtenerUsuarioLogueado();

            if (formaPago.value === 'tarjeta' && tarjetaGuardada) {
                if (usuario && usuario.ultimosDigitosTarjeta) {
                    tarjetaGuardada.value = `Tarjeta terminada en ${usuario.ultimosDigitosTarjeta}`;
                } else {
                    tarjetaGuardada.value = '';
                }
            }
        }
    }

    function validarDatosCompra() {
        const usuario = obtenerUsuarioLogueado();

        if (!usuario) {
            mostrarMensaje('Debes iniciar sesión para finalizar la compra.', 'danger');
            return false;
        }

        if (carrito.length === 0) {
            mostrarMensaje('El carrito está vacío.', 'warning');
            return false;
        }

        if (direccionEnvio.value.trim() === '') {
            mostrarMensaje('Debes indicar una dirección de envío.', 'danger');
            direccionEnvio.focus();
            return false;
        }

        if (formaPago.value === '') {
            mostrarMensaje('Debes seleccionar una forma de pago.', 'danger');
            formaPago.focus();
            return false;
        }

        if (formaPago.value !== 'tarjeta' && formaPago.value !== 'transferencia') {
            mostrarMensaje('La forma de pago no es válida.', 'danger');
            return false;
        }

        if (formaPago.value === 'tarjeta') {
            const numeroTarjetaLimpio = numeroTarjeta.value.replaceAll(' ', '').trim();
            const ultimosGuardados = obtenerUltimosDigitosGuardados();

            if (titularPago.value.trim() === '') {
                mostrarMensaje('Debes indicar el titular de la tarjeta.', 'danger');
                titularPago.focus();
                return false;
            }

            if (numeroTarjetaLimpio === '' && ultimosGuardados === '') {
                mostrarMensaje('Debes introducir una tarjeta o tener una tarjeta guardada.', 'danger');
                numeroTarjeta.focus();
                return false;
            }

            if (numeroTarjetaLimpio !== '' && !/^[0-9]{16}$/.test(numeroTarjetaLimpio)) {
                mostrarMensaje('El número de tarjeta debe tener 16 dígitos.', 'danger');
                numeroTarjeta.focus();
                return false;
            }
        }

        return true;
    }

    function crearLineasPedido() {
        return carrito
            .map(item => `${item.id},${item.cantidad}`)
            .join(';');
    }

    function pintarResguardo(data, carritoComprado, totalCompra) {
        const formaPagoTexto = data.formaPago === 'tarjeta'
            ? `Tarjeta terminada en ${data.ultimosDigitosTarjeta}`
            : 'Transferencia bancaria';

        let filasProductos = '';

        carritoComprado.forEach(item => {
            const subtotal = item.precio * item.cantidad;

            filasProductos += `
                <tr>
                    <td>${escaparHTML(item.nombre)}</td>
                    <td>${item.cantidad}</td>
                    <td>${item.precio.toFixed(2)} €</td>
                    <td>${subtotal.toFixed(2)} €</td>
                </tr>
            `;
        });

        contenidoResguardo.innerHTML = `
            <div class="alert alert-success">
                Pedido formalizado correctamente. Referencia del pedido:
                <strong>${escaparHTML(data.codigoPedido)}</strong>
            </div>

            <div class="row g-4">
                <div class="col-lg-6">
                    <h3 class="fs-5">Datos del pedido</h3>
                    <p class="mb-1"><strong>Referencia:</strong> ${escaparHTML(data.codigoPedido)}</p>
                    <p class="mb-1"><strong>Dirección de envío:</strong> ${escaparHTML(data.direccionEnvio)}</p>
                    <p class="mb-1"><strong>Forma de pago:</strong> ${escaparHTML(formaPagoTexto)}</p>
                    ${
                        data.titularPago
                            ? `<p class="mb-1"><strong>Titular:</strong> ${escaparHTML(data.titularPago)}</p>`
                            : ''
                    }
                    <p class="mb-0"><strong>Total:</strong> ${totalCompra.toFixed(2)} €</p>
                </div>

                <div class="col-lg-6">
                    <h3 class="fs-5">Estado inicial</h3>
                    <p class="mb-0">
                        Tu pedido se ha registrado como <strong>Pendiente</strong>.
                        Puedes consultarlo desde tu zona de usuario.
                    </p>
                </div>
            </div>

            <div class="table-responsive mt-4">
                <table class="table table-bordered align-middle">
                    <thead class="table-light">
                        <tr>
                            <th>Producto</th>
                            <th>Unidades</th>
                            <th>Precio unitario</th>
                            <th>Subtotal</th>
                        </tr>
                    </thead>
                    <tbody>
                        ${filasProductos}
                    </tbody>
                </table>
            </div>
        `;

        resguardoCompra.style.display = 'block';

        resguardoCompra.scrollIntoView({
            behavior: 'smooth',
            block: 'start'
        });
    }

    function actualizarPagoUsuarioEnLocalStorage(data) {
        const usuario = obtenerUsuarioLogueado();

        if (!usuario || data.formaPago !== 'tarjeta') {
            return;
        }

        usuario.formaPagoPreferida = data.formaPago;
        usuario.titularPago = data.titularPago || '';
        usuario.ultimosDigitosTarjeta = data.ultimosDigitosTarjeta || '';

        localStorage.setItem(CLAVE_USUARIO, JSON.stringify(usuario));
    }

    function finalizarCompra() {
        ocultarMensaje();

        if (!validarDatosCompra()) {
            return;
        }

        const usuario = obtenerUsuarioLogueado();
        const carritoComprado = JSON.parse(JSON.stringify(carrito));
        const totalCompra = calcularTotal();

        const datos = new URLSearchParams();
        datos.append('lineas', crearLineasPedido());
        datos.append('direccionEnvio', direccionEnvio.value.trim());
        datos.append('formaPago', formaPago.value);
        datos.append('titularPago', titularPago.value.trim());
        datos.append('numeroTarjeta', numeroTarjeta.value.trim());
        datos.append('ultimosDigitosTarjeta', usuario.ultimosDigitosTarjeta || '');

        fetch('procesar-pedido.html', {
            method: 'POST',
            headers: obtenerCabecerasAutenticadas(),
            body: datos
        })
            .then(response => response.json())
            .then(data => {
                if (!data.ok) {
                    mostrarMensaje(data.mensaje, 'danger');
                    return;
                }

                actualizarPagoUsuarioEnLocalStorage(data);
                pintarResguardo(data, carritoComprado, totalCompra);

                vaciarCarrito();
                renderizarCarrito();

                mostrarMensaje(data.mensaje, 'success');
            })
            .catch(error => {
                console.error(error);
                mostrarMensaje('No se ha podido finalizar la compra.', 'danger');
            });
    }

    cargarCarrito();
    rellenarDatosDesdeUsuario();
    renderizarCarrito();

    if (cuerpoTabla) {
        cuerpoTabla.addEventListener('input', function (event) {
            if (event.target.classList.contains('cantidad-input')) {
                const nuevaCantidad = parseInt(event.target.value);
                const idProducto = parseInt(event.target.getAttribute('data-id'));

                actualizarCantidad(idProducto, nuevaCantidad);
                renderizarCarrito();
            }
        });

        cuerpoTabla.addEventListener('click', function (event) {
            if (event.target.classList.contains('btn-eliminar')) {
                const idProducto = parseInt(event.target.getAttribute('data-id'));

                eliminarProducto(idProducto);
                renderizarCarrito();
            }
        });
    }

    if (botonVaciar) {
        botonVaciar.addEventListener('click', function () {
            vaciarCarrito();
            renderizarCarrito();
            resguardoCompra.style.display = 'none';
            mostrarMensaje('Carrito vaciado correctamente.', 'info');
        });
    }

    if (botonFinalizar) {
        botonFinalizar.addEventListener('click', finalizarCompra);
    }

    if (formaPago) {
        formaPago.addEventListener('change', function () {
            actualizarEstadoCamposPago();
        });
    }
});