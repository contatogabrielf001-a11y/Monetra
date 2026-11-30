
package monetra.service;

import java.math.BigDecimal;
import java.nio.charset.StandardCharsets;
import java.util.List;

import org.springframework.stereotype.Service;

import monetra.dto.RelatorioCategoriaResponse;
import monetra.dto.RelatorioMensalResponse;

@Service
public class RelatorioCsvService {

    private final RelatorioService relatorioService;

    public RelatorioCsvService(RelatorioService relatorioService) {
        this.relatorioService = relatorioService;
    }

    public byte[] exportarRelatorioMensal(
            String email,
            int mes,
            int ano) {

        RelatorioMensalResponse mensal =
                relatorioService.gerarRelatorioMensal(email, mes, ano);

        List<RelatorioCategoriaResponse> categorias =
                relatorioService.gerarRelatorioPorCategoria(email, mes, ano);

        StringBuilder csv = new StringBuilder();

        csv.append('\uFEFF');

        csv.append("RELATORIO FINANCEIRO MONETRA\n");
        csv.append("Mes;Ano\n");
        csv.append(mes).append(";").append(ano).append("\n\n");

        csv.append("RESUMO FINANCEIRO\n");
        csv.append("Indicador;Valor\n");

        csv.append("Total de entradas;")
                .append(formatarValor(mensal.totalEntradas()))
                .append("\n");

        csv.append("Total de despesas;")
                .append(formatarValor(mensal.totalDespesas()))
                .append("\n");

        csv.append("Saldo mensal;")
                .append(formatarValor(mensal.saldoMensal()))
                .append("\n\n");

        csv.append("DESPESAS POR CATEGORIA\n");
        csv.append("Categoria;Total gasto\n");

        for (RelatorioCategoriaResponse categoria : categorias) {

            csv.append(escaparTexto(categoria.categoriaNome()))
                    .append(";")
                    .append(formatarValor(categoria.totalGasto()))
                    .append("\n");
        }

        return csv.toString().getBytes(StandardCharsets.UTF_8);
    }

    private String formatarValor(BigDecimal valor) {
        return valor.toPlainString().replace(".", ",");
    }

    private String escaparTexto(String texto) {

        if (texto == null) {
            return "";
        }

        String seguro = texto.replace("\"", "\"\"");

        if (!seguro.isEmpty()
                && "=+-@\t\r".indexOf(seguro.charAt(0)) >= 0) {
            seguro = "'" + seguro;
        }

        return "\"" + seguro + "\"";
    }
}
