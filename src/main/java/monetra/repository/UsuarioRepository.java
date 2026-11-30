
package monetra.repository;

import java.util.Optional;

import org.springframework.data.repository.CrudRepository;

import monetra.model.Usuario;

public interface UsuarioRepository extends CrudRepository<Usuario, Long> {

    boolean existsByEmail(String email);

    Optional<Usuario> findByEmail(String email);
}
