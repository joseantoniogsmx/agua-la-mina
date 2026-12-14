package mx.agua.backend.controller;

import mx.agua.backend.dto.response.EnvioResponse;
import mx.agua.backend.dto.response.RepartidorResponse;
import mx.agua.backend.model.EnvioEstado;
import mx.agua.backend.service.EnvioService;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import mx.agua.backend.repository.UsuarioRepository;
import mx.agua.backend.model.Usuario;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/envios")
@CrossOrigin(origins = "*")
public class EnvioController {

    private final EnvioService envioService;
    private final UsuarioRepository usuarioRepository;

    public EnvioController(
            EnvioService envioService,
            UsuarioRepository usuarioRepository) {

        this.envioService = envioService;
        this.usuarioRepository = usuarioRepository;

    }


    /** Lista los usuarios activos que pueden realizar repartos. */
    @GetMapping("/repartidores")
    public ResponseEntity<?> listarRepartidores(Authentication auth) {
        if (!puedeGestionarEnvios(auth)) return ResponseEntity.status(403).body("No tienes permiso para consultar repartidores.");
        return ResponseEntity.ok(envioService.listarRepartidores());
    }

    /** Asigna un repartidor a un envío. */
    @PutMapping("/{id}/repartidor")
    public ResponseEntity<?> asignarRepartidor(
            @PathVariable Integer id,
            @RequestBody Map<String, Integer> body,
            Authentication auth) {
        if (!puedeGestionarEnvios(auth)) return ResponseEntity.status(403).body("No tienes permiso para asignar repartidores.");
        try {
            Integer repartidorId = body.get("repartidorId");
            if (repartidorId == null) {
                return ResponseEntity.badRequest().body("Debes indicar repartidorId.");
            }
            return ResponseEntity.ok(
                    envioService.asignarRepartidor(id, repartidorId)
            );
        } catch (IllegalArgumentException | IllegalStateException ex) {
            return ResponseEntity.badRequest().body(ex.getMessage());
        } catch (RuntimeException ex) {
            return ResponseEntity.status(404).body(ex.getMessage());
        }
    }

    /** Consulta los envíos asignados a un repartidor. */
    @GetMapping("/repartidor/{repartidorId}")
    public ResponseEntity<?> listarPorRepartidor(
            @PathVariable Integer repartidorId, Authentication auth) {
        if (esRepartidor(auth)) {
            Integer propioId = obtenerUsuarioActual(auth).getId();
            return ResponseEntity.ok(envioService.listarPorRepartidor(propioId));
        }
        if (!puedeGestionarEnvios(auth)) return ResponseEntity.status(403).body("No tienes permiso para consultar estos envíos.");
        return ResponseEntity.ok(envioService.listarPorRepartidor(repartidorId));
    }

    /**
     * Lista todos los envíos.
     */
    @GetMapping
    public ResponseEntity<?> listar(Authentication auth) {
        if (puedeGestionarEnvios(auth)) return ResponseEntity.ok(envioService.listar());
        if (esRepartidor(auth)) return ResponseEntity.ok(envioService.listarPorRepartidor(obtenerUsuarioActual(auth).getId()));
        return ResponseEntity.status(403).body("No tienes permiso para consultar envíos.");
    }


    /**
     * Obtiene un envío por ID.
     */
    @GetMapping("/{id}")
    public ResponseEntity<?> buscarPorId(
            @PathVariable Integer id, Authentication auth) {

        try {
            EnvioResponse envio = envioService.buscarPorId(id);
            if (!puedeGestionarEnvios(auth) && (!esRepartidor(auth) ||
                    envio.getRepartidorId() == null || !envio.getRepartidorId().equals(obtenerUsuarioActual(auth).getId()))) {
                return ResponseEntity.status(404).body("Envío no encontrado.");
            }
            return ResponseEntity.ok(envio);

        } catch (RuntimeException ex) {

            return ResponseEntity
                    .status(404)
                    .body(ex.getMessage());

        }

    }


    /**
     * Obtiene un envío por folio.
     */
    @GetMapping("/folio/{folio}")
    public ResponseEntity<?> buscarPorFolio(
            @PathVariable String folio, Authentication auth) {

        try {
            EnvioResponse envio = envioService.buscarPorFolio(folio);
            if (!puedeGestionarEnvios(auth) && (!esRepartidor(auth) ||
                    envio.getRepartidorId() == null || !envio.getRepartidorId().equals(obtenerUsuarioActual(auth).getId()))) {
                return ResponseEntity.status(404).body("Envío no encontrado.");
            }
            return ResponseEntity.ok(envio);

        } catch (RuntimeException ex) {

            return ResponseEntity
                    .status(404)
                    .body(ex.getMessage());

        }

    }


    /**
     * Lista envíos por estado.
     */
    @GetMapping("/estado/{estado}")
    public ResponseEntity<?> listarPorEstado(
            @PathVariable String estado, Authentication auth) {

        try {

            EnvioEstado envioEstado =
                    EnvioEstado.valueOf(
                            estado.toUpperCase()
                    );

            List<EnvioResponse> envios = envioService.listarPorEstado(envioEstado);
            if (esRepartidor(auth)) {
                Integer propioId = obtenerUsuarioActual(auth).getId();
                envios = envios.stream().filter(e -> propioId.equals(e.getRepartidorId())).toList();
            } else if (!puedeGestionarEnvios(auth)) {
                return ResponseEntity.status(403).body("No tienes permiso para consultar envíos.");
            }
            return ResponseEntity.ok(envios);

        } catch (IllegalArgumentException ex) {

            return ResponseEntity
                    .badRequest()
                    .body(
                            "Estado de envío no válido: "
                                    + estado
                    );

        }

    }


    private Usuario obtenerUsuarioActual(Authentication auth) {
        if (auth == null) throw new IllegalStateException("Sesión no válida.");
        return usuarioRepository.findByUsername(auth.getName())
                .orElseThrow(() -> new IllegalStateException("Usuario autenticado no encontrado."));
    }

    private boolean tieneRol(Authentication auth, String rol) {
        return auth != null && auth.getAuthorities().stream()
                .anyMatch(a -> ("ROLE_" + rol).equalsIgnoreCase(a.getAuthority()));
    }

    private boolean esRepartidor(Authentication auth) {
        return tieneRol(auth, "REPARTIDOR") && !puedeGestionarEnvios(auth);
    }

    private boolean puedeGestionarEnvios(Authentication auth) {
        return tieneRol(auth, "ADMINISTRADOR") || tieneRol(auth, "CAJERO");
    }
}