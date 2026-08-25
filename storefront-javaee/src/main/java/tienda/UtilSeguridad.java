package tienda;

import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;

public class UtilSeguridad {

    public static String sha256(String texto) {
        if (texto == null) {
            texto = "";
        }

        try {
            MessageDigest digest = MessageDigest.getInstance("SHA-256");
            byte[] hash = digest.digest(texto.getBytes(StandardCharsets.UTF_8));

            StringBuilder resultado = new StringBuilder();

            for (byte b : hash) {
                resultado.append(String.format("%02x", b));
            }

            return resultado.toString();

        } catch (Exception e) {
            throw new RuntimeException("Error generando SHA-256", e);
        }
    }
}