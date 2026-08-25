package tienda;

import java.io.IOException;
import java.io.PrintWriter;

import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServlet;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;

public class ActualizarUsuario extends HttpServlet {

    @Override
    protected void doPost(HttpServletRequest request, HttpServletResponse response)
            throws ServletException, IOException {

        request.setCharacterEncoding("UTF-8");
        response.setContentType("application/json");
        response.setCharacterEncoding("UTF-8");

        PrintWriter out = response.getWriter();

        TokenJWT.UsuarioToken usuarioToken = (TokenJWT.UsuarioToken) request.getAttribute("usuarioToken");

        if (usuarioToken == null) {
            out.print("{\"ok\":false,\"mensaje\":\"Debes iniciar sesión para modificar tus datos.\"}");
            return;
        }

        int codigo = usuarioToken.getCodigo();

        String nombre = limpiar(request.getParameter("nombre"));
        String apellidos = limpiar(request.getParameter("apellidos"));
        String domicilio = limpiar(request.getParameter("domicilio"));
        String poblacion = limpiar(request.getParameter("poblacion"));
        String provincia = limpiar(request.getParameter("provincia"));
        String cp = limpiar(request.getParameter("cp"));
        String telefono = limpiar(request.getParameter("telefono"));

        if (nombre.isEmpty() || apellidos.isEmpty()) {
            out.print("{\"ok\":false,\"mensaje\":\"Nombre y apellidos son obligatorios.\"}");
            return;
        }

        if (!cp.isEmpty() && !cp.matches("\\d{5}")) {
            out.print("{\"ok\":false,\"mensaje\":\"El código postal debe tener 5 dígitos.\"}");
            return;
        }

        if (!telefono.isEmpty() && !telefono.matches("\\d{9}")) {
            out.print("{\"ok\":false,\"mensaje\":\"El teléfono debe tener 9 dígitos.\"}");
            return;
        }

        UsuarioBD usuarioBD = new UsuarioBD();
        usuarioBD.setCodigo(codigo);
        usuarioBD.setNombre(nombre);
        usuarioBD.setApellidos(apellidos);
        usuarioBD.setDomicilio(domicilio);
        usuarioBD.setPoblacion(poblacion);
        usuarioBD.setProvincia(provincia);
        usuarioBD.setCp(cp);
        usuarioBD.setTelefono(telefono);

        AccesoBD accesoBD = AccesoBD.getInstance();
        boolean actualizado = accesoBD.actualizarDatosUsuario(usuarioBD);

        if (actualizado) {
            out.print("{");
            out.print("\"ok\":true,");
            out.print("\"mensaje\":\"Datos actualizados correctamente.\",");
            out.print("\"usuario\":{");
            out.print("\"codigo\":" + codigo + ",");
            out.print("\"nombre\":\"" + escaparJSON(nombre) + "\",");
            out.print("\"apellidos\":\"" + escaparJSON(apellidos) + "\",");
            out.print("\"domicilio\":\"" + escaparJSON(domicilio) + "\",");
            out.print("\"poblacion\":\"" + escaparJSON(poblacion) + "\",");
            out.print("\"provincia\":\"" + escaparJSON(provincia) + "\",");
            out.print("\"cp\":\"" + escaparJSON(cp) + "\",");
            out.print("\"telefono\":\"" + escaparJSON(telefono) + "\"");
            out.print("}");
            out.print("}");
        } else {
            out.print("{\"ok\":false,\"mensaje\":\"No se han podido actualizar los datos.\"}");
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