
package monetra.service;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.util.List;
import java.util.ArrayList;

import monetra.model.Orcamento;
import monetra.model.Usuario;
import monetra.model.Categoria;
import monetra.model.Transacao;

import monetra.dto.OrcamentoResumoResponse;

import monetra.repository.OrcamentoRepository;
import monetra.repository.UsuarioRepository;
import monetra.repository.CategoriaRepository;
import monetra.repository.TransacaoRepository;

import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

@Service
public class OrcamentoService {

    private final OrcamentoRepository orcamentoRepository;
    private final UsuarioRepository usuarioRepository;
    private final CategoriaRepository categoriaRepository;
    private final TransacaoRepository transacaoRepository;

    public OrcamentoService(
            OrcamentoRepository orcamentoRepository,
            UsuarioRepository usuarioRepository,
            CategoriaRepository categoriaRepository,
            TransacaoRepository transacaoRepository) {

        this.orcamentoRepository = orcamentoRepository;
        this.usuarioRepository = usuarioRepository;
        this.categoriaRepository = categoriaRepository;
        this.transacaoRepository = transacaoRepository;
    }

    private Usuario buscarUsuario(String email) {
        return usuarioRepository.findByEmail(email)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND, "Usuário não encontrado."
                ));
    }

    private Orcamento buscarOrcamento(Long id, Long usuarioId) {
        return orcamentoRepository.findByIdAndUsuarioId(id, usuarioId)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND, "Orçamento não encontrado."
                ));
    }

    private void validarCategoria(Long categoriaId) {
        Categoria categoria = categoriaRepository.findById(categoriaId)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.BAD_REQUEST, "Categoria não encontrada."
                ));

        if (!"despesa".equalsIgnoreCase(categoria.getTipo())) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Orçamentos só podem ser associados a categorias de despesa."
            );
        }
    }

    private void validarDuplicidade(
            Long usuarioId,
            Orcamento orcamento,
            Long idIgnorado) {

        List<Orcamento> orcamentos = new ArrayList<>();

        orcamentoRepository.findAllByUsuarioId(usuarioId)
                .forEach(orcamentos::add);

        boolean duplicado = orcamentos.stream().anyMatch(item ->
                item.getCategoriaId().equals(orcamento.getCategoriaId())
                && item.getMes() == orcamento.getMes()
                && item.getAno() == orcamento.getAno()
                && (idIgnorado == null || !item.getId().equals(idIgnorado))
        );

        if (duplicado) {
            throw new ResponseStatusException(
                    HttpStatus.CONFLICT,
                    "Já existe um orçamento para essa categoria neste mês."
            );
        }
    }

    public List<Orcamento> listar(String email) {
        Usuario usuario = buscarUsuario(email);
        return orcamentoRepository.findAllByUsuarioId(usuario.getId());
    }

    public Orcamento buscarPorId(Long id, String email) {
        Usuario usuario = buscarUsuario(email);
        return buscarOrcamento(id, usuario.getId());
    }

    public Orcamento cadastrar(Orcamento orcamento, String email) {
        Usuario usuario = buscarUsuario(email);
        validarCategoria(orcamento.getCategoriaId());
        validarDuplicidade(usuario.getId(), orcamento, null);

        orcamento.setId(null);
        orcamento.setUsuarioId(usuario.getId());

        return orcamentoRepository.save(orcamento);
    }

    public Orcamento atualizar(Long id, Orcamento orcamento, String email) {
        Usuario usuario = buscarUsuario(email);
        buscarOrcamento(id, usuario.getId());
        validarCategoria(orcamento.getCategoriaId());
        validarDuplicidade(usuario.getId(), orcamento, id);

        orcamento.setId(id);
        orcamento.setUsuarioId(usuario.getId());

        return orcamentoRepository.save(orcamento);
    }

    public void excluir(Long id, String email) {
        Usuario usuario = buscarUsuario(email);
        buscarOrcamento(id, usuario.getId());

        orcamentoRepository.deleteById(id);
    }

    public List<OrcamentoResumoResponse> listarResumo(String email, int mes, int ano) {

        if (mes < 1 || mes > 12) {
    throw new ResponseStatusException(
        HttpStatus.BAD_REQUEST,
        "O mês deve estar entre 1 e 12."
    );
}

if (ano < 2020) {
    throw new ResponseStatusException(
        HttpStatus.BAD_REQUEST,
        "O ano deve ser igual ou superior a 2020."
    );
}

        Usuario usuario = buscarUsuario(email);

        List<Orcamento> orcamentos =
                orcamentoRepository.findAllByUsuarioId(usuario.getId());

        List<Transacao> transacoes =
                transacaoRepository.findAllByUsuarioId(usuario.getId());

        List<OrcamentoResumoResponse> resumo = new ArrayList<>();

        for (Orcamento orcamento : orcamentos) {

            if (orcamento.getMes() != mes || orcamento.getAno() != ano) {
                continue;
            }

            BigDecimal gasto = transacoes.stream()
                    .filter(transacao ->
                            transacao.getCategoriaId().equals(
                                    orcamento.getCategoriaId())
                            && "saida".equalsIgnoreCase(transacao.getTipo())
                            && transacao.getData().getMonthValue() == mes
                            && transacao.getData().getYear() == ano
                    )
                    .map(Transacao::getValor)
                    .reduce(BigDecimal.ZERO, BigDecimal::add);

            BigDecimal saldoDisponivel =
                    orcamento.getLimite().subtract(gasto);

            BigDecimal percentualConsumido = gasto
                    .multiply(BigDecimal.valueOf(100))
                    .divide(orcamento.getLimite(), 2, RoundingMode.HALF_UP);

            String status;

            if (percentualConsumido.compareTo(
                    BigDecimal.valueOf(100)) >= 0) {

                status = "ULTRAPASSADO";

            } else if (percentualConsumido.compareTo(
                    BigDecimal.valueOf(75)) >= 0) {

                status = "ATENCAO";

            } else {

                status = "NORMAL";
            }

            Categoria categoria = categoriaRepository
                    .findById(orcamento.getCategoriaId())
                    .orElseThrow(() -> new ResponseStatusException(
                            HttpStatus.NOT_FOUND,
                            "Categoria não encontrada."
                    ));

            OrcamentoResumoResponse resultado =
                    new OrcamentoResumoResponse(
                            orcamento.getId(),
                            orcamento.getLimite(),
                            gasto,
                            saldoDisponivel,
                            percentualConsumido,
                            status,
                            orcamento.getMes(),
                            orcamento.getAno(),
                            orcamento.getCategoriaId(),
                            categoria.getNome()
                    );

            resumo.add(resultado);
        }

        return resumo;
    }
}
