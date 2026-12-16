package mx.agua.backend.controller;

import mx.agua.backend.dto.DashboardDTO;
import mx.agua.backend.service.DashboardService;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
public class DashboardController {
    private final DashboardService dashboardService;

    public DashboardController(DashboardService dashboardService) {
        this.dashboardService = dashboardService;
    }

    @GetMapping("/dashboard")
    public DashboardDTO obtenerDashboard(Authentication authentication) {
        boolean puedeConsultarIndicadores = authentication.getAuthorities().stream()
                .anyMatch(authority -> authority.getAuthority().equals("ROLE_ADMINISTRADOR")
                        || authority.getAuthority().equals("ROLE_CAJERO"));
        // El repartidor no recibe cifras globales de clientes, ventas o pedidos.
        return puedeConsultarIndicadores ? dashboardService.obtenerDashboard() : new DashboardDTO();
    }
}
