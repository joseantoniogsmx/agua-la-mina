package mx.agua.backend.service;

import mx.agua.backend.dto.DashboardDTO;
import mx.agua.backend.model.PedidoEstado;
import mx.agua.backend.repository.ClienteRepository;
import mx.agua.backend.repository.PedidoRepository;
import mx.agua.backend.repository.PagoPedidoRepository;
import mx.agua.backend.repository.ProductoRepository;
import mx.agua.backend.repository.ConfiguracionRepository;
import mx.agua.backend.model.Configuracion;
import java.time.LocalDate;
import java.time.DayOfWeek;
import java.time.LocalDateTime;
import org.springframework.stereotype.Service;

import java.math.BigDecimal;

@Service
public class DashboardService {

    private final ClienteRepository clienteRepository;
    private final ProductoRepository productoRepository;
    private final PedidoRepository pedidoRepository;
    private final PagoPedidoRepository pagoPedidoRepository;
    private final ConfiguracionRepository configuracionRepository;

    public DashboardService(
            ClienteRepository clienteRepository,
            ProductoRepository productoRepository,
            PedidoRepository pedidoRepository,
            PagoPedidoRepository pagoPedidoRepository,
            ConfiguracionRepository configuracionRepository) {

        this.clienteRepository = clienteRepository;
        this.productoRepository = productoRepository;
        this.pedidoRepository = pedidoRepository;
        this.pagoPedidoRepository = pagoPedidoRepository;
        this.configuracionRepository = configuracionRepository;
    }

    public DashboardDTO obtenerDashboard() {

        DashboardDTO dashboard = new DashboardDTO();

        dashboard.setClientes(
                clienteRepository.findByActivoTrueOrActivoIsNull().size()
        );
        dashboard.setProductos(productoRepository.countByActivoTrue());

        // El tablero mide unidades efectivamente entregadas. Los pedidos cancelados
        // y los que siguen pendientes/en ruta no se consideran ventas.
        LocalDate hoy = LocalDate.now();
        LocalDate inicioSemana = hoy.with(DayOfWeek.MONDAY);
        dashboard.setGarrafonesHoy(unidadesEntregadas(hoy, hoy.plusDays(1)));
        dashboard.setGarrafonesSemana(unidadesEntregadas(inicioSemana, inicioSemana.plusWeeks(1)));
        dashboard.setGarrafonesMes(unidadesEntregadas(hoy.withDayOfMonth(1), hoy.withDayOfMonth(1).plusMonths(1)));
        dashboard.setGarrafonesAnio(unidadesEntregadas(hoy.withDayOfYear(1), hoy.withDayOfYear(1).plusYears(1)));
        long meta = configuracionRepository.findById("META_DIARIA_GARRAFONES")
                .map(Configuracion::getValor).map(valor -> {
                    try { return Long.parseLong(valor); } catch (NumberFormatException ex) { return 0L; }
                }).orElse(0L);
        dashboard.setMetaDiariaGarrafones(meta);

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
        dashboard.setVentasTotales(ventas == null ? BigDecimal.ZERO : ventas);

        return dashboard;
    }

    private long unidadesEntregadas(LocalDate desde, LocalDate hasta) {
        Long unidades = pedidoRepository.sumarUnidadesEntregadasEntre(
                PedidoEstado.ENTREGADO,
                desde.atStartOfDay(),
                hasta.atStartOfDay()
        );
        return unidades == null ? 0L : unidades;
    }
}