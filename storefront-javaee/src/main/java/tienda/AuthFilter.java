package tienda;

import java.io.IOException;

import jakarta.servlet.Filter;
import jakarta.servlet.FilterChain;
import jakarta.servlet.FilterConfig;
import jakarta.servlet.ServletException;
import jakarta.servlet.ServletRequest;
import jakarta.servlet.ServletResponse;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;

public class AuthFilter implements Filter {

    @Override
    public void init(FilterConfig filterConfig) throws ServletException {
        // No necesitamos configuración inicial.
    }

    @Override
    public void doFilter(ServletRequest servletRequest, ServletResponse servletResponse, FilterChain chain)
            throws IOException, ServletException {

        HttpServletRequest request = (HttpServletRequest) servletRequest;
        HttpServletResponse response = (HttpServletResponse) servletResponse;

        response.setCharacterEncoding("UTF-8");

        String token = obtenerToken(request);
        TokenJWT.UsuarioToken usuarioToken = TokenJWT.verificarToken(token);

        if (usuarioToken == null) {
            response.setStatus(HttpServletResponse.SC_UNAUTHORIZED);
            response.setContentType("application/json");
            response.getWriter().print("{\"ok\":false,\"mensaje\":\"Debes iniciar sesión para realizar esta operación.\"}");
            return;
        }

        request.setAttribute("usuarioToken", usuarioToken);
        chain.doFilter(request, response);
    }

    private String obtenerToken(HttpServletRequest request) {
        String cabecera = request.getHeader("Authorization");

        if (cabecera != null && cabecera.startsWith("Bearer ")) {
            return cabecera.substring(7);
        }

        String token = request.getParameter("token");

        if (token != null && !token.trim().isEmpty()) {
            return token;
        }

        return null;
    }

    @Override
    public void destroy() {
        // No necesitamos liberar recursos.
    }
}