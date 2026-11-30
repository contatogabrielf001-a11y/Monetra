
package monetra.service;

import java.util.List;
import java.util.ArrayList;

import monetra.model.Categoria;
import monetra.repository.CategoriaRepository;

import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

@Service
public class CategoriaService {

    private final CategoriaRepository categoriaRepository;

    public CategoriaService(CategoriaRepository categoriaRepository) {
        this.categoriaRepository = categoriaRepository;
    }

    public List<Categoria> listar() {

        List<Categoria> categorias = new ArrayList<>();

        categoriaRepository.findAll().forEach(categorias::add);

        return categorias;
    }

    public Categoria buscarPorId(Long id) {

        return categoriaRepository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "Categoria não encontrada."
                ));
    }

    private void validarCategoria(Categoria categoria) {

        if (categoria.getNome() == null ||
                categoria.getNome().isBlank()) {

            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "O nome da categoria é obrigatório."
            );
        }

        if (categoria.getTipo() == null ||
                (!categoria.getTipo().equalsIgnoreCase("entrada")
                && !categoria.getTipo().equalsIgnoreCase("despesa"))) {

            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "O tipo deve ser entrada ou despesa."
            );
        }

        categoria.setNome(categoria.getNome().trim());
        categoria.setTipo(categoria.getTipo().toLowerCase());
    }

    public Categoria cadastrar(Categoria categoria) {

        validarCategoria(categoria);

        categoria.setId(null);

        return categoriaRepository.save(categoria);
    }

    public Categoria atualizar(Long id, Categoria categoria) {

        buscarPorId(id);

        validarCategoria(categoria);

        categoria.setId(id);

        return categoriaRepository.save(categoria);
    }

    public void excluir(Long id) {

        buscarPorId(id);

        categoriaRepository.deleteById(id);
    }
}
