package tienda;

import java.io.IOException;
import java.io.PrintWriter;

import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServlet;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;

public class CambiarClave extends HttpServlet {

    @Override
    protected void doPost(HttpServletRequest request, HttpServletResponse response)
            throws ServletException, IOException {

        request.setCharacterEncoding("UTF-8");
        response.setContentType("application/json");
        response.setCharacterEncoding("UTF-8");

        PrintWriter out = response.getWriter();

        TokenJWT.UsuarioToken usuarioToken = (TokenJWT.UsuarioToken) request.getAttribute("usuarioToken");

        if (usuarioToken == null) {
            out.print("{\"ok\":false,\"mensaje\":\"Debes iniciar sesión para cambiar la contraseña.\"}");
            return;
        }

        int codigo = usuarioToken.getCodigo();

        String claveActual = limpiar(request.getParameter("claveActual"));
        String claveNueva = limpiar(request.getParameter("claveNueva"));
        String claveNueva2 = limpiar(request.getParameter("claveNueva2"));

        if (claveActual.isEmpty() || claveNueva.isEmpty() || claveNueva2.isEmpty()) {
            out.print("{\"ok\":false,\"mensaje\":\"Debes rellenar todos los campos.\"}");
            return;
        }

        if (!claveNueva.equals(claveNueva2)) {
            out.print("{\"ok\":false,\"mensaje\":\"Las nuevas contraseñas no coinciden.\"}");
            return;
        }

        if (claveNueva.length() > 40) {
            out.print("{\"ok\":false,\"mensaje\":\"La contraseña no puede superar los 40 caracteres.\"}");
            return;
        }

        String claveActualHash = UtilSeguridad.sha256(claveActual);
        String claveNuevaHash = UtilSeguridad.sha256(claveNueva);

        AccesoBD accesoBD = AccesoBD.getInstance();
        boolean cambiada = accesoBD.cambiarClaveUsuario(codigo, claveActualHash, claveNuevaHash);

        if (cambiada) {
            out.print("{\"ok\":true,\"mensaje\":\"Contraseña actualizada correctamente.\"}");
        } else {
            out.print("{\"ok\":false,\"mensaje\":\"La contraseña actual no es correcta.\"}");
        }
    }

    private String limpiar(String texto) {
        if (texto == null) {
            return "";
        }
        return texto.trim();
    }
}