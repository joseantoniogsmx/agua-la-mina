package mx.agua.backend.dto;

import java.math.BigDecimal;

public class DashboardDTO {

    private long clientes;

    private long productos;

    private long pedidosRegistrados;

    private long pedidosPendientes;

    private long pedidosEnRuta;

    private long pedidosEntregados;

    private BigDecimal ventasTotales = BigDecimal.ZERO;
    private long garrafonesHoy;
    private long garrafonesSemana;
    private long garrafonesMes;
    private long garrafonesAnio;
    private long metaDiariaGarrafones = 0;

    public DashboardDTO() {
    }

    public long getClientes() {
        return clientes;
    }

    public void setClientes(long clientes) {
        this.clientes = clientes;
    }

    public long getProductos() {
        return productos;
    }

    public void setProductos(long productos) {
        this.productos = productos;
    }

    public long getPedidosRegistrados() { return pedidosRegistrados; }

    public void setPedidosRegistrados(long pedidosRegistrados) { this.pedidosRegistrados = pedidosRegistrados; }

    public long getPedidosPendientes() {
        return pedidosPendientes;
    }

    public void setPedidosPendientes(long pedidosPendientes) {
        this.pedidosPendientes = pedidosPendientes;
    }

    public long getPedidosEnRuta() {
        return pedidosEnRuta;
    }

    public void setPedidosEnRuta(long pedidosEnRuta) {
        this.pedidosEnRuta = pedidosEnRuta;
    }

    public long getPedidosEntregados() {
        return pedidosEntregados;
    }

    public void setPedidosEntregados(long pedidosEntregados) {
        this.pedidosEntregados = pedidosEntregados;
    }

    public long getGarrafonesHoy() { return garrafonesHoy; }
    public void setGarrafonesHoy(long value) { this.garrafonesHoy = value; }
    public long getGarrafonesSemana() { return garrafonesSemana; }
    public void setGarrafonesSemana(long value) { this.garrafonesSemana = value; }
    public long getGarrafonesMes() { return garrafonesMes; }
    public void setGarrafonesMes(long value) { this.garrafonesMes = value; }
    public long getGarrafonesAnio() { return garrafonesAnio; }
    public void setGarrafonesAnio(long value) { this.garrafonesAnio = value; }
    public long getMetaDiariaGarrafones() { return metaDiariaGarrafones; }
    public void setMetaDiariaGarrafones(long value) { this.metaDiariaGarrafones = value; }

    public BigDecimal getVentasTotales() {
        return ventasTotales;
    }

    public void setVentasTotales(BigDecimal ventasTotales) {
        this.ventasTotales = ventasTotales;
    }

}