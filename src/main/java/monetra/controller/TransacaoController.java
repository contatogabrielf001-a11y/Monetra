
package monetra.controller;

import java.time.LocalDate;
import java.util.List;

import jakarta.validation.Valid;

import monetra.model.Transacao;
import monetra.service.TransacaoService;

import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/transacoes")
public class TransacaoController {

    private final TransacaoService transacaoService;

    public TransacaoController(TransacaoService transacaoService) {
        this.transacaoService = transacaoService;
    }

    @GetMapping
    public List<Transacao> listar(
            @RequestParam(required = false) String tipo,
            @RequestParam(required = false) Long categoriaId,
            @RequestParam(required = false)
            @DateTimeFormat(iso = DateTimeFormat.ISO.DATE)
            LocalDate dataInicial,
            @RequestParam(required = false)
            @DateTimeFormat(iso = DateTimeFormat.ISO.DATE)
            LocalDate dataFinal,
            Authentication authentication) {

        if (tipo == null && categoriaId == null
                && dataInicial == null && dataFinal == null) {

            return transacaoService.listarPorUsuario(
                    authentication.getName()
            );
        }

        return transacaoService.filtrarTransacoes(
                authentication.getName(),
                tipo,
                categoriaId,
                dataInicial,
                dataFinal
        );
    }

    @GetMapping("/{id}")
    public Transacao buscarPorId(
            @PathVariable Long id,
            Authentication authentication) {

        return transacaoService.buscarPorId(
                id,
                authentication.getName()
        );
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public Transacao cadastrar(
            @Valid @RequestBody Transacao transacao,
            Authentication authentication) {

        return transacaoService.cadastrar(
                transacao,
                authentication.getName()
        );
    }

    @PutMapping("/{id}")
    public Transacao atualizar(
            @PathVariable Long id,
            @Valid @RequestBody Transacao transacao,
            Authentication authentication) {

        return transacaoService.atualizar(
                id,
                transacao,
                authentication.getName()
        );
    }

    @DeleteMapping("/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void excluir(
            @PathVariable Long id,
            Authentication authentication) {

        transacaoService.excluir(
                id,
                authentication.getName()
        );
    }
}
