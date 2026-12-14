package mx.agua.backend.repository;

import mx.agua.backend.model.Usuario;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Optional;
import java.util.List;

public interface UsuarioRepository
        extends JpaRepository<Usuario, Integer> {

    Optional<Usuario> findByUsername(String username);

    boolean existsByUsername(String username);

    List<Usuario> findDistinctByActivoTrueAndRoles_NombreIgnoreCaseOrderByNombreAsc(
            String nombreRol
    );
}