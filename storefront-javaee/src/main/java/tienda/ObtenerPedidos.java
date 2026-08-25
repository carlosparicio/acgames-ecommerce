package tienda;

import java.io.IOException;
import java.io.PrintWriter;
import java.util.List;

import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServlet;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;

public class ObtenerPedidos extends HttpServlet {

    @Override
    protected void doGet(HttpServletRequest request, HttpServletResponse response)
            throws ServletException, IOException {

        response.setContentType("application/json");
        response.setCharacterEncoding("UTF-8");

        PrintWriter out = response.getWriter();

        TokenJWT.UsuarioToken usuarioToken = (TokenJWT.UsuarioToken) request.getAttribute("usuarioToken");

        if (usuarioToken == null) {
            out.print("{\"ok\":false,\"mensaje\":\"Debes iniciar sesión para consultar tus pedidos.\"}");
            return;
        }

        int codigoUsuario = usuarioToken.getCodigo();

        AccesoBD accesoBD = AccesoBD.getInstance();
        List<PedidoBD> pedidos = accesoBD.obtenerPedidosUsuario(codigoUsuario);

        out.print("{");
        out.print("\"ok\":true,");
        out.print("\"pedidos\":[");

        for (int i = 0; i < pedidos.size(); i++) {
            PedidoBD p = pedidos.get(i);

            out.print("{");
            out.print("\"codigo\":" + p.getCodigo() + ",");
            out.print("\"persona\":" + p.getPersona() + ",");
            out.print("\"fecha\":\"" + escaparJSON(p.getFecha()) + "\",");
            out.print("\"importe\":" + p.getImporte() + ",");
            out.print("\"estado\":" + p.getEstado() + ",");
            out.print("\"descripcionEstado\":\"" + escaparJSON(p.getDescripcionEstado()) + "\"");
            out.print("}");

            if (i < pedidos.size() - 1) {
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