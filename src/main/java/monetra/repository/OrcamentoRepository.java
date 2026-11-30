
package monetra.repository;

import java.util.List;
import java.util.Optional;

import monetra.model.Orcamento;

import org.springframework.data.repository.CrudRepository;

public interface OrcamentoRepository extends CrudRepository<Orcamento, Long> {

    List<Orcamento> findAllByUsuarioId(Long usuarioId);

    Optional<Orcamento> findByIdAndUsuarioId(Long id, Long usuarioId);

    boolean existsByUsuarioIdAndCategoriaIdAndMesAndAno(
            Long usuarioId,
            Long categoriaId,
            int mes,
            int ano
    );
}
