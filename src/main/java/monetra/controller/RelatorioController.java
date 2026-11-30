
package monetra.controller;

import java.util.List;

import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import monetra.dto.RelatorioCategoriaResponse;
import monetra.dto.RelatorioComparativoResponse;
import monetra.dto.RelatorioMensalResponse;
import monetra.service.RelatorioCsvService;
import monetra.service.RelatorioService;

@RestController
@RequestMapping("/relatorios")
public class RelatorioController {

    private final RelatorioService relatorioService;
    private final RelatorioCsvService relatorioCsvService;

    public RelatorioController(
            RelatorioService relatorioService,
            RelatorioCsvService relatorioCsvService) {

        this.relatorioService = relatorioService;
        this.relatorioCsvService = relatorioCsvService;
    }

    @GetMapping("/mensal")
    public RelatorioMensalResponse gerarRelatorioMensal(
            @RequestParam int mes,
            @RequestParam int ano,
            Authentication authentication) {

        return relatorioService.gerarRelatorioMensal(
                authentication.getName(),
                mes,
                ano
        );
    }

    @GetMapping("/categorias")
    public List<RelatorioCategoriaResponse> gerarRelatorioPorCategoria(
            @RequestParam int mes,
            @RequestParam int ano,
            Authentication authentication) {

        return relatorioService.gerarRelatorioPorCategoria(
                authentication.getName(),
                mes,
                ano
        );
    }

    @GetMapping("/comparativo")
    public RelatorioComparativoResponse compararPeriodos(
            @RequestParam int mes1,
            @RequestParam int ano1,
            @RequestParam int mes2,
            @RequestParam int ano2,
            Authentication authentication) {

        return relatorioService.compararPeriodos(
                authentication.getName(),
                mes1,
                ano1,
                mes2,
                ano2
        );
    }

    @GetMapping("/exportar")
    public ResponseEntity<byte[]> exportarRelatorio(
            @RequestParam int mes,
            @RequestParam int ano,
            Authentication authentication) {

        byte[] arquivo = relatorioCsvService.exportarRelatorioMensal(
                authentication.getName(),
                mes,
                ano
        );

        return ResponseEntity.ok()
                .header(
                    HttpHeaders.CONTENT_DISPOSITION,
                    "attachment; filename=relatorio-monetra-" + mes + "-" + ano + ".csv"
                )
                .contentType(MediaType.parseMediaType("text/csv"))
                .body(arquivo);
    }
}
