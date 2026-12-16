package mx.agua.backend.repository;

import mx.agua.backend.model.PagoPedido;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import java.math.BigDecimal;
import java.util.List;

public interface PagoPedidoRepository extends JpaRepository<PagoPedido, Integer> {
    List<PagoPedido> findByPedidoIdOrderByFechaAsc(Integer pedidoId);
    List<PagoPedido> findAllByOrderByFechaDesc();
    boolean existsByPedidoId(Integer pedidoId);
    @Query("select coalesce(sum(p.importe), 0) from PagoPedido p where p.pedido.id = :pedidoId")
    BigDecimal totalPagado(@Param("pedidoId") Integer pedidoId);

    @Query("select coalesce(sum(p.importe), 0) from PagoPedido p")
    BigDecimal obtenerCobrosTotales();
}
