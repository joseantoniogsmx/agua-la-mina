package mx.agua.backend.controller;

import mx.agua.backend.dto.request.UsuarioRequest;
import mx.agua.backend.dto.response.UsuarioResponse;
import mx.agua.backend.model.Usuario;
import mx.agua.backend.service.UsuarioService;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import java.util.List;
import java.util.Set;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/usuarios")
public class UsuarioController {
 private final UsuarioService service;
 public UsuarioController(UsuarioService service){this.service=service;}
 @GetMapping public List<UsuarioResponse> listar(){return service.listarUsuarios().stream().map(this::dto).toList();}
 @PostMapping public ResponseEntity<?> crear(@RequestBody UsuarioRequest r){
  try { validarRoles(r.getRoles()); Usuario u=service.crearUsuarioConRoles(r.getNombre(),r.getUsername(),r.getPassword(),r.getRoles()); return ResponseEntity.status(HttpStatus.CREATED).body(dto(u)); }
  catch(IllegalArgumentException e){return ResponseEntity.badRequest().body(e.getMessage());}
 }
 @PutMapping("/{id}") public ResponseEntity<?> actualizar(@PathVariable Integer id,@RequestBody UsuarioRequest r){
  try {service.actualizarDatos(id,r.getNombre(),r.getUsername(),r.getPassword()); if(r.getRoles()!=null) service.actualizarRoles(id,r.getRoles()); if(r.getActivo()!=null) service.cambiarEstado(id,r.getActivo()); return ResponseEntity.ok(dto(service.obtenerPorId(id)));}
  catch(IllegalArgumentException e){return ResponseEntity.badRequest().body(e.getMessage());}
  catch(RuntimeException e){return ResponseEntity.status(404).body(e.getMessage());}
 }
 @PatchMapping("/{id}/estado") public ResponseEntity<?> estado(@PathVariable Integer id,@RequestBody UsuarioRequest r){
  try {if(r.getActivo()==null)return ResponseEntity.badRequest().body("Indica el estado activo."); service.cambiarEstado(id,r.getActivo()); return ResponseEntity.ok(dto(service.obtenerPorId(id)));}
  catch(RuntimeException e){return ResponseEntity.status(404).body(e.getMessage());}
 }
 private void validarRoles(Set<String> roles){if(roles==null||roles.isEmpty())throw new IllegalArgumentException("Selecciona al menos un rol."); for(String r:roles)if(!Set.of("ADMINISTRADOR","CAJERO","REPARTIDOR").contains(r))throw new IllegalArgumentException("Rol no válido: "+r);}
 private UsuarioResponse dto(Usuario u){return new UsuarioResponse(u.getId(),u.getNombre(),u.getUsername(),Boolean.TRUE.equals(u.getActivo()),u.getRoles().stream().map(r->r.getNombre()).collect(Collectors.toSet()));}
}
