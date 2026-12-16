package mx.agua.backend.repository;

import mx.agua.backend.model.IncidenciaEntrega;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface IncidenciaEntregaRepository extends JpaRepository<IncidenciaEntrega, Integer> {
    List<IncidenciaEntrega> findByPedidoIdOrderByFechaDesc(Integer pedidoId);
    @org.springframework.data.jpa.repository.Modifying
    @org.springframework.data.jpa.repository.Query("update IncidenciaEntrega i set i.pedido = null where i.pedido.id = :pedidoId")
    int desvincularPedido(@org.springframework.data.repository.query.Param("pedidoId") Integer pedidoId);
    List<IncidenciaEntrega> findByEnvioIdOrderByFechaDesc(Integer envioId);
    List<IncidenciaEntrega> findAllByOrderByFechaDesc();
}
