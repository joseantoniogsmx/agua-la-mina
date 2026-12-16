package mx.agua.backend.controller;

import mx.agua.backend.dto.DashboardDTO;
import mx.agua.backend.service.DashboardService;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.http.HttpStatus;
import org.springframework.web.server.ResponseStatusException;
import mx.agua.backend.model.Configuracion;
import mx.agua.backend.repository.ConfiguracionRepository;
import java.util.Map;
import org.springframework.web.bind.annotation.RestController;

@RestController
public class DashboardController {
    private final DashboardService dashboardService;
    private final ConfiguracionRepository configuracionRepository;

    public DashboardController(DashboardService dashboardService, ConfiguracionRepository configuracionRepository) {
        this.dashboardService = dashboardService;
        this.configuracionRepository = configuracionRepository;
    }

    @GetMapping("/dashboard")
    public DashboardDTO obtenerDashboard(Authentication authentication) {
        boolean puedeConsultarIndicadores = authentication != null && authentication.getAuthorities().stream()
                .anyMatch(authority -> authority.getAuthority().equals("ROLE_ADMINISTRADOR")
                        || authority.getAuthority().equals("ROLE_CAJERO"));
        // El repartidor no recibe cifras globales de clientes, ventas o pedidos.
        return puedeConsultarIndicadores ? dashboardService.obtenerDashboard() : new DashboardDTO();
    }
    @PutMapping("/dashboard/meta")
    public Map<String, Long> configurarMeta(@RequestBody Map<String, Long> body,
                                             Authentication authentication) {
        boolean administrador = authentication != null && authentication.getAuthorities().stream()
                .anyMatch(a -> "ROLE_ADMINISTRADOR".equals(a.getAuthority()));
        if (!administrador) throw new ResponseStatusException(HttpStatus.FORBIDDEN, "Solo el administrador puede configurar la meta.");
        Long meta = body == null ? null : body.get("metaDiariaGarrafones");
        if (meta == null || meta < 1 || meta > 100000) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "La meta debe ser un número entre 1 y 100000.");
        }
        Configuracion setting = configuracionRepository.findById("META_DIARIA_GARRAFONES").orElseGet(Configuracion::new);
        setting.setClave("META_DIARIA_GARRAFONES");
        setting.setValor(meta.toString());
        configuracionRepository.save(setting);
        return Map.of("metaDiariaGarrafones", meta);
    }
}
