package tienda;

import java.sql.*;
import java.util.ArrayList;
import java.util.List;

public class AccesoBD {

    private static AccesoBD instancia = null;

    private Connection conexion = null;

    private static final String DRIVER = "org.mariadb.jdbc.Driver";

    private static final String URL = System.getenv("ACGAMES_DB_URL");
    private static final String USUARIO = System.getenv("ACGAMES_DB_USER");
    private static final String CLAVE = System.getenv("ACGAMES_DB_PASSWORD");

    private AccesoBD() {
        conectar();
    }

    public static AccesoBD getInstance() {
        if (instancia == null) {
            instancia = new AccesoBD();
        }
        return instancia;
    }

    private void conectar() {
        try {
            Class.forName(DRIVER);
            conexion = DriverManager.getConnection(URL, USUARIO, CLAVE);
            System.out.println("Conexión con MariaDB establecida correctamente.");
        } catch (ClassNotFoundException e) {
            System.out.println("No se encontró el driver de MariaDB.");
            e.printStackTrace();
        } catch (SQLException e) {
            System.out.println("Error conectando con la base de datos.");
            e.printStackTrace();
        }
    }

    private Connection getConexion() throws SQLException {
        if (conexion == null || conexion.isClosed()) {
            conectar();
        }
        return conexion;
    }

    public List<ProductoBD> obtenerProductosBD() {
        List<ProductoBD> productos = new ArrayList<>();

        String sql = "SELECT codigo, nombre, descripcion, precio, existencias, imagen, categoria FROM productos ORDER BY codigo";

        try (
            PreparedStatement ps = getConexion().prepareStatement(sql);
            ResultSet rs = ps.executeQuery()
        ) {
            while (rs.next()) {
                ProductoBD producto = new ProductoBD();

                producto.setCodigo(rs.getInt("codigo"));
                producto.setNombre(rs.getString("nombre"));
                producto.setDescripcion(rs.getString("descripcion"));
                producto.setPrecio(rs.getFloat("precio"));
                producto.setExistencias(rs.getInt("existencias"));
                producto.setImagen(rs.getString("imagen"));
                producto.setCategoria(rs.getInt("categoria"));

                productos.add(producto);
            }
        } catch (SQLException e) {
            System.out.println("Error obteniendo productos de la base de datos.");
            e.printStackTrace();
        }

        return productos;
    }

    public List<ProductoBD> obtenerProductosBD(int categoria) {
        List<ProductoBD> productos = new ArrayList<>();

        String sql = "SELECT codigo, nombre, descripcion, precio, existencias, imagen, categoria FROM productos WHERE categoria = ? ORDER BY codigo";

        try (
            PreparedStatement ps = getConexion().prepareStatement(sql)
        ) {
            ps.setInt(1, categoria);

            try (ResultSet rs = ps.executeQuery()) {
                while (rs.next()) {
                    ProductoBD producto = new ProductoBD();

                    producto.setCodigo(rs.getInt("codigo"));
                    producto.setNombre(rs.getString("nombre"));
                    producto.setDescripcion(rs.getString("descripcion"));
                    producto.setPrecio(rs.getFloat("precio"));
                    producto.setExistencias(rs.getInt("existencias"));
                    producto.setImagen(rs.getString("imagen"));
                    producto.setCategoria(rs.getInt("categoria"));

                    productos.add(producto);
                }
            }
        } catch (SQLException e) {
            System.out.println("Error obteniendo productos por categoría.");
            e.printStackTrace();
        }

        return productos;
    }

    public UsuarioBD comprobarUsuario(String usuario, String clave) {
        UsuarioBD usuarioBD = null;

        String sql = "SELECT codigo, usuario, clave, activo, admin, nombre, apellidos, domicilio, poblacion, provincia, cp, telefono, "
                + "forma_pago_preferida, titular_pago, ultimos_digitos_tarjeta "
                + "FROM usuarios "
                + "WHERE usuario = ? AND clave = ?";

        try (
            PreparedStatement ps = getConexion().prepareStatement(sql)
        ) {
            ps.setString(1, usuario);
            ps.setString(2, clave);

            try (ResultSet rs = ps.executeQuery()) {
                if (rs.next()) {
                    usuarioBD = new UsuarioBD();

                    usuarioBD.setCodigo(rs.getInt("codigo"));
                    usuarioBD.setUsuario(rs.getString("usuario"));
                    usuarioBD.setClave(rs.getString("clave"));
                    usuarioBD.setActivo(rs.getInt("activo"));
                    usuarioBD.setAdmin(rs.getInt("admin"));
                    usuarioBD.setNombre(rs.getString("nombre"));
                    usuarioBD.setApellidos(rs.getString("apellidos"));
                    usuarioBD.setDomicilio(rs.getString("domicilio"));
                    usuarioBD.setPoblacion(rs.getString("poblacion"));
                    usuarioBD.setProvincia(rs.getString("provincia"));
                    usuarioBD.setCp(rs.getString("cp"));
                    usuarioBD.setTelefono(rs.getString("telefono"));
                    usuarioBD.setFormaPagoPreferida(rs.getString("forma_pago_preferida"));
                    usuarioBD.setTitularPago(rs.getString("titular_pago"));
                    usuarioBD.setUltimosDigitosTarjeta(rs.getString("ultimos_digitos_tarjeta"));
                }
            }

        } catch (SQLException e) {
            System.out.println("Error comprobando usuario.");
            e.printStackTrace();
        }

        return usuarioBD;
    }

    public boolean existeUsuario(String usuario) {
        String sql = "SELECT codigo FROM usuarios WHERE usuario = ?";

        try (
            PreparedStatement ps = getConexion().prepareStatement(sql)
        ) {
            ps.setString(1, usuario);

            try (ResultSet rs = ps.executeQuery()) {
                return rs.next();
            }

        } catch (SQLException e) {
            System.out.println("Error comprobando si existe el usuario.");
            e.printStackTrace();
        }

        return true;
    }

    public boolean registrarUsuario(UsuarioBD usuarioBD) {
        String sql = "INSERT INTO usuarios "
                + "(usuario, clave, activo, admin, nombre, apellidos, domicilio, poblacion, provincia, cp, telefono) "
                + "VALUES (?, ?, 1, 0, ?, ?, ?, ?, ?, ?, ?)";

        try (
            PreparedStatement ps = getConexion().prepareStatement(sql)
        ) {
            ps.setString(1, usuarioBD.getUsuario());
            ps.setString(2, usuarioBD.getClave());
            ps.setString(3, usuarioBD.getNombre());
            ps.setString(4, usuarioBD.getApellidos());
            ps.setString(5, usuarioBD.getDomicilio());
            ps.setString(6, usuarioBD.getPoblacion());
            ps.setString(7, usuarioBD.getProvincia());
            ps.setString(8, usuarioBD.getCp());
            ps.setString(9, usuarioBD.getTelefono());

            return ps.executeUpdate() == 1;

        } catch (SQLException e) {
            System.out.println("Error registrando usuario.");
            e.printStackTrace();
        }

        return false;
    }

    public int crearPedido(int codigoUsuario, List<ProductoCarrito> carrito, DatosPedidoBD datosPedido) {
        if (carrito == null || carrito.isEmpty()) {
            return -1;
        }

        int codigoPedido = -1;

        String sqlProducto = "SELECT precio, existencias FROM productos WHERE codigo = ?";

        String sqlInsertPedido = "INSERT INTO pedidos "
                + "(persona, importe, estado, direccion_envio, forma_pago, titular_pago, ultimos_digitos_tarjeta) "
                + "VALUES (?, ?, 2, ?, ?, ?, ?)";

        String sqlInsertDetalle = "INSERT INTO detalle "
                + "(codigo_pedido, codigo_producto, unidades, precio_unitario) "
                + "VALUES (?, ?, ?, ?)";

        String sqlActualizarStock = "UPDATE productos SET existencias = existencias - ? WHERE codigo = ?";

        String sqlActualizarPagoUsuario = "UPDATE usuarios "
                + "SET forma_pago_preferida = ?, titular_pago = ?, ultimos_digitos_tarjeta = ? "
                + "WHERE codigo = ?";

        try {
            Connection con = getConexion();
            con.setAutoCommit(false);

            double importeTotal = 0;

            for (ProductoCarrito item : carrito) {
                try (PreparedStatement ps = con.prepareStatement(sqlProducto)) {
                    ps.setInt(1, item.getCodigoProducto());

                    try (ResultSet rs = ps.executeQuery()) {
                        if (!rs.next()) {
                            throw new SQLException("Producto no encontrado: " + item.getCodigoProducto());
                        }

                        double precio = rs.getDouble("precio");
                        int existencias = rs.getInt("existencias");

                        if (item.getUnidades() <= 0) {
                            throw new SQLException("Cantidad incorrecta para producto: " + item.getCodigoProducto());
                        }

                        if (item.getUnidades() > existencias) {
                            throw new SQLException("No hay existencias suficientes para producto: " + item.getCodigoProducto());
                        }

                        importeTotal += precio * item.getUnidades();
                    }
                }
            }

            try (
                PreparedStatement psPedido = con.prepareStatement(sqlInsertPedido, Statement.RETURN_GENERATED_KEYS)
            ) {
                psPedido.setInt(1, codigoUsuario);
                psPedido.setDouble(2, importeTotal);
                psPedido.setString(3, datosPedido.getDireccionEnvio());
                psPedido.setString(4, datosPedido.getFormaPago());
                psPedido.setString(5, datosPedido.getTitularPago());
                psPedido.setString(6, datosPedido.getUltimosDigitosTarjeta());
                psPedido.executeUpdate();

                try (ResultSet claves = psPedido.getGeneratedKeys()) {
                    if (claves.next()) {
                        codigoPedido = claves.getInt(1);
                    } else {
                        throw new SQLException("No se pudo obtener el código del pedido.");
                    }
                }
            }

            for (ProductoCarrito item : carrito) {
                double precioUnitario;

                try (PreparedStatement ps = con.prepareStatement(sqlProducto)) {
                    ps.setInt(1, item.getCodigoProducto());

                    try (ResultSet rs = ps.executeQuery()) {
                        if (!rs.next()) {
                            throw new SQLException("Producto no encontrado: " + item.getCodigoProducto());
                        }

                        precioUnitario = rs.getDouble("precio");
                    }
                }

                try (PreparedStatement psDetalle = con.prepareStatement(sqlInsertDetalle)) {
                    psDetalle.setInt(1, codigoPedido);
                    psDetalle.setInt(2, item.getCodigoProducto());
                    psDetalle.setInt(3, item.getUnidades());
                    psDetalle.setDouble(4, precioUnitario);
                    psDetalle.executeUpdate();
                }

                try (PreparedStatement psStock = con.prepareStatement(sqlActualizarStock)) {
                    psStock.setInt(1, item.getUnidades());
                    psStock.setInt(2, item.getCodigoProducto());
                    psStock.executeUpdate();
                }
            }

            try (PreparedStatement psPagoUsuario = con.prepareStatement(sqlActualizarPagoUsuario)) {
                psPagoUsuario.setString(1, datosPedido.getFormaPago());
                psPagoUsuario.setString(2, datosPedido.getTitularPago());
                psPagoUsuario.setString(3, datosPedido.getUltimosDigitosTarjeta());
                psPagoUsuario.setInt(4, codigoUsuario);
                psPagoUsuario.executeUpdate();
            }

            con.commit();

        } catch (SQLException e) {
            System.out.println("Error creando pedido.");
            e.printStackTrace();

            try {
                if (conexion != null) {
                    conexion.rollback();
                }
            } catch (SQLException ex) {
                ex.printStackTrace();
            }

            codigoPedido = -1;

        } finally {
            try {
                if (conexion != null) {
                    conexion.setAutoCommit(true);
                }
            } catch (SQLException e) {
                e.printStackTrace();
            }
        }

        return codigoPedido;
    }

    public List<PedidoBD> obtenerPedidosUsuario(int codigoUsuario) {
        List<PedidoBD> pedidos = new ArrayList<>();

        String sql = "SELECT p.codigo, p.persona, p.fecha, p.importe, p.estado, e.descripcion AS descripcion_estado "
                + "FROM pedidos p "
                + "JOIN estados e ON p.estado = e.codigo "
                + "WHERE p.persona = ? "
                + "ORDER BY p.fecha DESC, p.codigo DESC";

        try (
            PreparedStatement ps = getConexion().prepareStatement(sql)
        ) {
            ps.setInt(1, codigoUsuario);

            try (ResultSet rs = ps.executeQuery()) {
                while (rs.next()) {
                    PedidoBD pedido = new PedidoBD();

                    pedido.setCodigo(rs.getInt("codigo"));
                    pedido.setPersona(rs.getInt("persona"));
                    pedido.setFecha(rs.getString("fecha"));
                    pedido.setImporte(rs.getDouble("importe"));
                    pedido.setEstado(rs.getInt("estado"));
                    pedido.setDescripcionEstado(rs.getString("descripcion_estado"));

                    pedidos.add(pedido);
                }
            }

        } catch (SQLException e) {
            System.out.println("Error obteniendo pedidos del usuario.");
            e.printStackTrace();
        }

        return pedidos;
    }

    public List<DetallePedidoBD> obtenerDetallePedido(int codigoPedido, int codigoUsuario) {
        List<DetallePedidoBD> detalle = new ArrayList<>();

        String sql = "SELECT d.codigo_pedido, d.codigo_producto, pr.nombre AS nombre_producto, "
                + "d.unidades, d.precio_unitario "
                + "FROM detalle d "
                + "JOIN productos pr ON d.codigo_producto = pr.codigo "
                + "JOIN pedidos p ON d.codigo_pedido = p.codigo "
                + "WHERE d.codigo_pedido = ? AND p.persona = ? "
                + "ORDER BY pr.nombre";

        try (
            PreparedStatement ps = getConexion().prepareStatement(sql)
        ) {
            ps.setInt(1, codigoPedido);
            ps.setInt(2, codigoUsuario);

            try (ResultSet rs = ps.executeQuery()) {
                while (rs.next()) {
                    DetallePedidoBD linea = new DetallePedidoBD();

                    linea.setCodigoPedido(rs.getInt("codigo_pedido"));
                    linea.setCodigoProducto(rs.getInt("codigo_producto"));
                    linea.setNombreProducto(rs.getString("nombre_producto"));
                    linea.setUnidades(rs.getInt("unidades"));
                    linea.setPrecioUnitario(rs.getDouble("precio_unitario"));
                    linea.setSubtotal(rs.getInt("unidades") * rs.getDouble("precio_unitario"));

                    detalle.add(linea);
                }
            }

        } catch (SQLException e) {
            System.out.println("Error obteniendo detalle del pedido.");
            e.printStackTrace();
        }

        return detalle;
    }

    public boolean cancelarPedido(int codigoPedido, int codigoUsuario) {
        String sqlComprobarPedido = "SELECT codigo "
                + "FROM pedidos "
                + "WHERE codigo = ? AND persona = ? AND estado = 2";

        String sqlDetalle = "SELECT codigo_producto, unidades "
                + "FROM detalle "
                + "WHERE codigo_pedido = ?";

        String sqlDevolverStock = "UPDATE productos "
                + "SET existencias = existencias + ? "
                + "WHERE codigo = ?";

        String sqlCancelarPedido = "UPDATE pedidos "
                + "SET estado = 1 "
                + "WHERE codigo = ? AND persona = ? AND estado = 2";

        try {
            Connection con = getConexion();
            con.setAutoCommit(false);

            boolean pedidoPendiente = false;

            try (PreparedStatement ps = con.prepareStatement(sqlComprobarPedido)) {
                ps.setInt(1, codigoPedido);
                ps.setInt(2, codigoUsuario);

                try (ResultSet rs = ps.executeQuery()) {
                    pedidoPendiente = rs.next();
                }
            }

            if (!pedidoPendiente) {
                con.rollback();
                return false;
            }

            try (
                PreparedStatement psDetalle = con.prepareStatement(sqlDetalle);
                PreparedStatement psStock = con.prepareStatement(sqlDevolverStock)
            ) {
                psDetalle.setInt(1, codigoPedido);

                try (ResultSet rs = psDetalle.executeQuery()) {
                    while (rs.next()) {
                        int codigoProducto = rs.getInt("codigo_producto");
                        int unidades = rs.getInt("unidades");

                        psStock.setInt(1, unidades);
                        psStock.setInt(2, codigoProducto);
                        psStock.executeUpdate();
                    }
                }
            }

            int filasActualizadas;

            try (PreparedStatement ps = con.prepareStatement(sqlCancelarPedido)) {
                ps.setInt(1, codigoPedido);
                ps.setInt(2, codigoUsuario);

                filasActualizadas = ps.executeUpdate();
            }

            if (filasActualizadas == 1) {
                con.commit();
                return true;
            } else {
                con.rollback();
                return false;
            }

        } catch (SQLException e) {
            System.out.println("Error cancelando pedido y devolviendo stock.");
            e.printStackTrace();

            try {
                if (conexion != null) {
                    conexion.rollback();
                }
            } catch (SQLException ex) {
                ex.printStackTrace();
            }

            return false;

        } finally {
            try {
                if (conexion != null) {
                    conexion.setAutoCommit(true);
                }
            } catch (SQLException e) {
                e.printStackTrace();
            }
        }
    }

    public boolean actualizarDatosUsuario(UsuarioBD usuarioBD) {
        String sql = "UPDATE usuarios "
                + "SET nombre = ?, apellidos = ?, domicilio = ?, poblacion = ?, provincia = ?, cp = ?, telefono = ? "
                + "WHERE codigo = ?";

        try (
            PreparedStatement ps = getConexion().prepareStatement(sql)
        ) {
            ps.setString(1, usuarioBD.getNombre());
            ps.setString(2, usuarioBD.getApellidos());
            ps.setString(3, usuarioBD.getDomicilio());
            ps.setString(4, usuarioBD.getPoblacion());
            ps.setString(5, usuarioBD.getProvincia());
            ps.setString(6, usuarioBD.getCp());
            ps.setString(7, usuarioBD.getTelefono());
            ps.setInt(8, usuarioBD.getCodigo());

            return ps.executeUpdate() == 1;

        } catch (SQLException e) {
            System.out.println("Error actualizando datos del usuario.");
            e.printStackTrace();
        }

        return false;
    }

    public boolean cambiarClaveUsuario(int codigoUsuario, String claveActual, String claveNueva) {
        String sqlComprobar = "SELECT codigo FROM usuarios WHERE codigo = ? AND clave = ?";
        String sqlActualizar = "UPDATE usuarios SET clave = ? WHERE codigo = ?";

        try {
            boolean claveCorrecta = false;

            try (PreparedStatement ps = getConexion().prepareStatement(sqlComprobar)) {
                ps.setInt(1, codigoUsuario);
                ps.setString(2, claveActual);

                try (ResultSet rs = ps.executeQuery()) {
                    claveCorrecta = rs.next();
                }
            }

            if (!claveCorrecta) {
                return false;
            }

            try (PreparedStatement ps = getConexion().prepareStatement(sqlActualizar)) {
                ps.setString(1, claveNueva);
                ps.setInt(2, codigoUsuario);

                return ps.executeUpdate() == 1;
            }

        } catch (SQLException e) {
            System.out.println("Error cambiando la contraseña del usuario.");
            e.printStackTrace();
        }

        return false;
    }

    public boolean guardarMensajeContacto(MensajeContactoBD mensajeContacto) {
        String sql = "INSERT INTO mensajes_contacto "
                + "(nombre, email, telefono, motivo, mensaje) "
                + "VALUES (?, ?, ?, ?, ?)";

        try (
            PreparedStatement ps = getConexion().prepareStatement(sql)
        ) {
            ps.setString(1, mensajeContacto.getNombre());
            ps.setString(2, mensajeContacto.getEmail());
            ps.setString(3, mensajeContacto.getTelefono());
            ps.setString(4, mensajeContacto.getMotivo());
            ps.setString(5, mensajeContacto.getMensaje());

            return ps.executeUpdate() == 1;

        } catch (SQLException e) {
            System.out.println("Error guardando mensaje de contacto.");
            e.printStackTrace();
        }

        return false;
    }

    public boolean actualizarDatosPagoUsuario(int codigoUsuario, String formaPagoPreferida, String titularPago, String ultimosDigitosTarjeta) {
        String sql = "UPDATE usuarios "
                + "SET forma_pago_preferida = ?, titular_pago = ?, ultimos_digitos_tarjeta = ? "
                + "WHERE codigo = ?";

        try (
            PreparedStatement ps = getConexion().prepareStatement(sql)
        ) {
            ps.setString(1, formaPagoPreferida);
            ps.setString(2, titularPago);
            ps.setString(3, ultimosDigitosTarjeta);
            ps.setInt(4, codigoUsuario);

            return ps.executeUpdate() == 1;

        } catch (SQLException e) {
            System.out.println("Error actualizando datos de pago del usuario.");
            e.printStackTrace();
        }

        return false;
    }

    public boolean cancelarProductoPedido(int codigoPedido, int codigoUsuario, int codigoProducto) {
        String sqlComprobarPedido = "SELECT codigo "
                + "FROM pedidos "
                + "WHERE codigo = ? AND persona = ? AND estado = 2";

        String sqlBuscarLinea = "SELECT unidades "
                + "FROM detalle "
                + "WHERE codigo_pedido = ? AND codigo_producto = ?";

        String sqlEliminarLinea = "DELETE FROM detalle "
                + "WHERE codigo_pedido = ? AND codigo_producto = ?";

        String sqlDevolverStock = "UPDATE productos "
                + "SET existencias = existencias + ? "
                + "WHERE codigo = ?";

        String sqlCalcularImporte = "SELECT COALESCE(SUM(unidades * precio_unitario), 0) AS nuevo_importe "
                + "FROM detalle "
                + "WHERE codigo_pedido = ?";

        String sqlContarLineas = "SELECT COUNT(*) AS total_lineas "
                + "FROM detalle "
                + "WHERE codigo_pedido = ?";

        String sqlActualizarImporte = "UPDATE pedidos "
                + "SET importe = ? "
                + "WHERE codigo = ? AND persona = ?";

        String sqlCancelarPedido = "UPDATE pedidos "
                + "SET estado = 1, importe = 0 "
                + "WHERE codigo = ? AND persona = ? AND estado = 2";

        try {
            Connection con = getConexion();
            con.setAutoCommit(false);

            boolean pedidoPendiente = false;

            try (PreparedStatement ps = con.prepareStatement(sqlComprobarPedido)) {
                ps.setInt(1, codigoPedido);
                ps.setInt(2, codigoUsuario);

                try (ResultSet rs = ps.executeQuery()) {
                    pedidoPendiente = rs.next();
                }
            }

            if (!pedidoPendiente) {
                con.rollback();
                return false;
            }

            int unidadesCanceladas = 0;

            try (PreparedStatement ps = con.prepareStatement(sqlBuscarLinea)) {
                ps.setInt(1, codigoPedido);
                ps.setInt(2, codigoProducto);

                try (ResultSet rs = ps.executeQuery()) {
                    if (rs.next()) {
                        unidadesCanceladas = rs.getInt("unidades");
                    }
                }
            }

            if (unidadesCanceladas <= 0) {
                con.rollback();
                return false;
            }

            try (PreparedStatement ps = con.prepareStatement(sqlEliminarLinea)) {
                ps.setInt(1, codigoPedido);
                ps.setInt(2, codigoProducto);
                ps.executeUpdate();
            }

            try (PreparedStatement ps = con.prepareStatement(sqlDevolverStock)) {
                ps.setInt(1, unidadesCanceladas);
                ps.setInt(2, codigoProducto);
                ps.executeUpdate();
            }

            int totalLineas = 0;

            try (PreparedStatement ps = con.prepareStatement(sqlContarLineas)) {
                ps.setInt(1, codigoPedido);

                try (ResultSet rs = ps.executeQuery()) {
                    if (rs.next()) {
                        totalLineas = rs.getInt("total_lineas");
                    }
                }
            }

            if (totalLineas == 0) {
                try (PreparedStatement ps = con.prepareStatement(sqlCancelarPedido)) {
                    ps.setInt(1, codigoPedido);
                    ps.setInt(2, codigoUsuario);
                    ps.executeUpdate();
                }
            } else {
                double nuevoImporte = 0;

                try (PreparedStatement ps = con.prepareStatement(sqlCalcularImporte)) {
                    ps.setInt(1, codigoPedido);

                    try (ResultSet rs = ps.executeQuery()) {
                        if (rs.next()) {
                            nuevoImporte = rs.getDouble("nuevo_importe");
                        }
                    }
                }

                try (PreparedStatement ps = con.prepareStatement(sqlActualizarImporte)) {
                    ps.setDouble(1, nuevoImporte);
                    ps.setInt(2, codigoPedido);
                    ps.setInt(3, codigoUsuario);
                    ps.executeUpdate();
                }
            }

            con.commit();
            return true;

        } catch (SQLException e) {
            System.out.println("Error cancelando producto del pedido.");
            e.printStackTrace();

            try {
                if (conexion != null) {
                    conexion.rollback();
                }
            } catch (SQLException ex) {
                ex.printStackTrace();
            }

            return false;

        } finally {
            try {
                if (conexion != null) {
                    conexion.setAutoCommit(true);
                }
            } catch (SQLException e) {
                e.printStackTrace();
            }
        }
    }
}