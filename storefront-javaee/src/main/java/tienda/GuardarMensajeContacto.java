package tienda;

import java.io.IOException;
import java.io.PrintWriter;

import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServlet;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;

public class GuardarMensajeContacto extends HttpServlet {

    @Override
    protected void doPost(HttpServletRequest request, HttpServletResponse response)
            throws ServletException, IOException {

        request.setCharacterEncoding("UTF-8");
        response.setContentType("application/json");
        response.setCharacterEncoding("UTF-8");

        PrintWriter out = response.getWriter();

        String nombre = limpiar(request.getParameter("nombre"));
        String email = limpiar(request.getParameter("email"));
        String telefono = limpiar(request.getParameter("telefono"));
        String motivo = limpiar(request.getParameter("motivo"));
        String mensaje = limpiar(request.getParameter("mensaje"));
        String privacidad = limpiar(request.getParameter("privacidad"));

        if (nombre.isEmpty() || email.isEmpty() || motivo.isEmpty() || mensaje.isEmpty()) {
            out.print("{\"ok\":false,\"mensaje\":\"Nombre, correo electrónico, motivo y mensaje son obligatorios.\"}");
            return;
        }

        if (!email.matches("^[^@\\s]+@[^@\\s]+\\.[^@\\s]+$")) {
            out.print("{\"ok\":false,\"mensaje\":\"Introduce un correo electrónico válido.\"}");
            return;
        }

        if (!telefono.isEmpty() && !telefono.matches("\\d{9}")) {
            out.print("{\"ok\":false,\"mensaje\":\"El teléfono debe tener 9 dígitos.\"}");
            return;
        }

        if (mensaje.length() > 600) {
            out.print("{\"ok\":false,\"mensaje\":\"El mensaje no puede superar los 600 caracteres.\"}");
            return;
        }

        if (!"aceptado".equals(privacidad)) {
            out.print("{\"ok\":false,\"mensaje\":\"Debes aceptar el uso de los datos para responder a tu consulta.\"}");
            return;
        }

        MensajeContactoBD mensajeContacto = new MensajeContactoBD();
        mensajeContacto.setNombre(nombre);
        mensajeContacto.setEmail(email);
        mensajeContacto.setTelefono(telefono);
        mensajeContacto.setMotivo(motivo);
        mensajeContacto.setMensaje(mensaje);

        AccesoBD accesoBD = AccesoBD.getInstance();
        boolean guardado = accesoBD.guardarMensajeContacto(mensajeContacto);

        if (guardado) {
            out.print("{\"ok\":true,\"mensaje\":\"Consulta registrada correctamente. Te responderemos lo antes posible.\"}");
        } else {
            out.print("{\"ok\":false,\"mensaje\":\"No se ha podido registrar la consulta.\"}");
        }
    }

    private String limpiar(String texto) {
        if (texto == null) {
            return "";
        }
        return texto.trim();
    }
}