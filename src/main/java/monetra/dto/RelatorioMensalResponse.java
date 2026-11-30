
package monetra.dto;

import java.math.BigDecimal;

public record RelatorioMensalResponse(
        BigDecimal totalEntradas,
        BigDecimal totalDespesas,
        BigDecimal saldoMensal,
        int mes,
        int ano
) {
}
