package mx.agua.backend.controller;

import mx.agua.backend.model.Producto;
import mx.agua.backend.repository.ProductoRepository;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.math.BigDecimal;
import java.util.Comparator;
import java.util.List;

@RestController
@RequestMapping("/productos")
public class ProductoController {

    private final ProductoRepository productoRepository;

    public ProductoController(ProductoRepository productoRepository) {
        this.productoRepository = productoRepository;
    }

    @GetMapping
    public List<Producto> listarProductos() {
        return productoRepository.findAll().stream()
                .sorted(Comparator.comparing(
                        Producto::getOrdenVisual,
                        Comparator.nullsLast(Integer::compareTo)))
                .toList();
    }

    @PostMapping
    public ResponseEntity<?> crearProducto(@RequestBody Producto datos) {
        String error = validar(datos);
        if (error != null) return ResponseEntity.badRequest().body(error);

        Producto producto = new Producto();
        copiarDatos(datos, producto);
        producto.setActivo(true);
        if (producto.getOrdenVisual() == null) {
            int siguiente = productoRepository.findAll().stream()
                    .map(Producto::getOrdenVisual)
                    .filter(java.util.Objects::nonNull)
                    .max(Integer::compareTo)
                    .orElse(0) + 1;
            producto.setOrdenVisual(siguiente);
        }
        return ResponseEntity.ok(productoRepository.save(producto));
    }

    @PutMapping("/{id}")
    public ResponseEntity<?> actualizarProducto(
            @PathVariable Integer id,
            @RequestBody Producto datos) {
        String error = validar(datos);
        if (error != null) return ResponseEntity.badRequest().body(error);

        Producto producto = productoRepository.findById(id).orElse(null);
        if (producto == null) return ResponseEntity.notFound().build();
        copiarDatos(datos, producto);
        return ResponseEntity.ok(productoRepository.save(producto));
    }

    @PatchMapping("/{id}/estado")
    public ResponseEntity<?> cambiarEstado(
            @PathVariable Integer id,
            @RequestBody EstadoProductoRequest request) {
        if (request.activo() == null) {
            return ResponseEntity.badRequest().body("Debes indicar si el producto estará activo.");
        }
        Producto producto = productoRepository.findById(id).orElse(null);
        if (producto == null) return ResponseEntity.notFound().build();
        producto.setActivo(request.activo());
        return ResponseEntity.ok(productoRepository.save(producto));
    }

    private String validar(Producto producto) {
        if (producto.getNombre() == null || producto.getNombre().isBlank())
            return "El nombre del producto es obligatorio.";
        if (producto.getMarca() == null || producto.getMarca().isBlank())
            return "La marca del producto es obligatoria.";
        if (producto.getPrecio() == null || producto.getPrecio().compareTo(BigDecimal.ZERO) < 0)
            return "El precio debe ser igual o mayor que cero.";
        if (producto.getCapacidadLitros() != null &&
                producto.getCapacidadLitros().compareTo(BigDecimal.ZERO) < 0)
            return "La capacidad no puede ser negativa.";
        return null;
    }

    private void copiarDatos(Producto origen, Producto destino) {
        destino.setNombre(origen.getNombre().trim());
        destino.setMarca(origen.getMarca().trim().toUpperCase());
        destino.setCapacidadLitros(origen.getCapacidadLitros());
        destino.setPrecio(origen.getPrecio());
        destino.setRequiereEnvase(Boolean.TRUE.equals(origen.getRequiereEnvase()));
        destino.setColorPrincipal(
                origen.getColorPrincipal() == null || origen.getColorPrincipal().isBlank()
                        ? "#005A9C" : origen.getColorPrincipal());
        destino.setImagen(origen.getImagen());
        if (origen.getOrdenVisual() != null) destino.setOrdenVisual(origen.getOrdenVisual());
    }

    public record EstadoProductoRequest(Boolean activo) {}
}
