package tienda;

import java.io.IOException;
import java.io.PrintWriter;

import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServlet;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;

public class CancelarPedido extends HttpServlet {

    @Override
    protected void doPost(HttpServletRequest request, HttpServletResponse response)
            throws ServletException, IOException {

        request.setCharacterEncoding("UTF-8");
        response.setContentType("application/json");
        response.setCharacterEncoding("UTF-8");

        PrintWriter out = response.getWriter();

        TokenJWT.UsuarioToken usuarioToken = (TokenJWT.UsuarioToken) request.getAttribute("usuarioToken");

        if (usuarioToken == null) {
            out.print("{\"ok\":false,\"mensaje\":\"Debes iniciar sesión para cancelar pedidos.\"}");
            return;
        }

        String codigoPedidoTexto = request.getParameter("pedido");

        if (codigoPedidoTexto == null || codigoPedidoTexto.trim().isEmpty()) {
            out.print("{\"ok\":false,\"mensaje\":\"Falta el código del pedido.\"}");
            return;
        }

        int codigoPedido;
        int codigoUsuario = usuarioToken.getCodigo();

        try {
            codigoPedido = Integer.parseInt(codigoPedidoTexto);
        } catch (NumberFormatException e) {
            out.print("{\"ok\":false,\"mensaje\":\"Pedido no válido.\"}");
            return;
        }

        AccesoBD accesoBD = AccesoBD.getInstance();
        boolean cancelado = accesoBD.cancelarPedido(codigoPedido, codigoUsuario);

        if (cancelado) {
            out.print("{\"ok\":true,\"mensaje\":\"Pedido cancelado correctamente.\"}");
        } else {
            out.print("{\"ok\":false,\"mensaje\":\"No se ha podido cancelar el pedido. Solo pueden cancelarse pedidos pendientes.\"}");
        }
    }
}