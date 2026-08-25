package tienda;

import java.io.IOException;
import java.io.PrintWriter;

import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServlet;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;

public class Login extends HttpServlet {

    @Override
    protected void doPost(HttpServletRequest request, HttpServletResponse response)
            throws ServletException, IOException {

        request.setCharacterEncoding("UTF-8");
        response.setContentType("application/json");
        response.setCharacterEncoding("UTF-8");

        String usuario = limpiar(request.getParameter("usuario"));
        String clave = limpiar(request.getParameter("clave"));

        PrintWriter out = response.getWriter();

        if (usuario.isEmpty() || clave.isEmpty()) {
            out.print("{\"ok\":false,\"mensaje\":\"Debes introducir usuario y contraseña.\"}");
            return;
        }

        String claveHash = UtilSeguridad.sha256(clave);

        AccesoBD accesoBD = AccesoBD.getInstance();
        UsuarioBD usuarioBD = accesoBD.comprobarUsuario(usuario, claveHash);

        if (usuarioBD == null) {
            out.print("{\"ok\":false,\"mensaje\":\"Usuario o contraseña incorrectos.\"}");
            return;
        }

        if (usuarioBD.getActivo() != 1) {
            out.print("{\"ok\":false,\"mensaje\":\"El usuario está desactivado.\"}");
            return;
        }

        String token = TokenJWT.crearToken(usuarioBD);

        out.print("{");
        out.print("\"ok\":true,");
        out.print("\"mensaje\":\"Login correcto.\",");
        out.print("\"token\":\"" + escaparJSON(token) + "\",");
        out.print("\"usuario\":{");
        out.print("\"codigo\":" + usuarioBD.getCodigo() + ",");
        out.print("\"usuario\":\"" + escaparJSON(usuarioBD.getUsuario()) + "\",");
        out.print("\"nombre\":\"" + escaparJSON(usuarioBD.getNombre()) + "\",");
        out.print("\"apellidos\":\"" + escaparJSON(usuarioBD.getApellidos()) + "\",");
        out.print("\"admin\":" + usuarioBD.getAdmin() + ",");
        out.print("\"domicilio\":\"" + escaparJSON(usuarioBD.getDomicilio()) + "\",");
        out.print("\"poblacion\":\"" + escaparJSON(usuarioBD.getPoblacion()) + "\",");
        out.print("\"provincia\":\"" + escaparJSON(usuarioBD.getProvincia()) + "\",");
        out.print("\"cp\":\"" + escaparJSON(usuarioBD.getCp()) + "\",");
        out.print("\"telefono\":\"" + escaparJSON(usuarioBD.getTelefono()) + "\",");
        out.print("\"formaPagoPreferida\":\"" + escaparJSON(usuarioBD.getFormaPagoPreferida()) + "\",");
        out.print("\"titularPago\":\"" + escaparJSON(usuarioBD.getTitularPago()) + "\",");
        out.print("\"ultimosDigitosTarjeta\":\"" + escaparJSON(usuarioBD.getUltimosDigitosTarjeta()) + "\"");
        out.print("}");
        out.print("}");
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