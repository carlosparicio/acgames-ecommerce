package tienda;

import java.io.IOException;
import java.io.PrintWriter;

import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServlet;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;

public class ActualizarPagoUsuario extends HttpServlet {

    @Override
    protected void doPost(HttpServletRequest request, HttpServletResponse response)
            throws ServletException, IOException {

        request.setCharacterEncoding("UTF-8");
        response.setContentType("application/json");
        response.setCharacterEncoding("UTF-8");

        PrintWriter out = response.getWriter();

        TokenJWT.UsuarioToken usuarioToken = (TokenJWT.UsuarioToken) request.getAttribute("usuarioToken");

        if (usuarioToken == null) {
            out.print("{\"ok\":false,\"mensaje\":\"Debes iniciar sesión para modificar tus datos de pago.\"}");
            return;
        }

        int codigoUsuario = usuarioToken.getCodigo();

        String formaPago = limpiar(request.getParameter("formaPago"));
        String titularPago = limpiar(request.getParameter("titularPago"));
        String numeroTarjeta = limpiar(request.getParameter("numeroTarjeta"));
        String ultimosDigitosTarjeta = limpiar(request.getParameter("ultimosDigitosTarjeta"));

        if (formaPago.isEmpty()) {
            titularPago = "";
            ultimosDigitosTarjeta = "";
        } else if (!formaPago.equals("tarjeta") && !formaPago.equals("transferencia")) {
            out.print("{\"ok\":false,\"mensaje\":\"La forma de pago no es válida.\"}");
            return;
        }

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
            }

            if (ultimosDigitosTarjeta.isEmpty() || !ultimosDigitosTarjeta.matches("\\d{4}")) {
                out.print("{\"ok\":false,\"mensaje\":\"Debes indicar una tarjeta válida para guardar este método de pago.\"}");
                return;
            }
        }

        if (formaPago.equals("transferencia")) {
            titularPago = "";
            ultimosDigitosTarjeta = "";
        }

        AccesoBD accesoBD = AccesoBD.getInstance();

        boolean actualizado = accesoBD.actualizarDatosPagoUsuario(
                codigoUsuario,
                formaPago,
                titularPago,
                ultimosDigitosTarjeta
        );

        if (actualizado) {
            out.print("{");
            out.print("\"ok\":true,");
            out.print("\"mensaje\":\"Datos de pago actualizados correctamente.\",");
            out.print("\"pago\":{");
            out.print("\"formaPagoPreferida\":\"" + escaparJSON(formaPago) + "\",");
            out.print("\"titularPago\":\"" + escaparJSON(titularPago) + "\",");
            out.print("\"ultimosDigitosTarjeta\":\"" + escaparJSON(ultimosDigitosTarjeta) + "\"");
            out.print("}");
            out.print("}");
        } else {
            out.print("{\"ok\":false,\"mensaje\":\"No se han podido actualizar los datos de pago.\"}");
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