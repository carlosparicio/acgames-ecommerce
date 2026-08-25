package tienda;

import java.io.IOException;
import java.io.PrintWriter;

import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServlet;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;

public class Registro extends HttpServlet {

    @Override
    protected void doPost(HttpServletRequest request, HttpServletResponse response)
            throws ServletException, IOException {

        request.setCharacterEncoding("UTF-8");
        response.setContentType("application/json");
        response.setCharacterEncoding("UTF-8");

        String usuario = limpiar(request.getParameter("usuario"));
        String clave = limpiar(request.getParameter("clave"));
        String clave2 = limpiar(request.getParameter("clave2"));
        String nombre = limpiar(request.getParameter("nombre"));
        String apellidos = limpiar(request.getParameter("apellidos"));
        String domicilio = limpiar(request.getParameter("domicilio"));
        String poblacion = limpiar(request.getParameter("poblacion"));
        String provincia = limpiar(request.getParameter("provincia"));
        String cp = limpiar(request.getParameter("cp"));
        String telefono = limpiar(request.getParameter("telefono"));

        PrintWriter out = response.getWriter();

        if (usuario.isEmpty() || clave.isEmpty() || clave2.isEmpty() || nombre.isEmpty() || apellidos.isEmpty()) {
            out.print("{\"ok\":false,\"mensaje\":\"Usuario, contraseña, nombre y apellidos son obligatorios.\"}");
            return;
        }

        if (!clave.equals(clave2)) {
            out.print("{\"ok\":false,\"mensaje\":\"Las contraseñas no coinciden.\"}");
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

        AccesoBD accesoBD = AccesoBD.getInstance();

        if (accesoBD.existeUsuario(usuario)) {
            out.print("{\"ok\":false,\"mensaje\":\"Ya existe un usuario con ese nombre.\"}");
            return;
        }

        String claveHash = UtilSeguridad.sha256(clave);

        UsuarioBD nuevoUsuario = new UsuarioBD();
        nuevoUsuario.setUsuario(usuario);
        nuevoUsuario.setClave(claveHash);
        nuevoUsuario.setNombre(nombre);
        nuevoUsuario.setApellidos(apellidos);
        nuevoUsuario.setDomicilio(domicilio);
        nuevoUsuario.setPoblacion(poblacion);
        nuevoUsuario.setProvincia(provincia);
        nuevoUsuario.setCp(cp);
        nuevoUsuario.setTelefono(telefono);

        boolean registrado = accesoBD.registrarUsuario(nuevoUsuario);

        if (registrado) {
            out.print("{\"ok\":true,\"mensaje\":\"Usuario registrado correctamente. Ya puedes iniciar sesión.\"}");
        } else {
            out.print("{\"ok\":false,\"mensaje\":\"No se ha podido registrar el usuario.\"}");
        }
    }

    private String limpiar(String texto) {
        if (texto == null) {
            return "";
        }
        return texto.trim();
    }
}