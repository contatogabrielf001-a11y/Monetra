
package monetra.service;

import java.math.BigDecimal;
import java.util.ArrayList;
import java.util.Comparator;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

import monetra.dto.RelatorioCategoriaResponse;
import monetra.dto.RelatorioComparativoResponse;
import monetra.dto.RelatorioMensalResponse;
import monetra.model.Categoria;
import monetra.model.Transacao;
import monetra.model.Usuario;
import monetra.repository.CategoriaRepository;
import monetra.repository.TransacaoRepository;
import monetra.repository.UsuarioRepository;

@Service
public class RelatorioService {

    private final TransacaoRepository transacaoRepository;
    private final UsuarioRepository usuarioRepository;
    private final CategoriaRepository categoriaRepository;

    public RelatorioService(
            TransacaoRepository transacaoRepository,
            UsuarioRepository usuarioRepository,
            CategoriaRepository categoriaRepository) {

        this.transacaoRepository = transacaoRepository;
        this.usuarioRepository = usuarioRepository;
        this.categoriaRepository = categoriaRepository;
    }

    public RelatorioMensalResponse gerarRelatorioMensal(
            String email, int mes, int ano) {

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

        Usuario usuario = usuarioRepository.findByEmail(email)
                .orElseThrow(() -> new ResponseStatusException(
                    HttpStatus.NOT_FOUND,
                    "Usuário não encontrado."
                ));

        List<Transacao> transacoes =
                transacaoRepository.findAllByUsuarioId(usuario.getId());

        BigDecimal totalEntradas = BigDecimal.ZERO;
        BigDecimal totalDespesas = BigDecimal.ZERO;

        for (Transacao transacao : transacoes) {

            if (transacao.getData().getMonthValue() == mes
                    && transacao.getData().getYear() == ano) {

                if ("entrada".equalsIgnoreCase(transacao.getTipo())) {
                    totalEntradas = totalEntradas.add(transacao.getValor());

                } else if ("saida".equalsIgnoreCase(transacao.getTipo())) {
                    totalDespesas = totalDespesas.add(transacao.getValor());
                }
            }
        }

        BigDecimal saldoMensal = totalEntradas.subtract(totalDespesas);

        return new RelatorioMensalResponse(
                totalEntradas,
                totalDespesas,
                saldoMensal,
                mes,
                ano
        );
    }

    public List<RelatorioCategoriaResponse> gerarRelatorioPorCategoria(
            String email, int mes, int ano) {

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

        Usuario usuario = usuarioRepository.findByEmail(email)
                .orElseThrow(() -> new ResponseStatusException(
                    HttpStatus.NOT_FOUND,
                    "Usuário não encontrado."
                ));

        List<Transacao> transacoes =
                transacaoRepository.findAllByUsuarioId(usuario.getId());

        Map<Long, BigDecimal> gastosPorCategoria = new HashMap<>();

        for (Transacao transacao : transacoes) {

            if (transacao.getData().getMonthValue() == mes
                    && transacao.getData().getYear() == ano
                    && "saida".equalsIgnoreCase(transacao.getTipo())) {

                Long categoriaId = transacao.getCategoriaId();

                gastosPorCategoria.merge(
                        categoriaId,
                        transacao.getValor(),
                        BigDecimal::add
                );
            }
        }

        List<RelatorioCategoriaResponse> relatorio = new ArrayList<>();

        for (Map.Entry<Long, BigDecimal> gasto : gastosPorCategoria.entrySet()) {

            Categoria categoria = categoriaRepository.findById(gasto.getKey())
                    .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "Categoria não encontrada."
                    ));

            relatorio.add(new RelatorioCategoriaResponse(
                    categoria.getId(),
                    categoria.getNome(),
                    gasto.getValue()
            ));
        }

        relatorio.sort(
                Comparator.comparing(RelatorioCategoriaResponse::categoriaNome)
        );

        return relatorio;
    }

    public RelatorioComparativoResponse compararPeriodos(
            String email,
            int mes1,
            int ano1,
            int mes2,
            int ano2) {

        RelatorioMensalResponse primeiroPeriodo =
                gerarRelatorioMensal(email, mes1, ano1);

        RelatorioMensalResponse segundoPeriodo =
                gerarRelatorioMensal(email, mes2, ano2);

        BigDecimal diferencaEntradas =
                segundoPeriodo.totalEntradas()
                        .subtract(primeiroPeriodo.totalEntradas());

        BigDecimal diferencaDespesas =
                segundoPeriodo.totalDespesas()
                        .subtract(primeiroPeriodo.totalDespesas());

        return new RelatorioComparativoResponse(
                primeiroPeriodo,
                segundoPeriodo,
                diferencaEntradas,
                diferencaDespesas
        );
    }
}
