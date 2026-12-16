package mx.agua.backend.model;

import jakarta.persistence.*;
import java.math.BigDecimal;
import java.time.LocalDateTime;

/** Registro inmutable de auditoría para pedidos pendientes eliminados. */
@Entity
@Table(name = "pedidos_eliminados")
public class PedidoEliminado {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Integer id;

    @Column(name = "pedido_id_original", nullable = false)
    private Integer pedidoIdOriginal;

    @Column(name = "cliente_nombre", length = 150)
    private String clienteNombre;

    @Column(precision = 10, scale = 2)
    private BigDecimal total;

    @Column(name = "fecha_pedido")
    private LocalDateTime fechaPedido;

    @Column(name = "eliminado_en", nullable = false)
    private LocalDateTime eliminadoEn;

    @Column(name = "eliminado_por", nullable = false, length = 50)
    private String eliminadoPor;

    @Column(name = "detalle_snapshot", columnDefinition = "TEXT")
    private String detalleSnapshot;

    @PrePersist
    void prePersist() {
        if (eliminadoEn == null) eliminadoEn = LocalDateTime.now();
    }

    public Integer getId() { return id; }
    public Integer getPedidoIdOriginal() { return pedidoIdOriginal; }
    public void setPedidoIdOriginal(Integer pedidoIdOriginal) { this.pedidoIdOriginal = pedidoIdOriginal; }
    public String getClienteNombre() { return clienteNombre; }
    public void setClienteNombre(String clienteNombre) { this.clienteNombre = clienteNombre; }
    public BigDecimal getTotal() { return total; }
    public void setTotal(BigDecimal total) { this.total = total; }
    public LocalDateTime getFechaPedido() { return fechaPedido; }
    public void setFechaPedido(LocalDateTime fechaPedido) { this.fechaPedido = fechaPedido; }
    public LocalDateTime getEliminadoEn() { return eliminadoEn; }
    public void setEliminadoEn(LocalDateTime eliminadoEn) { this.eliminadoEn = eliminadoEn; }
    public String getEliminadoPor() { return eliminadoPor; }
    public void setEliminadoPor(String eliminadoPor) { this.eliminadoPor = eliminadoPor; }
    public String getDetalleSnapshot() { return detalleSnapshot; }
    public void setDetalleSnapshot(String detalleSnapshot) { this.detalleSnapshot = detalleSnapshot; }
}
