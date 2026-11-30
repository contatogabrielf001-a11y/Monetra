
package monetra.repository;

import monetra.model.Transacao;

import org.springframework.data.jdbc.repository.query.Query;
import org.springframework.data.repository.CrudRepository;
import org.springframework.data.repository.query.Param;

import java.time.LocalDate;
import java.util.List;

public interface TransacaoRepository extends CrudRepository<Transacao, Long> {

    List<Transacao> findAllByUsuarioId(Long usuarioId);

    List<Transacao> findAllByIdAndUsuarioId(Long id, Long usuarioId);

    boolean existsByIdAndUsuarioId(Long id, Long usuarioId);

    @Query("""
        SELECT *
        FROM transacoes
        WHERE usuario_id = :usuarioId
          AND (:tipo IS NULL OR LOWER(tipo) = LOWER(:tipo))
          AND (:categoriaId IS NULL OR categoria_id = :categoriaId)
          AND (:dataInicial IS NULL OR data >= :dataInicial)
          AND (:dataFinal IS NULL OR data <= :dataFinal)
        ORDER BY data DESC, id DESC
        """)
    List<Transacao> filtrarTransacoes(
            @Param("usuarioId") Long usuarioId,
            @Param("tipo") String tipo,
            @Param("categoriaId") Long categoriaId,
            @Param("dataInicial") LocalDate dataInicial,
            @Param("dataFinal") LocalDate dataFinal
    );
}
