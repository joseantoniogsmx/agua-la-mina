package mx.agua.backend.repository;

import mx.agua.backend.model.Pedido;
import mx.agua.backend.model.PedidoEstado;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.time.LocalDateTime;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

public interface PedidoRepository extends JpaRepository<Pedido, Integer> {

    List<Pedido> findByEstado(PedidoEstado estado);


    List<Pedido> findByEstadoOrderByFechaAsc(
            PedidoEstado estado
    );


    List<Pedido> findByEstadoAndPrioridadOrderByFechaAsc(
            PedidoEstado estado,
            String prioridad
    );


    List<Pedido> findByEnvioId(
            Integer envioId
    );


    @Query("select coalesce(sum(d.cantidad), 0) from DetallePedido d where d.pedido.estado = :estado and d.pedido.fecha >= :desde and d.pedido.fecha < :hasta")
    Long sumarUnidadesEntregadasEntre(@Param("estado") PedidoEstado estado,
                                      @Param("desde") LocalDateTime desde,
                                      @Param("hasta") LocalDateTime hasta);

    long countByEstado(
            PedidoEstado estado
    );


}