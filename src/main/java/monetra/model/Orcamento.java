
package monetra.model;

import java.math.BigDecimal;

import org.springframework.data.annotation.Id;
import org.springframework.data.relational.core.mapping.Table;

import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotNull;

@Table("orcamentos")
public class Orcamento {

    @Id
    private Long id;

    @NotNull(message = "O limite é obrigatório.")
    @DecimalMin(value = "0.01", message = "O limite deve ser maior que zero.")
    private BigDecimal limite;

    @Min(value = 1, message = "O mês deve estar entre 1 e 12.")
    @Max(value = 12, message = "O mês deve estar entre 1 e 12.")
    private int mes;

    @Min(value = 2020, message = "O ano informado é inválido.")
    private int ano;

    private Long usuarioId;

    @NotNull(message = "A categoria é obrigatória.")
    private Long categoriaId;

    public Orcamento() {
    }

    public Orcamento(Long id, BigDecimal limite, int mes, int ano,
                     Long usuarioId, Long categoriaId) {
        this.id = id;
        this.limite = limite;
        this.mes = mes;
        this.ano = ano;
        this.usuarioId = usuarioId;
        this.categoriaId = categoriaId;
    }

    public Long getId() {
        return id;
    }

    public void setId(Long id) {
        this.id = id;
    }

    public BigDecimal getLimite() {
        return limite;
    }

    public void setLimite(BigDecimal limite) {
        this.limite = limite;
    }

    public int getMes() {
        return mes;
    }

    public void setMes(int mes) {
        this.mes = mes;
    }

    public int getAno() {
        return ano;
    }

    public void setAno(int ano) {
        this.ano = ano;
    }

    public Long getUsuarioId() {
        return usuarioId;
    }

    public void setUsuarioId(Long usuarioId) {
        this.usuarioId = usuarioId;
    }

    public Long getCategoriaId() {
        return categoriaId;
    }

    public void setCategoriaId(Long categoriaId) {
        this.categoriaId = categoriaId;
    }
}
