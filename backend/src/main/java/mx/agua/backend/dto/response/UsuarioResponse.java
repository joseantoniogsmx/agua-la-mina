package mx.agua.backend.dto.response;
import java.util.Set;
public record UsuarioResponse(Integer id, String nombre, String username, boolean activo, Set<String> roles) {}
