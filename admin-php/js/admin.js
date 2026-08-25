class CabeceraAdmin extends HTMLElement {
    connectedCallback() {
        this.renderizar(null);

        window.addEventListener('adminActualizado', (evento) => {
            this.renderizar(evento.detail);
        });
    }

    renderizar(admin) {
        const textoUsuario = admin
            ? (admin.usuario || admin.nombre)
            : 'Administrador';

        this.innerHTML = `
            <nav class="navbar navbar-expand-lg navbar-dark">
                <div class="container-fluid">
                    <a class="navbar-brand" href="panel.html">
                        <span class="brand-red">A</span><span class="brand-red">C</span>Games.com | Administración
                    </a>

                    <button class="navbar-toggler" type="button" data-bs-toggle="collapse"
                        data-bs-target="#menuPrincipal" aria-controls="menuPrincipal"
                        aria-expanded="false" aria-label="Abrir menú">
                        <span class="navbar-toggler-icon"></span>
                    </button>

                    <div class="collapse navbar-collapse" id="menuPrincipal">
                        <ul class="navbar-nav me-auto">
                            <li class="nav-item">
                                <a class="nav-link" href="panel.html">Panel</a>
                            </li>

                            <li class="nav-item">
                                <a class="nav-link" href="usuarios.html">Usuarios</a>
                            </li>

                            <li class="nav-item">
                                <a class="nav-link" href="productos.html">Productos</a>
                            </li>

                            <li class="nav-item">
                                <a class="nav-link" href="pedidos.html">Pedidos</a>
                            </li>

                            <li class="nav-item">
                                <a class="nav-link" href="contactos.html">Contactos</a>
                            </li>
                        </ul>

                        <ul class="navbar-nav ms-auto">
                            <li class="nav-item dropdown usuario-menu">
                                <a class="nav-link dropdown-toggle" href="#" id="menuUsuarioAdmin" role="button"
                                    data-bs-toggle="dropdown" aria-expanded="false">
                                    ${escaparHTML(textoUsuario)}
                                </a>

                                <ul class="dropdown-menu dropdown-menu-end" aria-labelledby="menuUsuarioAdmin">
                                    <li>
                                        <button type="button" class="dropdown-item" id="cerrar-sesion-cabecera">
                                            Cerrar sesión
                                        </button>
                                    </li>
                                </ul>
                            </li>
                        </ul>
                    </div>
                </div>
            </nav>
        `;

        const botonCerrarSesion = this.querySelector('#cerrar-sesion-cabecera');

        if (botonCerrarSesion) {
            botonCerrarSesion.addEventListener('click', async function () {
                try {
                    await API.get('api/logout.php');
                } catch (error) {
                    console.error(error);
                }

                window.location.href = 'index.html';
            });
        }
    }
}

class PieAdmin extends HTMLElement {
    connectedCallback() {
        this.innerHTML = `
            <footer>
                <div class="footer-content">
                    <div>
                        <div class="footer-brand">
                            <span class="brand-red">A</span><span class="brand-red">C</span>Games.com | Administración
                        </div>
                        <p>© 2026 Carlos Paricio</p>
                    </div>
                </div>
            </footer>
        `;
    }
}

customElements.define('mi-cabecera-admin', CabeceraAdmin);
customElements.define('mi-pie-admin', PieAdmin);

document.addEventListener('DOMContentLoaded', function () {
    const pagina = document.body.dataset.page;

    if (pagina === 'login') {
        iniciarLogin();
        return;
    }

    iniciarAdmin(async function (admin) {
        if (pagina === 'panel') {
            await cargarPanel(admin);
            return;
        }

        if (pagina === 'usuarios') {
            await iniciarUsuarios();
            return;
        }

        if (pagina === 'productos') {
            await iniciarProductos();
            return;
        }

        if (pagina === 'pedidos') {
            await iniciarPedidos();
            return;
        }

        if (pagina === 'contactos') {
            await iniciarContactos();
        }
    });
});

let usuarios = [];
let productos = [];
let categorias = [];
let estados = [];
let pedidos = [];

async function iniciarAdmin(callback) {
    try {
        const sesion = await API.get('api/sesion.php');

        if (!sesion.ok) {
            window.location.href = 'index.html';
            return;
        }

        window.dispatchEvent(new CustomEvent('adminActualizado', {
            detail: sesion.admin
        }));

        if (callback) {
            callback(sesion.admin);
        }
    } catch (error) {
        console.error(error);
        window.location.href = 'index.html';
    }
}

function iniciarLogin() {
    const formulario = document.getElementById('form-login');
    const mensaje = document.getElementById('mensaje-login');

    formulario.addEventListener('submit', async function (evento) {
        evento.preventDefault();
        mostrarMensaje(mensaje, '', 'danger', true);

        const datos = await API.post('api/login.php', formulario);

        if (datos.ok) {
            mostrarMensaje(mensaje, datos.mensaje, 'success');
            window.location.href = 'panel.html';
        } else {
            mostrarMensaje(mensaje, datos.mensaje || 'No se ha podido iniciar sesión.', 'danger');
        }
    });
}

async function cargarPanel(admin) {
    const bienvenida = document.getElementById('mensaje-bienvenida');
    bienvenida.textContent = `Sesión iniciada como ${admin.usuario} (Administrador).`;

    const mensaje = document.getElementById('mensaje-panel');
    const datos = await API.get('api/resumen.php');

    if (!datos.ok) {
        mostrarMensaje(mensaje, datos.mensaje || 'No se ha podido cargar el resumen.', 'danger');
        return;
    }

    document.getElementById('resumen-usuarios').textContent = datos.resumen.usuarios;
    document.getElementById('resumen-usuarios-activos').textContent = datos.resumen.usuariosActivos;
    document.getElementById('resumen-productos').textContent = datos.resumen.productos;
    document.getElementById('resumen-pendientes').textContent = datos.resumen.pendientes;
}

async function iniciarUsuarios() {
    document.getElementById('cerrar-form-usuario').addEventListener('click', ocultarFormularioUsuario);
    document.getElementById('form-usuario').addEventListener('submit', guardarUsuario);
    await cargarUsuarios();
}

async function cargarUsuarios() {
    const mensaje = document.getElementById('mensaje-usuarios');
    const datos = await API.get('api/usuarios_listar.php');

    if (!datos.ok) {
        mostrarMensaje(mensaje, datos.mensaje || 'No se han podido cargar los usuarios.', 'danger');
        return;
    }

    usuarios = datos.usuarios;
    pintarUsuarios();
}

function pintarUsuarios() {
    const cuerpo = document.getElementById('cuerpo-usuarios');
    cuerpo.innerHTML = '';

    usuarios.forEach((usuario) => {
        const fila = document.createElement('tr');
        const activo = Number(usuario.activo) === 1;
        const admin = Number(usuario.admin) === 1;

        fila.innerHTML = `
            <td>${usuario.codigo}</td>
            <td>${escaparHTML(usuario.usuario)}</td>
            <td>${escaparHTML(usuario.nombre)} ${escaparHTML(usuario.apellidos)}</td>
            <td>${badge(activo ? 'Activo' : 'Desactivado', activo ? 'success' : 'secondary')}</td>
            <td>${badge(admin ? 'Sí' : 'No', admin ? 'primary' : 'light text-dark')}</td>
            <td>${escaparHTML(usuario.telefono || '')}</td>
            <td>
                <div class="acciones-tabla">
                    <button type="button" class="btn btn-primary btn-sm" data-accion="editar" data-codigo="${usuario.codigo}">Modificar</button>
                    <button type="button" class="btn ${activo ? 'btn-outline-danger' : 'btn-success'} btn-sm" data-accion="activar" data-codigo="${usuario.codigo}" data-activo="${activo ? 0 : 1}">
                        ${activo ? 'Desactivar' : 'Activar'}
                    </button>
                    <button type="button" class="btn btn-danger btn-sm" data-accion="eliminar" data-codigo="${usuario.codigo}">Eliminar</button>
                </div>
            </td>
        `;

        cuerpo.appendChild(fila);
    });

    cuerpo.querySelectorAll('button').forEach((boton) => {
        boton.addEventListener('click', manejarAccionUsuario);
    });
}

async function manejarAccionUsuario(evento) {
    const boton = evento.currentTarget;
    const codigo = Number(boton.dataset.codigo);
    const accion = boton.dataset.accion;
    const usuario = usuarios.find((item) => Number(item.codigo) === codigo);

    if (!usuario) {
        return;
    }

    if (accion === 'editar') {
        mostrarFormularioUsuario(usuario);
        return;
    }

    if (accion === 'activar') {
        const activo = Number(boton.dataset.activo);
        const datos = await API.postObjeto('api/usuario_activar.php', { codigo, activo });
        mostrarMensaje(document.getElementById('mensaje-usuarios'), datos.mensaje, datos.ok ? 'success' : 'danger');
        await cargarUsuarios();
        return;
    }

    if (accion === 'eliminar') {
        if (!confirm(`¿Eliminar el usuario ${usuario.usuario}? Solo se podrá si no tiene pedidos.`)) {
            return;
        }

        const datos = await API.postObjeto('api/usuario_eliminar.php', { codigo });
        mostrarMensaje(document.getElementById('mensaje-usuarios'), datos.mensaje, datos.ok ? 'success' : 'danger');
        await cargarUsuarios();
    }
}

function mostrarFormularioUsuario(usuario) {
    document.getElementById('formulario-usuario').classList.remove('d-none');
    document.getElementById('usuario-codigo').value = usuario.codigo;
    document.getElementById('usuario-usuario').value = usuario.usuario;
    document.getElementById('usuario-activo').value = usuario.activo;
    document.getElementById('usuario-admin').value = usuario.admin;
    document.getElementById('usuario-nombre').value = usuario.nombre || '';
    document.getElementById('usuario-apellidos').value = usuario.apellidos || '';
    document.getElementById('usuario-domicilio').value = usuario.domicilio || '';
    document.getElementById('usuario-poblacion').value = usuario.poblacion || '';
    document.getElementById('usuario-provincia').value = usuario.provincia || '';
    document.getElementById('usuario-cp').value = usuario.cp || '';
    document.getElementById('usuario-telefono').value = usuario.telefono || '';
    document.getElementById('formulario-usuario').scrollIntoView({ behavior: 'smooth', block: 'start' });
}

function ocultarFormularioUsuario() {
    document.getElementById('formulario-usuario').classList.add('d-none');
    document.getElementById('form-usuario').reset();
}

async function guardarUsuario(evento) {
    evento.preventDefault();

    const formulario = evento.currentTarget;
    const datos = await API.post('api/usuario_guardar.php', formulario);
    mostrarMensaje(document.getElementById('mensaje-usuarios'), datos.mensaje, datos.ok ? 'success' : 'danger');

    if (datos.ok) {
        ocultarFormularioUsuario();
        await cargarUsuarios();
    }
}

async function iniciarProductos() {
    document.getElementById('nuevo-producto').addEventListener('click', nuevoProducto);
    document.getElementById('cerrar-form-producto').addEventListener('click', ocultarFormularioProducto);
    document.getElementById('form-producto').addEventListener('submit', guardarProducto);

    await cargarCategorias();
    await cargarProductos();
}

async function cargarCategorias() {
    const datos = await API.get('api/categorias_listar.php');

    if (datos.ok) {
        categorias = datos.categorias;
        pintarSelectCategorias();
    }
}

function pintarSelectCategorias() {
    const select = document.getElementById('producto-categoria');
    select.innerHTML = '<option value="">Selecciona una categoría</option>';

    categorias.forEach((categoria) => {
        const opcion = document.createElement('option');
        opcion.value = categoria.codigo;
        opcion.textContent = categoria.descripcion;
        select.appendChild(opcion);
    });
}

async function cargarProductos() {
    const mensaje = document.getElementById('mensaje-productos');
    const datos = await API.get('api/productos_listar.php');

    if (!datos.ok) {
        mostrarMensaje(mensaje, datos.mensaje || 'No se han podido cargar los productos.', 'danger');
        return;
    }

    productos = datos.productos;
    pintarProductos();
}

function pintarProductos() {
    const cuerpo = document.getElementById('cuerpo-productos');
    cuerpo.innerHTML = '';

    productos.forEach((producto) => {
        const estaEnPedidos = Number(producto.en_pedidos) === 1;

        const fila = document.createElement('tr');
        fila.innerHTML = `
            <td>${producto.codigo}</td>
            <td>
                <strong>${escaparHTML(producto.nombre)}</strong><br>
                <small class="text-muted">${escaparHTML(producto.descripcion)}</small>
            </td>
            <td>${escaparHTML(producto.categoria_nombre)}</td>
            <td>${formatoEuro(producto.precio)}</td>
            <td>${producto.existencias}</td>
            <td>${escaparHTML(producto.imagen || '')}</td>
            <td>
                <div class="d-flex gap-2 flex-wrap">
                    <button type="button" class="btn btn-primary btn-sm"
                        data-accion="modificar" data-codigo="${producto.codigo}">
                        Modificar
                    </button>

                    <button type="button" class="btn btn-outline-danger btn-sm"
                        data-accion="eliminar" data-codigo="${producto.codigo}"
                        ${estaEnPedidos ? 'disabled title="No se puede eliminar porque está en algún pedido"' : ''}>
                        Eliminar
                    </button>
                </div>
            </td>
        `;
        cuerpo.appendChild(fila);
    });

    cuerpo.querySelectorAll('button[data-accion]').forEach((boton) => {
        boton.addEventListener('click', function () {
            const codigo = Number(this.dataset.codigo);

            if (this.dataset.accion === 'modificar') {
                const producto = productos.find((item) => Number(item.codigo) === codigo);
                mostrarFormularioProducto(producto);
                return;
            }

            if (this.dataset.accion === 'eliminar') {
                eliminarProducto(codigo);
            }
        });
    });
}

function nuevoProducto() {
    document.getElementById('form-producto').reset();
    document.getElementById('producto-codigo').value = '';
    document.getElementById('producto-codigo-visible').value = '';
    document.getElementById('grupo-producto-codigo-visible').classList.add('d-none');
    document.getElementById('titulo-form-producto').textContent = 'Nuevo producto';
    document.getElementById('formulario-producto').classList.remove('d-none');
    document.getElementById('producto-nombre').focus();
}

function mostrarFormularioProducto(producto) {
    document.getElementById('titulo-form-producto').textContent = 'Modificar producto';
    document.getElementById('formulario-producto').classList.remove('d-none');
    document.getElementById('producto-codigo').value = producto.codigo;
    document.getElementById('producto-codigo-visible').value = producto.codigo;
    document.getElementById('grupo-producto-codigo-visible').classList.remove('d-none');
    document.getElementById('producto-nombre').value = producto.nombre || '';
    document.getElementById('producto-precio').value = producto.precio || 0;
    document.getElementById('producto-existencias').value = producto.existencias || 0;
    document.getElementById('producto-descripcion').value = producto.descripcion || '';
    document.getElementById('producto-categoria').value = producto.categoria;
    document.getElementById('producto-imagen').value = producto.imagen || '';
    document.getElementById('formulario-producto').scrollIntoView({ behavior: 'smooth', block: 'start' });
}

function ocultarFormularioProducto() {
    document.getElementById('formulario-producto').classList.add('d-none');
    document.getElementById('form-producto').reset();
    document.getElementById('producto-codigo-visible').value = '';
    document.getElementById('grupo-producto-codigo-visible').classList.add('d-none');
}

async function guardarProducto(evento) {
    evento.preventDefault();

    const formulario = evento.currentTarget;
    const datos = await API.post('api/producto_guardar.php', formulario);
    mostrarMensaje(document.getElementById('mensaje-productos'), datos.mensaje, datos.ok ? 'success' : 'danger');

    if (datos.ok) {
        ocultarFormularioProducto();
        await cargarProductos();
    }
}

async function eliminarProducto(codigo) {
    const confirmar = confirm('¿Seguro que quieres eliminar este producto? Solo se permite si no está en ningún pedido.');

    if (!confirmar) {
        return;
    }

    const datos = await API.postObjeto('api/producto_eliminar.php', {
        codigo: codigo
    });

    mostrarMensaje(
        document.getElementById('mensaje-productos'),
        datos.mensaje,
        datos.ok ? 'success' : 'danger'
    );

    if (datos.ok) {
        await cargarProductos();
    }
}

async function iniciarPedidos() {
    document.getElementById('form-filtros').addEventListener('submit', function (evento) {
        evento.preventDefault();
        cargarPedidos();
    });

    document.getElementById('limpiar-filtros').addEventListener('click', function () {
        document.getElementById('form-filtros').reset();
        cargarPedidos();
    });

    await cargarEstados();
    await cargarPedidos();
}

async function cargarEstados() {
    const datos = await API.get('api/estados_listar.php');

    if (datos.ok) {
        estados = datos.estados;
    }
}

async function cargarPedidos() {
    const mensaje = document.getElementById('mensaje-pedidos');
    const parametros = new URLSearchParams(new FormData(document.getElementById('form-filtros')));
    const datos = await API.get(`api/pedidos_listar.php?${parametros.toString()}`);

    if (!datos.ok) {
        mostrarMensaje(mensaje, datos.mensaje || 'No se han podido cargar los pedidos.', 'danger');
        return;
    }

    pedidos = datos.pedidos;
    pintarSelectFiltros(datos.usuarios, datos.productosFiltro);
    pintarPedidos();
}

function pintarSelectFiltros(usuariosFiltro, productosFiltro) {
    const valorUsuario = document.getElementById('filtro-usuario').value;
    const valorProducto = document.getElementById('filtro-producto').value;

    const selectUsuarios = document.getElementById('filtro-usuario');
    selectUsuarios.innerHTML = '<option value="0">Todos</option>';
    usuariosFiltro.forEach((usuario) => {
        const opcion = document.createElement('option');
        opcion.value = usuario.codigo;
        opcion.textContent = `${usuario.usuario} - ${usuario.nombre || ''} ${usuario.apellidos || ''}`.trim();
        selectUsuarios.appendChild(opcion);
    });
    selectUsuarios.value = valorUsuario || '0';

    const selectProductos = document.getElementById('filtro-producto');
    selectProductos.innerHTML = '<option value="0">Todos</option>';
    productosFiltro.forEach((producto) => {
        const opcion = document.createElement('option');
        opcion.value = producto.codigo;
        opcion.textContent = producto.nombre;
        selectProductos.appendChild(opcion);
    });
    selectProductos.value = valorProducto || '0';
}

function pintarPedidos() {
    const cuerpo = document.getElementById('cuerpo-pedidos');
    cuerpo.innerHTML = '';

    if (pedidos.length === 0) {
        const fila = document.createElement('tr');
        fila.innerHTML = '<td colspan="7" class="text-center text-muted">No hay pedidos con los filtros actuales.</td>';
        cuerpo.appendChild(fila);
        return;
    }

    pedidos.forEach((pedido) => {
        const fila = document.createElement('tr');
        const productosPedido = pedido.productos.map((producto) => `
            <li>${escaparHTML(producto.producto)}: ${producto.unidades} ud. x ${formatoEuro(producto.precio_unitario)}</li>
        `).join('');

        fila.innerHTML = `
            <td><strong>#${pedido.codigo}</strong></td>
            <td>${escaparHTML(pedido.usuario)}<br><small>${escaparHTML(pedido.nombre || '')} ${escaparHTML(pedido.apellidos || '')}</small></td>
            <td>${escaparHTML(pedido.fecha)}</td>
            <td>${formatoEuro(pedido.importe)}</td>
            <td><ul class="lista-productos-pedido">${productosPedido}</ul></td>
            <td>${badge(pedido.estado_descripcion, claseEstado(pedido.estado_descripcion))}</td>
            <td>
                <div class="acciones-tabla">
                    <select class="form-select form-select-sm" data-codigo="${pedido.codigo}">
                        ${opcionesEstados(pedido.estado)}
                    </select>
                    <button type="button" class="btn btn-primary btn-sm" data-accion="estado" data-codigo="${pedido.codigo}">Cambiar</button>
                    <button type="button" class="btn btn-danger btn-sm" data-accion="eliminar" data-codigo="${pedido.codigo}" ${Number(pedido.estado) === 1 ? '' : 'disabled'}>Eliminar</button>
                </div>
            </td>
        `;

        cuerpo.appendChild(fila);
    });

    cuerpo.querySelectorAll('button').forEach((boton) => {
        boton.addEventListener('click', manejarAccionPedido);
    });
}

function opcionesEstados(estadoActual) {
    return estados.map((estado) => {
        const selected = Number(estado.codigo) === Number(estadoActual) ? 'selected' : '';
        return `<option value="${estado.codigo}" ${selected}>${escaparHTML(estado.descripcion)}</option>`;
    }).join('');
}

async function manejarAccionPedido(evento) {
    const boton = evento.currentTarget;
    const codigo = Number(boton.dataset.codigo);
    const accion = boton.dataset.accion;
    const mensaje = document.getElementById('mensaje-pedidos');

    if (accion === 'estado') {
        const select = boton.parentElement.querySelector('select');
        const estado = Number(select.value);
        const datos = await API.postObjeto('api/pedido_estado.php', { codigo, estado });
        mostrarMensaje(mensaje, datos.mensaje, datos.ok ? 'success' : 'danger');
        await cargarPedidos();
        return;
    }

    if (accion === 'eliminar') {
        if (!confirm(`¿Eliminar el pedido cancelado #${codigo}?`)) {
            return;
        }

        const datos = await API.postObjeto('api/pedido_eliminar.php', { codigo });
        mostrarMensaje(mensaje, datos.mensaje, datos.ok ? 'success' : 'danger');
        await cargarPedidos();
    }
}

async function iniciarContactos() {
    await cargarContactos();
}

async function cargarContactos() {
    const mensaje = document.getElementById('mensaje-contactos');
    const datos = await API.get('api/contactos_listar.php');

    if (!datos.ok) {
        mostrarMensaje(mensaje, datos.mensaje || 'No se han podido cargar las consultas de contacto.', 'danger');
        return;
    }

    pintarContactos(datos.mensajes);
}

function pintarContactos(mensajes) {
    const cuerpo = document.getElementById('cuerpo-contactos');
    cuerpo.innerHTML = '';

    if (mensajes.length === 0) {
        const fila = document.createElement('tr');
        fila.innerHTML = '<td colspan="7" class="text-center text-muted">No hay consultas de contacto.</td>';
        cuerpo.appendChild(fila);
        return;
    }

    mensajes.forEach((mensaje) => {
        const leido = Number(mensaje.leido) === 1;

        const fila = document.createElement('tr');
        fila.innerHTML = `
            <td><strong>#${mensaje.codigo}</strong></td>
            <td>
                <strong>${escaparHTML(mensaje.nombre)}</strong><br>
                <small>${escaparHTML(mensaje.email)}</small><br>
                <small>${escaparHTML(mensaje.telefono || '')}</small>
            </td>
            <td>${escaparHTML(mensaje.motivo)}</td>
            <td>${escaparHTML(mensaje.mensaje)}</td>
            <td>${escaparHTML(mensaje.fecha)}</td>
            <td>${leido ? badge('Leído', 'success') : badge('Pendiente', 'warning text-dark')}</td>
            <td>
                <button type="button" class="btn btn-primary btn-sm"
                    data-codigo="${mensaje.codigo}" ${leido ? 'disabled' : ''}>
                    Marcar leído
                </button>
            </td>
        `;

        cuerpo.appendChild(fila);
    });

    cuerpo.querySelectorAll('button[data-codigo]').forEach((boton) => {
        boton.addEventListener('click', async function () {
            await marcarContactoLeido(Number(this.dataset.codigo));
        });
    });
}

async function marcarContactoLeido(codigo) {
    const datos = await API.postObjeto('api/contacto_marcar_leido.php', {
        codigo: codigo
    });

    mostrarMensaje(
        document.getElementById('mensaje-contactos'),
        datos.mensaje,
        datos.ok ? 'success' : 'danger'
    );

    if (datos.ok) {
        await cargarContactos();
    }
}

function mostrarMensaje(elemento, texto, tipo = 'success', ocultar = false) {
    if (!elemento) {
        return;
    }

    if (ocultar || texto === '') {
        elemento.textContent = '';
        elemento.className = 'alert d-none';
        return;
    }

    elemento.textContent = texto;
    elemento.className = `alert alert-${tipo}`;
}

function badge(texto, tipo) {
    return `<span class="badge bg-${tipo}">${escaparHTML(texto)}</span>`;
}

function claseEstado(estado) {
    const valor = String(estado || '').toLowerCase();

    if (valor === 'pendiente') {
        return 'warning text-dark';
    }

    if (valor === 'enviado') {
        return 'primary';
    }

    if (valor === 'entregado') {
        return 'success';
    }

    if (valor === 'cancelado') {
        return 'secondary';
    }

    return 'light text-dark';
}

function formatoEuro(valor) {
    const numero = Number(valor || 0);
    return `${numero.toFixed(2)} €`;
}

function escaparHTML(valor) {
    return String(valor ?? '')
        .replaceAll('&', '&amp;')
        .replaceAll('<', '&lt;')
        .replaceAll('>', '&gt;')
        .replaceAll('"', '&quot;')
        .replaceAll("'", '&#039;');
}
