
const token = sessionStorage.getItem("monetraToken");

if (!token) {
    window.location.href = "/login.html";
}

const API_URL = "";

const categoryForm = document.getElementById("categoryForm");
const categoryFormPanel = document.getElementById("categoryFormPanel");
const categoryFormTitle = document.getElementById("categoryFormTitle");
const categoryName = document.getElementById("categoryName");
const categoryType = document.getElementById("categoryType");
const categoryFormMessage = document.getElementById("categoryFormMessage");
const saveCategoryButton = document.getElementById("saveCategoryButton");
const categoriesList = document.getElementById("categoriesList");
const categoryCount = document.getElementById("categoryCount");

let categorias = [];
let categoriaEditando = null;

// =========================================
// FORMATAÇÃO E SEGURANÇA
// =========================================

function escaparHTML(valor) {
    return String(valor ?? "").replace(/[&<>"']/g, caractere => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#039;"
    })[caractere]);
}

// =========================================
// REQUISIÇÕES À API
// =========================================

async function requisicao(endpoint, opcoes = {}) {

    const resposta = await fetch(`${API_URL}${endpoint}`, {
        ...opcoes,
        headers: {
            "Authorization": `Bearer ${token}`,
            ...(opcoes.body ? { "Content-Type": "application/json" } : {}),
            ...opcoes.headers
        }
    });

    if (resposta.status === 401) {
        sessionStorage.removeItem("monetraToken");
        window.location.href = "/login.html";
        throw new Error("Sua sessão expirou. Faça login novamente.");
    }

    if (resposta.status === 403) {
        throw new Error("Você não tem permissão para realizar esta operação.");
    }

    if (!resposta.ok) {
        let mensagem = "Não foi possível concluir a operação.";

        try {
            const erro = await resposta.json();
            mensagem = erro.erro || erro.message || mensagem;
        } catch {
            // Mantém a mensagem padrão.
        }

        throw new Error(mensagem);
    }

    if (resposta.status === 204) {
        return null;
    }

    return resposta.json();
}

// =========================================
// MENSAGENS
// =========================================

function mostrarMensagem(mensagem, sucesso = false) {

    categoryFormMessage.textContent = mensagem;

    categoryFormMessage.className = sucesso
        ? "form-message success"
        : "form-message error";
}

// =========================================
// FORMULÁRIO
// =========================================

function abrirFormulario() {

    categoriaEditando = null;

    categoryForm.reset();

    categoryFormTitle.textContent = "Nova categoria";
    saveCategoryButton.textContent = "Salvar categoria";

    categoryFormMessage.textContent = "";
    categoryFormMessage.className = "form-message";

    categoryFormPanel.hidden = false;

    categoryName.focus();
}

function fecharFormulario() {

    categoryFormPanel.hidden = true;

    categoryForm.reset();

    categoriaEditando = null;

    categoryFormTitle.textContent = "Nova categoria";
    saveCategoryButton.textContent = "Salvar categoria";

    categoryFormMessage.textContent = "";
    categoryFormMessage.className = "form-message";
}

// =========================================
// LISTAGEM DE CATEGORIAS
// =========================================

function exibirCategorias() {

    categoryCount.textContent =
        `${categorias.length} ${categorias.length === 1 ? "categoria" : "categorias"}`;

    if (categorias.length === 0) {
        categoriesList.innerHTML = `
            <div class="empty-state">
                <p>Nenhuma categoria cadastrada.</p>
            </div>
        `;
        return;
    }

    categoriesList.innerHTML = categorias.map(categoria => {

        const tipo = String(categoria.tipo).toLowerCase();

        const tipoTexto = tipo === "entrada" ? "Entrada" : "Despesa";

        const classeTipo = tipo === "entrada" ? "income" : "expense";

        return `
            <article class="category-card">

                <div class="category-card-info">
                    <h4>${escaparHTML(categoria.nome)}</h4>

                    <span class="category-type ${classeTipo}">
                        ${tipoTexto}
                    </span>
                </div>

                <div class="category-card-actions">

                    <button
                        type="button"
                        class="secondary-button"
                        data-action="editar"
                        data-id="${Number(categoria.id)}">
                        Editar
                    </button>

                    <button
                        type="button"
                        class="danger-button"
                        data-action="excluir"
                        data-id="${Number(categoria.id)}">
                        Excluir
                    </button>

                </div>

            </article>
        `;
    }).join("");
}

async function carregarCategorias() {

    categoriesList.innerHTML = "<p>Carregando categorias...</p>";

    try {

        categorias = await requisicao("/categorias");

        exibirCategorias();

    } catch (erro) {

        categoriesList.innerHTML = `
            <div class="empty-state">
                <p>${escaparHTML(erro.message)}</p>
            </div>
        `;
    }
}

// =========================================
// CADASTRAR E ATUALIZAR
// =========================================

async function salvarCategoria(evento) {

    evento.preventDefault();

    const nome = categoryName.value.trim();
    const tipo = categoryType.value;

    if (!nome) {
        mostrarMensagem("Informe o nome da categoria.");
        return;
    }

    if (!tipo) {
        mostrarMensagem("Selecione o tipo da categoria.");
        return;
    }

    const dados = {
        nome: nome,
        tipo: tipo
    };

    const estavaEditando = categoriaEditando !== null;

    const endpoint = estavaEditando
        ? `/categorias/${categoriaEditando}`
        : "/categorias";

    const metodo = estavaEditando ? "PUT" : "POST";

    saveCategoryButton.disabled = true;
    saveCategoryButton.textContent = "Salvando...";

    try {

        await requisicao(endpoint, {
            method: metodo,
            body: JSON.stringify(dados)
        });

        fecharFormulario();

        await carregarCategorias();

    } catch (erro) {

        mostrarMensagem(erro.message);

    } finally {

        saveCategoryButton.disabled = false;

        saveCategoryButton.textContent = categoriaEditando
            ? "Atualizar categoria"
            : "Salvar categoria";
    }
}

// =========================================
// EDITAR CATEGORIA
// =========================================

async function editarCategoria(id) {

    try {

        const categoria = await requisicao(`/categorias/${id}`);

        categoriaEditando = categoria.id;

        categoryName.value = categoria.nome;
        categoryType.value = categoria.tipo;

        categoryFormTitle.textContent = "Editar categoria";
        saveCategoryButton.textContent = "Atualizar categoria";

        categoryFormMessage.textContent = "";
        categoryFormMessage.className = "form-message";

        categoryFormPanel.hidden = false;

        categoryName.focus();

    } catch (erro) {

        alert(erro.message);
    }
}

// =========================================
// EXCLUIR CATEGORIA
// =========================================

async function excluirCategoria(id) {

    const categoria = categorias.find(item => Number(item.id) === Number(id));

    if (!categoria) {
        return;
    }

    const confirmar = confirm(
        `Deseja realmente excluir a categoria "${categoria.nome}"?`
    );

    if (!confirmar) {
        return;
    }

    try {

        await requisicao(`/categorias/${id}`, {
            method: "DELETE"
        });

        await carregarCategorias();

    } catch (erro) {

        alert(erro.message);
    }
}

// =========================================
// EVENTOS
// =========================================

document.getElementById("newCategoryButton")
    .addEventListener("click", abrirFormulario);

document.getElementById("closeCategoryFormButton")
    .addEventListener("click", fecharFormulario);

document.getElementById("cancelCategoryButton")
    .addEventListener("click", fecharFormulario);

categoryForm.addEventListener("submit", salvarCategoria);

categoriesList.addEventListener("click", evento => {

    const botao = evento.target.closest("button[data-action]");

    if (!botao) {
        return;
    }

    const id = Number(botao.dataset.id);
    const acao = botao.dataset.action;

    if (acao === "editar") {
        editarCategoria(id);
    }

    if (acao === "excluir") {
        excluirCategoria(id);
    }
});

document.getElementById("logoutButton")
    .addEventListener("click", () => {

        sessionStorage.removeItem("monetraToken");

        window.location.href = "/login.html";
    });

// =========================================
// INICIALIZAÇÃO
// =========================================

carregarCategorias();
