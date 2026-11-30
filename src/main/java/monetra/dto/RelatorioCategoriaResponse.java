
package monetra.dto;

import java.math.BigDecimal;

public record RelatorioCategoriaResponse(
        Long categoriaId,
        String categoriaNome,
        BigDecimal totalGasto
) {
}
