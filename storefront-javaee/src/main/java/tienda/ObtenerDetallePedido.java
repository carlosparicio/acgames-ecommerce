package tienda;

import java.io.IOException;
import java.io.PrintWriter;
import java.util.List;

import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServlet;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;

public class ObtenerDetallePedido extends HttpServlet {

    @Override
    protected void doGet(HttpServletRequest request, HttpServletResponse response)
            throws ServletException, IOException {

        response.setContentType("application/json");
        response.setCharacterEncoding("UTF-8");

        PrintWriter out = response.getWriter();

        TokenJWT.UsuarioToken usuarioToken = (TokenJWT.UsuarioToken) request.getAttribute("usuarioToken");

        if (usuarioToken == null) {
            out.print("{\"ok\":false,\"mensaje\":\"Debes iniciar sesión para consultar el detalle del pedido.\"}");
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
        List<DetallePedidoBD> detalle = accesoBD.obtenerDetallePedido(codigoPedido, codigoUsuario);

        out.print("{");
        out.print("\"ok\":true,");
        out.print("\"detalle\":[");

        for (int i = 0; i < detalle.size(); i++) {
            DetallePedidoBD d = detalle.get(i);

            out.print("{");
            out.print("\"codigoPedido\":" + d.getCodigoPedido() + ",");
            out.print("\"codigoProducto\":" + d.getCodigoProducto() + ",");
            out.print("\"nombreProducto\":\"" + escaparJSON(d.getNombreProducto()) + "\",");
            out.print("\"unidades\":" + d.getUnidades() + ",");
            out.print("\"precioUnitario\":" + d.getPrecioUnitario() + ",");
            out.print("\"subtotal\":" + d.getSubtotal());
            out.print("}");

            if (i < detalle.size() - 1) {
                out.print(",");
            }
        }

        out.print("]");
        out.print("}");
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