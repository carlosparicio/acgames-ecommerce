package tienda;

public class ProductoCarrito {
    private int codigoProducto;
    private int unidades;

    public ProductoCarrito() {
    }

    public ProductoCarrito(int codigoProducto, int unidades) {
        this.codigoProducto = codigoProducto;
        this.unidades = unidades;
    }

    public int getCodigoProducto() {
        return codigoProducto;
    }

    public void setCodigoProducto(int codigoProducto) {
        this.codigoProducto = codigoProducto;
    }

    public int getUnidades() {
        return unidades;
    }

    public void setUnidades(int unidades) {
        this.unidades = unidades;
    }
}