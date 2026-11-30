
package monetra.dto;

import java.math.BigDecimal;

public record RelatorioComparativoResponse(
        RelatorioMensalResponse primeiroPeriodo,
        RelatorioMensalResponse segundoPeriodo,
        BigDecimal diferencaEntradas,
        BigDecimal diferencaDespesas
) {}
