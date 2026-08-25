package tienda;

import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.time.Instant;
import java.util.Base64;
import java.util.regex.Matcher;
import java.util.regex.Pattern;

import javax.crypto.Mac;
import javax.crypto.spec.SecretKeySpec;

public class TokenJWT {

    private static final String SECRETO = System.getenv("ACGAMES_JWT_SECRET");
    private static final long DURACION_SEGUNDOS = 60 * 60 * 2; // 2 horas

    public static String crearToken(UsuarioBD usuario) {
        long expiracion = Instant.now().getEpochSecond() + DURACION_SEGUNDOS;

        String header = "{\"alg\":\"HS256\",\"typ\":\"JWT\"}";

        String payload = "{"
                + "\"codigo\":" + usuario.getCodigo() + ","
                + "\"usuario\":\"" + escaparJSON(usuario.getUsuario()) + "\","
                + "\"nombre\":\"" + escaparJSON(usuario.getNombre()) + "\","
                + "\"apellidos\":\"" + escaparJSON(usuario.getApellidos()) + "\","
                + "\"admin\":" + usuario.getAdmin() + ","
                + "\"exp\":" + expiracion
                + "}";

        String headerBase64 = codificarBase64URL(header);
        String payloadBase64 = codificarBase64URL(payload);

        String datos = headerBase64 + "." + payloadBase64;
        String firma = firmar(datos);

        return datos + "." + firma;
    }

    public static UsuarioToken verificarToken(String token) {
        if (token == null || token.trim().isEmpty()) {
            return null;
        }

        String[] partes = token.split("\\.");

        if (partes.length != 3) {
            return null;
        }

        String datos = partes[0] + "." + partes[1];
        String firmaRecibida = partes[2];
        String firmaEsperada = firmar(datos);

        if (!MessageDigest.isEqual(
                firmaRecibida.getBytes(StandardCharsets.UTF_8),
                firmaEsperada.getBytes(StandardCharsets.UTF_8))) {
            return null;
        }

        String payload = decodificarBase64URL(partes[1]);

        long expiracion = extraerLong(payload, "exp");

        if (expiracion <= 0 || Instant.now().getEpochSecond() > expiracion) {
            return null;
        }

        UsuarioToken usuarioToken = new UsuarioToken();

        usuarioToken.setCodigo(extraerInt(payload, "codigo"));
        usuarioToken.setUsuario(extraerString(payload, "usuario"));
        usuarioToken.setNombre(extraerString(payload, "nombre"));
        usuarioToken.setApellidos(extraerString(payload, "apellidos"));
        usuarioToken.setAdmin(extraerInt(payload, "admin"));
        usuarioToken.setExp(expiracion);

        if (usuarioToken.getCodigo() <= 0) {
            return null;
        }

        return usuarioToken;
    }

    private static String firmar(String datos) {
        try {
            Mac mac = Mac.getInstance("HmacSHA256");
            SecretKeySpec clave = new SecretKeySpec(SECRETO.getBytes(StandardCharsets.UTF_8), "HmacSHA256");
            mac.init(clave);

            byte[] firma = mac.doFinal(datos.getBytes(StandardCharsets.UTF_8));

            return Base64.getUrlEncoder()
                    .withoutPadding()
                    .encodeToString(firma);

        } catch (Exception e) {
            throw new RuntimeException("Error firmando token JWT", e);
        }
    }

    private static String codificarBase64URL(String texto) {
        return Base64.getUrlEncoder()
                .withoutPadding()
                .encodeToString(texto.getBytes(StandardCharsets.UTF_8));
    }

    private static String decodificarBase64URL(String texto) {
        byte[] bytes = Base64.getUrlDecoder().decode(texto);
        return new String(bytes, StandardCharsets.UTF_8);
    }

    private static String escaparJSON(String texto) {
        if (texto == null) {
            return "";
        }

        return texto
                .replace("\\", "\\\\")
                .replace("\"", "\\\"")
                .replace("\n", "\\n")
                .replace("\r", "\\r");
    }

    private static String extraerString(String json, String campo) {
        Pattern pattern = Pattern.compile("\"" + campo + "\"\\s*:\\s*\"([^\"]*)\"");
        Matcher matcher = pattern.matcher(json);

        if (matcher.find()) {
            return matcher.group(1);
        }

        return "";
    }

    private static int extraerInt(String json, String campo) {
        Pattern pattern = Pattern.compile("\"" + campo + "\"\\s*:\\s*(\\d+)");
        Matcher matcher = pattern.matcher(json);

        if (matcher.find()) {
            return Integer.parseInt(matcher.group(1));
        }

        return 0;
    }

    private static long extraerLong(String json, String campo) {
        Pattern pattern = Pattern.compile("\"" + campo + "\"\\s*:\\s*(\\d+)");
        Matcher matcher = pattern.matcher(json);

        if (matcher.find()) {
            return Long.parseLong(matcher.group(1));
        }

        return 0;
    }

    public static class UsuarioToken {
        private int codigo;
        private String usuario;
        private String nombre;
        private String apellidos;
        private int admin;
        private long exp;

        public int getCodigo() {
            return codigo;
        }

        public void setCodigo(int codigo) {
            this.codigo = codigo;
        }

        public String getUsuario() {
            return usuario;
        }

        public void setUsuario(String usuario) {
            this.usuario = usuario;
        }

        public String getNombre() {
            return nombre;
        }

        public void setNombre(String nombre) {
            this.nombre = nombre;
        }

        public String getApellidos() {
            return apellidos;
        }

        public void setApellidos(String apellidos) {
            this.apellidos = apellidos;
        }

        public int getAdmin() {
            return admin;
        }

        public void setAdmin(int admin) {
            this.admin = admin;
        }

        public long getExp() {
            return exp;
        }

        public void setExp(long exp) {
            this.exp = exp;
        }
    }
}