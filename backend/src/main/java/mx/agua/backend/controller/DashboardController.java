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
        boolean puedeConsultarIndicadores = tieneRol(authentication, "ADMINISTRADOR")
                || tieneRol(authentication, "CAJERO");
        // El repartidor no recibe cifras globales de clientes, ventas o pedidos.
        if (!puedeConsultarIndicadores) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "No tienes permiso para consultar los indicadores generales.");
        }
        return dashboardService.obtenerDashboard();
    }
    private boolean tieneRol(Authentication authentication, String rolEsperado) {
        if (authentication == null) return false;
        return authentication.getAuthorities().stream().anyMatch(authority -> {
            String rol = authority.getAuthority() == null ? "" : authority.getAuthority().trim().toUpperCase();
            while (rol.startsWith("ROLE_")) rol = rol.substring(5);
            return rol.equals(rolEsperado);
        });
    }

    @PutMapping("/dashboard/meta")
    public Map<String, Long> configurarMeta(@RequestBody Map<String, Long> body,
                                             Authentication authentication) {
        boolean administrador = tieneRol(authentication, "ADMINISTRADOR");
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
