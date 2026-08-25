package tienda;

import java.io.IOException;
import java.io.PrintWriter;
import java.util.List;

import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServlet;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;

public class ObtenerProductos extends HttpServlet {

    @Override
    protected void doGet(HttpServletRequest request, HttpServletResponse response)
            throws ServletException, IOException {

        response.setContentType("application/json");
        response.setCharacterEncoding("UTF-8");

        AccesoBD accesoBD = AccesoBD.getInstance();
        List<ProductoBD> productos = accesoBD.obtenerProductosBD();

        PrintWriter out = response.getWriter();

        out.print("[");
        for (int i = 0; i < productos.size(); i++) {
            ProductoBD p = productos.get(i);

            out.print("{");
            out.print("\"codigo\":" + p.getCodigo() + ",");
            out.print("\"nombre\":\"" + escaparJSON(p.getNombre()) + "\",");
            out.print("\"descripcion\":\"" + escaparJSON(p.getDescripcion()) + "\",");
            out.print("\"precio\":" + p.getPrecio() + ",");
            out.print("\"existencias\":" + p.getExistencias() + ",");
            out.print("\"imagen\":\"" + escaparJSON(p.getImagen()) + "\",");
            out.print("\"categoria\":" + p.getCategoria());
            out.print("}");

            if (i < productos.size() - 1) {
                out.print(",");
            }
        }
        out.print("]");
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