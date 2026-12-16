package mx.agua.backend.dto.response;

import java.math.BigDecimal;
import java.time.LocalDateTime;

public record PagoPedidoListadoResponse(
        Integer id,
        Integer pedidoId,
        String clienteNombre,
        BigDecimal totalPedido,
        BigDecimal importe,
        String metodo,
        LocalDateTime fecha,
        String registradoPor
) {}
