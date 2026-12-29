package mx.agua.backend.controller;

import mx.agua.backend.dto.response.*;
import mx.agua.backend.service.OperacionPedidoService;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;
import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.List;
import java.util.Map;

@RestController
public class OperacionPedidoController {
    private final OperacionPedidoService operaciones;

    public OperacionPedidoController(OperacionPedidoService operaciones) {
        this.operaciones = operaciones;
    }

    @PostMapping("/pedidos/{id}/cancelar")
    public ResponseEntity<?> cancelar(@PathVariable Integer id, @RequestBody Map<String, String> body, Authentication auth) {
        if (!puedeGestionar(auth)) return ResponseEntity.status(403).body("Solo administración o caja pueden cancelar pedidos.");
        try {
            var pedido = operaciones.cancelarPedido(id, body.get("motivo"), auth.getName());
            return ResponseEntity.ok(Map.of(
                    "pedidoId", pedido.getId(),
                    "estado", pedido.getEstado().name(),
                    "motivoCancelacion", pedido.getMotivoCancelacion(),
                    "canceladoPor", pedido.getCanceladoPor()
            ));
        } catch (IllegalArgumentException ex) { return ResponseEntity.badRequest().body(ex.getMessage()); }
          catch (IllegalStateException ex) { return ResponseEntity.status(409).body(ex.getMessage()); }
    }

    @PostMapping("/pedidos/{id}/pagos")
    public ResponseEntity<?> registrarPago(@PathVariable Integer id, @RequestBody Map<String, String> body, Authentication auth) {
        if (!puedeGestionar(auth) && !operaciones.repartidorTienePedido(id, auth.getName())) {
            return ResponseEntity.status(403).body("No tienes permiso para registrar cobros de este pedido.");
        }
        try {
            BigDecimal importe = new BigDecimal(body.getOrDefault("importe", ""));
            PagoPedidoResponse pago = operaciones.registrarPago(id, importe, body.get("metodo"), auth.getName());
            return ResponseEntity.ok(pago);
        } catch (NumberFormatException ex) { return ResponseEntity.badRequest().body("El importe del pago no es válido."); }
          catch (IllegalArgumentException ex) { return ResponseEntity.badRequest().body(ex.getMessage()); }
          catch (IllegalStateException ex) { return ResponseEntity.status(409).body(ex.getMessage()); }
    }

    @GetMapping("/pedidos/{id}/pagos")
    public ResponseEntity<?> obtenerPagos(@PathVariable Integer id, Authentication auth) {
        if (!puedeGestionar(auth) && !operaciones.repartidorTienePedido(id, auth.getName())) {
            return ResponseEntity.status(403).body("No tienes permiso para consultar los cobros de este pedido.");
        }
        return ResponseEntity.ok(operaciones.obtenerPagos(id));
    }

    @PostMapping("/pedidos/{id}/incidencias")
    public ResponseEntity<?> registrarIncidenciaPedido(@PathVariable Integer id, @RequestBody Map<String, String> body, Authentication auth) {
        if (!puedeGestionar(auth) && !operaciones.repartidorTienePedido(id, auth.getName())) {
            return ResponseEntity.status(403).body("No tienes permiso para registrar incidencias de este pedido.");
        }
        try {
            return ResponseEntity.ok(operaciones.registrarIncidencia(id, null, body.get("tipo"), body.get("descripcion"), auth.getName()));
        } catch (IllegalArgumentException ex) { return ResponseEntity.badRequest().body(ex.getMessage()); }
    }

    @PostMapping("/envios/{id}/incidencias")
    public ResponseEntity<?> registrarIncidenciaEnvio(@PathVariable Integer id, @RequestBody Map<String, String> body, Authentication auth) {
        if (!puedeGestionar(auth) && !operaciones.repartidorTieneEnvio(id, auth.getName())) {
            return ResponseEntity.status(403).body("No tienes permiso para registrar incidencias de este envío.");
        }
        try {
            return ResponseEntity.ok(operaciones.registrarIncidencia(null, id, body.get("tipo"), body.get("descripcion"), auth.getName()));
        } catch (IllegalArgumentException ex) { return ResponseEntity.badRequest().body(ex.getMessage()); }
    }

    @GetMapping("/pedidos/{id}/incidencias")
    public ResponseEntity<?> incidenciasPedido(@PathVariable Integer id, Authentication auth) {
        if (!puedeGestionar(auth) && !operaciones.repartidorTienePedido(id, auth.getName())) {
            return ResponseEntity.status(403).body("No tienes permiso para consultar estas incidencias.");
        }
        return ResponseEntity.ok(operaciones.listarIncidenciasPedido(id));
    }

    @GetMapping("/incidencias")
    public ResponseEntity<?> todasLasIncidencias(Authentication auth) {
        if (!puedeGestionar(auth)) return ResponseEntity.status(403).body("Solo administración o caja pueden consultar el historial general.");
        List<IncidenciaEntregaResponse> incidencias = operaciones.listarIncidencias();
        return ResponseEntity.ok(incidencias);
    }

    @GetMapping("/operaciones/pagos")
    public ResponseEntity<?> todosLosPagos(
            @RequestParam(required = false) String desde,
            @RequestParam(required = false) String hasta,
            Authentication auth) {
        if (!puedeGestionar(auth)) return ResponseEntity.status(403).body("Solo administración o caja pueden consultar el historial general de cobros.");
        try {
            if (desde == null && hasta == null) return ResponseEntity.ok(operaciones.listarPagos());
            if (desde == null || hasta == null) return ResponseEntity.badRequest().body("Debes indicar ambas fechas: desde y hasta.");
            return ResponseEntity.ok(operaciones.listarPagos(LocalDate.parse(desde), LocalDate.parse(hasta)));
        } catch (java.time.format.DateTimeParseException ex) {
            return ResponseEntity.badRequest().body("Las fechas deben tener el formato AAAA-MM-DD.");
        } catch (IllegalArgumentException ex) {
            return ResponseEntity.badRequest().body(ex.getMessage());
        }
    }

    @GetMapping("/operaciones/pagos-parciales")
    public ResponseEntity<?> estadoPagosParciales(Authentication auth) {
        return ResponseEntity.ok(Map.of("habilitados", operaciones.pagosParcialesHabilitados()));
    }

    @PutMapping("/operaciones/pagos-parciales")
    public ResponseEntity<?> configurarPagosParciales(@RequestBody Map<String, Boolean> body, Authentication auth) {
        if (!esAdministrador(auth)) return ResponseEntity.status(403).body("Solo administración puede modificar esta configuración.");
        Boolean habilitados = body.get("habilitados");
        if (habilitados == null) return ResponseEntity.badRequest().body("Debes indicar habilitados.");
        return ResponseEntity.ok(Map.of("habilitados", operaciones.configurarPagosParciales(habilitados)));
    }

    @GetMapping("/operaciones/metodos-pago")
    public ResponseEntity<?> metodosPagoHabilitados() {
        return ResponseEntity.ok(Map.of("metodos", operaciones.metodosPagoHabilitados()));
    }

    @PutMapping("/operaciones/metodos-pago")
    public ResponseEntity<?> configurarMetodosPago(@RequestBody Map<String, List<String>> body, Authentication auth) {
        if (!esAdministrador(auth)) return ResponseEntity.status(403).body("Solo el administrador puede habilitar o deshabilitar métodos de pago.");
        try {
            return ResponseEntity.ok(Map.of("metodos", operaciones.configurarMetodosPago(body.get("metodos"))));
        } catch (IllegalArgumentException ex) {
            return ResponseEntity.badRequest().body(ex.getMessage());
        }
    }

    @GetMapping("/operaciones/alertas")
    public ResponseEntity<?> obtenerConfiguracionAlertas(Authentication auth) {
        if (!esAdministrador(auth)) return ResponseEntity.status(403).body("Solo administración puede consultar la configuración de alarmas.");
        return ResponseEntity.ok(operaciones.obtenerConfiguracionAlertas());
    }

    @PutMapping("/operaciones/alertas")
    public ResponseEntity<?> configurarAlertas(@RequestBody Map<String, Object> body, Authentication auth) {
        if (!esAdministrador(auth)) return ResponseEntity.status(403).body("Solo administración puede modificar la configuración de alarmas.");
        try {
            return ResponseEntity.ok(operaciones.configurarAlertas(body));
        } catch (IllegalArgumentException ex) {
            return ResponseEntity.badRequest().body(ex.getMessage());
        }
    }

    private boolean tieneRol(Authentication auth, String rol) {
        return auth != null && auth.getAuthorities().stream().anyMatch(a -> ("ROLE_" + rol).equalsIgnoreCase(a.getAuthority()));
    }
    private boolean puedeGestionar(Authentication auth) { return tieneRol(auth, "ADMINISTRADOR") || tieneRol(auth, "CAJERO"); }
    private boolean esAdministrador(Authentication auth) { return tieneRol(auth, "ADMINISTRADOR"); }
}
