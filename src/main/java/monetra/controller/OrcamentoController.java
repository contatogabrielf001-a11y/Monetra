
package monetra.controller;

import java.util.List;

import jakarta.validation.Valid;

import monetra.model.Orcamento;
import monetra.dto.OrcamentoResumoResponse;
import monetra.service.OrcamentoService;

import org.springframework.http.HttpStatus;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/orcamentos")
public class OrcamentoController {

    private final OrcamentoService orcamentoService;

    public OrcamentoController(OrcamentoService orcamentoService) {
        this.orcamentoService = orcamentoService;
    }

    @GetMapping
    public List<Orcamento> listar(Authentication authentication) {
        return orcamentoService.listar(authentication.getName());
    }

    @GetMapping("/{id}")
    public Orcamento buscarPorId(
            @PathVariable Long id,
            Authentication authentication) {

        return orcamentoService.buscarPorId(
                id, authentication.getName()
        );
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public Orcamento cadastrar(
            @Valid @RequestBody Orcamento orcamento,
            Authentication authentication) {

        return orcamentoService.cadastrar(
                orcamento, authentication.getName()
        );
    }

    @PutMapping("/{id}")
    public Orcamento atualizar(
            @PathVariable Long id,
            @Valid @RequestBody Orcamento orcamento,
            Authentication authentication) {

        return orcamentoService.atualizar(
                id, orcamento, authentication.getName()
        );
    }

    @DeleteMapping("/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void excluir(
            @PathVariable Long id,
            Authentication authentication) {

        orcamentoService.excluir(
                id, authentication.getName()
        );
    }

    @GetMapping("/resumo")
    public List<OrcamentoResumoResponse> listarResumo(
            @RequestParam int mes,
            @RequestParam int ano,
            Authentication authentication) {

        return orcamentoService.listarResumo(
                authentication.getName(),
                mes,
                ano
        );
    }
}
