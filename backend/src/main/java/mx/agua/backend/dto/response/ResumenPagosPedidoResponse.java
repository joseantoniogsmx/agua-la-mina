package mx.agua.backend.dto.response;
import java.math.BigDecimal;
import java.util.List;
public record ResumenPagosPedidoResponse(Integer pedidoId, BigDecimal totalPedido, BigDecimal totalPagado, BigDecimal saldoPendiente, boolean pagosParcialesHabilitados, List<PagoPedidoResponse> pagos) {}
