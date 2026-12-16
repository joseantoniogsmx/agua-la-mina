package mx.agua.backend.dto.response;
import java.math.BigDecimal;
import java.time.LocalDateTime;
public record PagoPedidoResponse(Integer id, BigDecimal importe, String metodo, LocalDateTime fecha, String registradoPor) {}
