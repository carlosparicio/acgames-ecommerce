package tienda;

import java.io.IOException;
import java.io.PrintWriter;

import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServlet;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;

public class CancelarProductoPedido extends HttpServlet {

    @Override
    protected void doPost(HttpServletRequest request, HttpServletResponse response)
            throws ServletException, IOException {

        request.setCharacterEncoding("UTF-8");
        response.setContentType("application/json");
        response.setCharacterEncoding("UTF-8");

        PrintWriter out = response.getWriter();

        TokenJWT.UsuarioToken usuarioToken = (TokenJWT.UsuarioToken) request.getAttribute("usuarioToken");

        if (usuarioToken == null) {
            out.print("{\"ok\":false,\"mensaje\":\"Debes iniciar sesión para cancelar productos de un pedido.\"}");
            return;
        }

        int codigoUsuario = usuarioToken.getCodigo();

        String codigoPedidoTexto = limpiar(request.getParameter("pedido"));
        String codigoProductoTexto = limpiar(request.getParameter("producto"));

        if (codigoPedidoTexto.isEmpty() || codigoProductoTexto.isEmpty()) {
            out.print("{\"ok\":false,\"mensaje\":\"Faltan datos para cancelar el producto del pedido.\"}");
            return;
        }

        int codigoPedido;
        int codigoProducto;

        try {
            codigoPedido = Integer.parseInt(codigoPedidoTexto);
            codigoProducto = Integer.parseInt(codigoProductoTexto);
        } catch (NumberFormatException e) {
            out.print("{\"ok\":false,\"mensaje\":\"Datos no válidos.\"}");
            return;
        }

        if (codigoPedido <= 0 || codigoProducto <= 0) {
            out.print("{\"ok\":false,\"mensaje\":\"Datos no válidos.\"}");
            return;
        }

        AccesoBD accesoBD = AccesoBD.getInstance();
        boolean cancelado = accesoBD.cancelarProductoPedido(codigoPedido, codigoUsuario, codigoProducto);

        if (cancelado) {
            out.print("{\"ok\":true,\"mensaje\":\"Producto cancelado correctamente del pedido.\"}");
        } else {
            out.print("{\"ok\":false,\"mensaje\":\"No se ha podido cancelar el producto. Solo pueden modificarse pedidos pendientes.\"}");
        }
    }

    private String limpiar(String texto) {
        if (texto == null) {
            return "";
        }

        return texto.trim();
    }
}