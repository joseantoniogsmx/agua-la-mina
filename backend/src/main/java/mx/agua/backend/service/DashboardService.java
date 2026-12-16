package mx.agua.backend.service;

import mx.agua.backend.dto.DashboardDTO;
import mx.agua.backend.model.PedidoEstado;
import mx.agua.backend.repository.ClienteRepository;
import mx.agua.backend.repository.PedidoRepository;
import mx.agua.backend.repository.PagoPedidoRepository;
import mx.agua.backend.repository.ProductoRepository;
import org.springframework.stereotype.Service;

import java.math.BigDecimal;

@Service
public class DashboardService {

    private final ClienteRepository clienteRepository;
    private final ProductoRepository productoRepository;
    private final PedidoRepository pedidoRepository;
    private final PagoPedidoRepository pagoPedidoRepository;

    public DashboardService(
            ClienteRepository clienteRepository,
            ProductoRepository productoRepository,
            PedidoRepository pedidoRepository,
            PagoPedidoRepository pagoPedidoRepository) {

        this.clienteRepository = clienteRepository;
        this.productoRepository = productoRepository;
        this.pedidoRepository = pedidoRepository;
        this.pagoPedidoRepository = pagoPedidoRepository;
    }

    public DashboardDTO obtenerDashboard() {

        DashboardDTO dashboard = new DashboardDTO();

        dashboard.setClientes(
                clienteRepository.count()
        );

        dashboard.setProductos(
                productoRepository.count()
        );

        dashboard.setPedidosRegistrados(pedidoRepository.count());

        dashboard.setPedidosPendientes(
                pedidoRepository.countByEstado(PedidoEstado.PENDIENTE)
        );

        dashboard.setPedidosEnRuta(
                pedidoRepository.countByEstado(PedidoEstado.EN_RUTA)
        );

        dashboard.setPedidosEntregados(
                pedidoRepository.countByEstado(PedidoEstado.ENTREGADO)
        );

        // Solo se consideran cobros realmente registrados, nunca el total nominal de pedidos.
        BigDecimal ventas = pagoPedidoRepository.obtenerCobrosTotales();
        dashboard.setVentasTotales(ventas);

        return dashboard;
    }

}