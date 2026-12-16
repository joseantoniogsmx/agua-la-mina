package mx.agua.backend.repository;

import mx.agua.backend.model.Pedido;
import mx.agua.backend.model.PedidoEstado;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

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


    long countByEstado(
            PedidoEstado estado
    );


}