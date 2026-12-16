package mx.agua.backend.dto.response;
import java.time.LocalDateTime;
public record IncidenciaEntregaResponse(Integer id, Integer pedidoId, Integer envioId, String tipo, String descripcion, LocalDateTime fecha, String estado, String registradoPor) {}
