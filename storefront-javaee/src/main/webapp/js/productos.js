document.addEventListener('DOMContentLoaded', function () {
    const CLAVE_CARRITO = 'carrito';

    const listaProductos = document.getElementById('lista-productos');
    const mensajeProductos = document.getElementById('mensaje-productos');
    const resumenProductos = document.getElementById('resumen-productos');
    const filtroCategoria = document.getElementById('filtro-categoria');
    const buscadorProductos = document.getElementById('buscador-productos');
    const botonLimpiarBusqueda = document.getElementById('limpiar-busqueda');
    const paginacionProductos = document.getElementById('paginacion-productos');

    let productos = [];
    let productosFiltrados = [];
    let paginaActual = 1;

    const PRODUCTOS_POR_PAGINA = 8;

    function cargarCarrito() {
        const carritoGuardado = localStorage.getItem(CLAVE_CARRITO);

        if (carritoGuardado) {
            return JSON.parse(carritoGuardado);
        }

        return [];
    }

    function guardarCarrito(carrito) {
        localStorage.setItem(CLAVE_CARRITO, JSON.stringify(carrito));
    }

    function anadirProductoAlCarrito(producto, cantidad) {
        const carrito = cargarCarrito();

        const existente = carrito.find(item => item.id === producto.codigo);
        const cantidadActual = existente ? existente.cantidad : 0;
        const nuevaCantidadTotal = cantidadActual + cantidad;

        if (nuevaCantidadTotal > producto.existencias) {
            alert(`No puedes añadir más de ${producto.existencias} unidad/es de este producto.`);
            return false;
        }

        if (existente) {
            existente.cantidad = nuevaCantidadTotal;
        } else {
            carrito.push({
                id: producto.codigo,
                nombre: producto.nombre,
                precio: producto.precio,
                cantidad: cantidad
            });
        }

        guardarCarrito(carrito);
        return true;
    }

    function nombreCategoria(categoria) {
        switch (categoria) {
            case 1:
                return 'PC';
            case 2:
                return 'PlayStation';
            case 3:
                return 'Xbox';
            case 4:
                return 'Nintendo Switch';
            default:
                return 'Sin categoría';
        }
    }

    function obtenerCategoriaURL() {
        const parametros = new URLSearchParams(window.location.search);
        const categoria = parseInt(parametros.get('categoria'));

        if ([1, 2, 3, 4].includes(categoria)) {
            return categoria;
        }

        return 0;
    }

    function normalizarTexto(texto) {
        return texto
            .toLowerCase()
            .normalize('NFD')
            .replace(/[\u0300-\u036f]/g, '');
    }

    function escaparHTML(valor) {
        return String(valor ?? '')
            .replaceAll('&', '&amp;')
            .replaceAll('<', '&lt;')
            .replaceAll('>', '&gt;')
            .replaceAll('"', '&quot;')
            .replaceAll("'", '&#039;');
    }

    function pintarProductos(lista) {
        listaProductos.innerHTML = '';

        if (lista.length === 0) {
            mensajeProductos.className = 'alert alert-warning';
            mensajeProductos.textContent = 'No hay productos disponibles con los filtros seleccionados.';
            mensajeProductos.style.display = 'block';
            resumenProductos.style.display = 'none';
            return;
        }

        mensajeProductos.style.display = 'none';

        lista.forEach(producto => {
            const columna = document.createElement('div');
            columna.className = 'col-lg-3 col-md-4 col-sm-6 col-12';

            columna.innerHTML = `
                <div class="card h-100">
                    <img src="img/productos/${escaparHTML(producto.imagen)}" class="card-img-top product-img" alt="${escaparHTML(producto.nombre)}">
                    <div class="card-body d-flex flex-column">
                        <h2 class="card-title fs-5">${escaparHTML(producto.nombre)}</h2>

                        <p class="card-text">${escaparHTML(producto.descripcion)}</p>

                        <p class="card-text">
                            <span class="badge-platform">${nombreCategoria(producto.categoria)}</span>
                        </p>

                        <p class="card-text">
                            <span class="ac-price">${producto.precio.toFixed(2)} €</span>
                        </p>

                        <p class="card-text">
                            <strong>Stock:</strong>
                            <span class="${producto.existencias <= 3 ? 'ac-stock-low' : 'ac-stock'}">
                                ${producto.existencias}
                            </span>
                        </p>

                        <div class="mt-auto">
                            ${
                                producto.existencias > 0
                                    ? `
                                        <div class="d-flex align-items-center mb-2">
                                            <input type="number" class="form-control quantity-input" value="1" min="1" max="${producto.existencias}" style="width: 90px;">
                                        </div>

                                        <button type="button" class="btn btn-primary w-100 buy-button" data-codigo="${producto.codigo}">
                                            Comprar
                                        </button>
                                      `
                                    : `
                                        <button type="button" class="btn btn-secondary w-100" disabled>
                                            Sin existencias
                                        </button>
                                      `
                            }
                        </div>
                    </div>
                </div>
            `;

            listaProductos.appendChild(columna);
        });
    }

    function pintarResumen() {
        if (productosFiltrados.length === 0) {
            resumenProductos.style.display = 'none';
            return;
        }

        const totalPaginas = Math.ceil(productosFiltrados.length / PRODUCTOS_POR_PAGINA);
        const inicio = (paginaActual - 1) * PRODUCTOS_POR_PAGINA + 1;
        const fin = Math.min(paginaActual * PRODUCTOS_POR_PAGINA, productosFiltrados.length);

        resumenProductos.textContent =
            `Mostrando ${inicio}-${fin} de ${productosFiltrados.length} producto/s. Página ${paginaActual} de ${totalPaginas}.`;

        resumenProductos.style.display = 'block';
    }

    function pintarPaginacion() {
        paginacionProductos.innerHTML = '';

        const totalPaginas = Math.ceil(productosFiltrados.length / PRODUCTOS_POR_PAGINA);

        if (totalPaginas <= 1) {
            return;
        }

        const itemAnterior = document.createElement('li');
        itemAnterior.className = `page-item ${paginaActual === 1 ? 'disabled' : ''}`;
        itemAnterior.innerHTML = `
            <button type="button" class="page-link" data-pagina="${paginaActual - 1}">
                Anterior
            </button>
        `;
        paginacionProductos.appendChild(itemAnterior);

        for (let i = 1; i <= totalPaginas; i++) {
            const itemPagina = document.createElement('li');
            itemPagina.className = `page-item ${i === paginaActual ? 'active' : ''}`;

            itemPagina.innerHTML = `
                <button type="button" class="page-link" data-pagina="${i}">
                    ${i}
                </button>
            `;

            paginacionProductos.appendChild(itemPagina);
        }

        const itemSiguiente = document.createElement('li');
        itemSiguiente.className = `page-item ${paginaActual === totalPaginas ? 'disabled' : ''}`;
        itemSiguiente.innerHTML = `
            <button type="button" class="page-link" data-pagina="${paginaActual + 1}">
                Siguiente
            </button>
        `;
        paginacionProductos.appendChild(itemSiguiente);
    }

    function pintarPaginaActual() {
        const inicio = (paginaActual - 1) * PRODUCTOS_POR_PAGINA;
        const fin = inicio + PRODUCTOS_POR_PAGINA;
        const productosPagina = productosFiltrados.slice(inicio, fin);

        pintarProductos(productosPagina);
        pintarResumen();
        pintarPaginacion();
    }

    function aplicarFiltros(actualizarURL = false) {
        const categoriaSeleccionada = parseInt(filtroCategoria.value);
        const textoBusqueda = normalizarTexto(buscadorProductos.value.trim());

        if (actualizarURL) {
            const nuevaURL = categoriaSeleccionada === 0
                ? 'productos.html'
                : `productos.html?categoria=${categoriaSeleccionada}`;

            window.history.replaceState(null, '', nuevaURL);
        }

        productosFiltrados = productos.filter(producto => {
            const coincideCategoria =
                categoriaSeleccionada === 0 || producto.categoria === categoriaSeleccionada;

            const textoProducto = normalizarTexto(`${producto.nombre} ${producto.descripcion}`);
            const coincideBusqueda =
                textoBusqueda === '' || textoProducto.includes(textoBusqueda);

            return coincideCategoria && coincideBusqueda;
        });

        paginaActual = 1;
        pintarPaginaActual();
    }

    function cargarProductos() {
        fetch('obtener-productos.html')
            .then(response => {
                if (!response.ok) {
                    throw new Error('Error al cargar productos');
                }

                return response.json();
            })
            .then(data => {
                productos = data;

                const categoriaURL = obtenerCategoriaURL();
                filtroCategoria.value = categoriaURL.toString();

                aplicarFiltros(false);
            })
            .catch(error => {
                console.error(error);

                mensajeProductos.className = 'alert alert-danger';
                mensajeProductos.textContent = 'No se han podido cargar los productos.';
                mensajeProductos.style.display = 'block';

                resumenProductos.style.display = 'none';
                paginacionProductos.innerHTML = '';
            });
    }

    filtroCategoria.addEventListener('change', function () {
        aplicarFiltros(true);
    });

    buscadorProductos.addEventListener('input', function () {
        aplicarFiltros(false);
    });

    botonLimpiarBusqueda.addEventListener('click', function () {
        buscadorProductos.value = '';
        filtroCategoria.value = '0';
        window.history.replaceState(null, '', 'productos.html');
        aplicarFiltros(false);
    });

    paginacionProductos.addEventListener('click', function (event) {
        if (!event.target.classList.contains('page-link')) {
            return;
        }

        const nuevaPagina = parseInt(event.target.dataset.pagina);
        const totalPaginas = Math.ceil(productosFiltrados.length / PRODUCTOS_POR_PAGINA);

        if (nuevaPagina < 1 || nuevaPagina > totalPaginas || nuevaPagina === paginaActual) {
            return;
        }

        paginaActual = nuevaPagina;
        pintarPaginaActual();

        window.scrollTo({
            top: 0,
            behavior: 'smooth'
        });
    });

    listaProductos.addEventListener('click', function (event) {
        if (!event.target.classList.contains('buy-button')) {
            return;
        }

        const codigoProducto = parseInt(event.target.dataset.codigo);
        const producto = productos.find(p => p.codigo === codigoProducto);

        if (!producto) {
            alert('Producto no encontrado.');
            return;
        }

        const tarjeta = event.target.closest('.card');
        const inputCantidad = tarjeta.querySelector('.quantity-input');
        const cantidad = parseInt(inputCantidad.value) || 1;

        if (cantidad < 1) {
            alert('La cantidad debe ser al menos 1.');
            return;
        }

        if (cantidad > producto.existencias) {
            alert('No hay suficientes existencias.');
            return;
        }

        const anadido = anadirProductoAlCarrito(producto, cantidad);

        if (anadido) {
            alert(`"${producto.nombre}" se ha añadido al carrito (${cantidad} unidad/es).`);
        }
    });

    cargarProductos();
});