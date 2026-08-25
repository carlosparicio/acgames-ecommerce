package tienda;

import java.io.IOException;
import java.io.PrintWriter;
import java.util.ArrayList;
import java.util.List;

import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServlet;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;

public class ProcesarPedido extends HttpServlet {

    @Override
    protected void doPost(HttpServletRequest request, HttpServletResponse response)
            throws ServletException, IOException {

        request.setCharacterEncoding("UTF-8");
        response.setContentType("application/json");
        response.setCharacterEncoding("UTF-8");

        PrintWriter out = response.getWriter();

        TokenJWT.UsuarioToken usuarioToken = (TokenJWT.UsuarioToken) request.getAttribute("usuarioToken");

        if (usuarioToken == null) {
            out.print("{\"ok\":false,\"mensaje\":\"Debes iniciar sesión para finalizar el pedido.\"}");
            return;
        }

        int codigoUsuario = usuarioToken.getCodigo();

        String lineasTexto = limpiar(request.getParameter("lineas"));
        String direccionEnvio = limpiar(request.getParameter("direccionEnvio"));
        String formaPago = limpiar(request.getParameter("formaPago"));
        String titularPago = limpiar(request.getParameter("titularPago"));
        String numeroTarjeta = limpiar(request.getParameter("numeroTarjeta"));
        String ultimosDigitosGuardados = limpiar(request.getParameter("ultimosDigitosTarjeta"));

        if (lineasTexto.isEmpty()) {
            out.print("{\"ok\":false,\"mensaje\":\"El carrito está vacío.\"}");
            return;
        }

        if (direccionEnvio.isEmpty()) {
            out.print("{\"ok\":false,\"mensaje\":\"Debes indicar una dirección de envío.\"}");
            return;
        }

        if (formaPago.isEmpty()) {
            out.print("{\"ok\":false,\"mensaje\":\"Debes seleccionar una forma de pago.\"}");
            return;
        }

        if (!formaPago.equals("tarjeta") && !formaPago.equals("transferencia")) {
            out.print("{\"ok\":false,\"mensaje\":\"La forma de pago no es válida.\"}");
            return;
        }

        String ultimosDigitosTarjeta = "";

        if (formaPago.equals("tarjeta")) {
            if (titularPago.isEmpty()) {
                out.print("{\"ok\":false,\"mensaje\":\"Debes indicar el titular de la tarjeta.\"}");
                return;
            }

            String numeroTarjetaLimpio = numeroTarjeta.replace(" ", "");

            if (!numeroTarjetaLimpio.isEmpty()) {
                if (!numeroTarjetaLimpio.matches("\\d{16}")) {
                    out.print("{\"ok\":false,\"mensaje\":\"El número de tarjeta debe tener 16 dígitos.\"}");
                    return;
                }

                ultimosDigitosTarjeta = numeroTarjetaLimpio.substring(numeroTarjetaLimpio.length() - 4);
            } else {
                if (ultimosDigitosGuardados.isEmpty() || !ultimosDigitosGuardados.matches("\\d{4}")) {
                    out.print("{\"ok\":false,\"mensaje\":\"Debes introducir una tarjeta o tener una tarjeta guardada.\"}");
                    return;
                }

                ultimosDigitosTarjeta = ultimosDigitosGuardados;
            }
        } else {
            titularPago = "";
            ultimosDigitosTarjeta = "";
        }

        List<ProductoCarrito> carrito = new ArrayList<>();

        try {
            String[] lineas = lineasTexto.split(";");

            for (String linea : lineas) {
                if (linea.trim().isEmpty()) {
                    continue;
                }

                String[] partes = linea.split(",");

                if (partes.length != 2) {
                    out.print("{\"ok\":false,\"mensaje\":\"Formato de carrito incorrecto.\"}");
                    return;
                }

                int codigoProducto = Integer.parseInt(partes[0]);
                int unidades = Integer.parseInt(partes[1]);

                if (codigoProducto <= 0 || unidades <= 0) {
                    out.print("{\"ok\":false,\"mensaje\":\"Los datos del carrito no son válidos.\"}");
                    return;
                }

                ProductoCarrito productoCarrito = new ProductoCarrito();
                productoCarrito.setCodigoProducto(codigoProducto);
                productoCarrito.setUnidades(unidades);

                carrito.add(productoCarrito);
            }

        } catch (NumberFormatException e) {
            out.print("{\"ok\":false,\"mensaje\":\"Los datos del carrito no son válidos.\"}");
            return;
        }

        if (carrito.isEmpty()) {
            out.print("{\"ok\":false,\"mensaje\":\"El carrito está vacío.\"}");
            return;
        }

        DatosPedidoBD datosPedido = new DatosPedidoBD();
        datosPedido.setDireccionEnvio(direccionEnvio);
        datosPedido.setFormaPago(formaPago);
        datosPedido.setTitularPago(titularPago);
        datosPedido.setUltimosDigitosTarjeta(ultimosDigitosTarjeta);

        AccesoBD accesoBD = AccesoBD.getInstance();
        int codigoPedido = accesoBD.crearPedido(codigoUsuario, carrito, datosPedido);

        if (codigoPedido > 0) {
            out.print("{");
            out.print("\"ok\":true,");
            out.print("\"mensaje\":\"Pedido formalizado correctamente.\",");
            out.print("\"codigoPedido\":" + codigoPedido + ",");
            out.print("\"direccionEnvio\":\"" + escaparJSON(direccionEnvio) + "\",");
            out.print("\"formaPago\":\"" + escaparJSON(formaPago) + "\",");
            out.print("\"titularPago\":\"" + escaparJSON(titularPago) + "\",");
            out.print("\"ultimosDigitosTarjeta\":\"" + escaparJSON(ultimosDigitosTarjeta) + "\"");
            out.print("}");
        } else {
            out.print("{\"ok\":false,\"mensaje\":\"No se ha podido formalizar el pedido. Revisa las existencias.\"}");
        }
    }

    private String limpiar(String texto) {
        if (texto == null) {
            return "";
        }

        return texto.trim();
    }

    private String escaparJSON(String texto) {
        if (texto == null) {
            return "";
        }

        return texto
                .replace("\\", "\\\\")
                .replace("\"", "\\\"")
                .replace("\n", "\\n")
                .replace("\r", "\\r");
    }
}