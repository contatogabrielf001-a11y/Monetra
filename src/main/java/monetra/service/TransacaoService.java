
package monetra.service;

import java.time.LocalDate;
import java.util.List;

import monetra.model.Transacao;
import monetra.model.Usuario;
import monetra.model.Categoria;
import monetra.repository.TransacaoRepository;
import monetra.repository.UsuarioRepository;
import monetra.repository.CategoriaRepository;

import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

@Service
public class TransacaoService {

    private final TransacaoRepository transacaoRepository;
    private final UsuarioRepository usuarioRepository;
    private final CategoriaRepository categoriaRepository;

    public TransacaoService(
            TransacaoRepository transacaoRepository,
            UsuarioRepository usuarioRepository,
            CategoriaRepository categoriaRepository) {

        this.transacaoRepository = transacaoRepository;
        this.usuarioRepository = usuarioRepository;
        this.categoriaRepository = categoriaRepository;
    }

    private Usuario buscarUsuario(String email) {

        return usuarioRepository.findByEmail(email)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "Usuário não encontrado."
                ));
    }

    private void validarCategoria(Transacao transacao) {

        String tipo = transacao.getTipo();

        if (tipo == null ||
                (!tipo.equalsIgnoreCase("entrada")
                && !tipo.equalsIgnoreCase("saida"))) {

            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "O tipo deve ser entrada ou saida."
            );
        }

        Categoria categoria = categoriaRepository
                .findById(transacao.getCategoriaId())
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.BAD_REQUEST,
                        "Categoria não encontrada."
                ));

        String tipoCategoriaEsperado =
                tipo.equalsIgnoreCase("entrada")
                        ? "entrada"
                        : "despesa";

        if (!tipoCategoriaEsperado.equalsIgnoreCase(categoria.getTipo())) {

            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "A categoria não corresponde ao tipo da transação."
            );
        }
    }

    public List<Transacao> listarPorUsuario(String email) {

        Usuario usuario = buscarUsuario(email);

        return transacaoRepository.findAllByUsuarioId(usuario.getId());
    }

    public List<Transacao> filtrarTransacoes(
            String email,
            String tipo,
            Long categoriaId,
            LocalDate dataInicial,
            LocalDate dataFinal) {

        Usuario usuario = buscarUsuario(email);

        if (tipo != null && !tipo.isBlank()
                && !tipo.equalsIgnoreCase("entrada")
                && !tipo.equalsIgnoreCase("saida")) {

            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "O tipo deve ser entrada ou saida."
            );
        }

        if (dataInicial != null && dataFinal != null
                && dataInicial.isAfter(dataFinal)) {

            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "A data inicial não pode ser posterior à data final."
            );
        }

        if (categoriaId != null
                && !categoriaRepository.existsById(categoriaId)) {

            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Categoria não encontrada."
            );
        }

        String tipoFiltro = (tipo == null || tipo.isBlank())
                ? null
                : tipo.trim();

        return transacaoRepository.filtrarTransacoes(
                usuario.getId(),
                tipoFiltro,
                categoriaId,
                dataInicial,
                dataFinal
        );
    }

    public Transacao buscarPorId(Long id, String email) {

        Usuario usuario = buscarUsuario(email);

        return transacaoRepository.findAllByIdAndUsuarioId(
                        id, usuario.getId()
                )
                .stream()
                .findFirst()
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "Transação não encontrada."
                ));
    }

    public Transacao cadastrar(Transacao transacao, String email) {

        Usuario usuario = buscarUsuario(email);

        validarCategoria(transacao);

        transacao.setId(null);
        transacao.setUsuarioId(usuario.getId());

        return transacaoRepository.save(transacao);
    }

    public Transacao atualizar(
            Long id,
            Transacao transacao,
            String email) {

        Usuario usuario = buscarUsuario(email);

        buscarPorId(id, email);

        validarCategoria(transacao);

        transacao.setId(id);
        transacao.setUsuarioId(usuario.getId());

        return transacaoRepository.save(transacao);
    }

    public void excluir(Long id, String email) {

        buscarPorId(id, email);

        transacaoRepository.deleteById(id);
    }
}
