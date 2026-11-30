
package monetra.dto;

import java.math.BigDecimal;

public record OrcamentoResumoResponse(
        Long id,
        BigDecimal limite,
        BigDecimal gasto,
        BigDecimal saldoDisponivel,
        BigDecimal percentualConsumido,
        String status,
        int mes,
        int ano,
        Long categoriaId,
        String categoriaNome
) {
}
