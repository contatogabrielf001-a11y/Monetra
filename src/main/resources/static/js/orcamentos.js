
const token = sessionStorage.getItem("monetraToken");

if (!token) {
    window.location.href = "/login.html";
}

const API_URL = "";

const budgetForm = document.getElementById("budgetForm");
const budgetFormPanel = document.getElementById("budgetFormPanel");
const budgetFormTitle = document.getElementById("budgetFormTitle");
const budgetFormMessage = document.getElementById("budgetFormMessage");

const budgetCategory = document.getElementById("budgetCategory");
const budgetLimit = document.getElementById("budgetLimit");
const budgetMonth = document.getElementById("budgetMonth");
const budgetYear = document.getElementById("budgetYear");

const filterBudgetMonth = document.getElementById("filterBudgetMonth");
const filterBudgetYear = document.getElementById("filterBudgetYear");

const budgetsList = document.getElementById("budgetsList");
const budgetCount = document.getElementById("budgetCount");

const totalBudgetLimit = document.getElementById("totalBudgetLimit");
const totalBudgetSpent = document.getElementById("totalBudgetSpent");
const totalBudgetAvailable = document.getElementById("totalBudgetAvailable");

const newBudgetButton = document.getElementById("newBudgetButton");
const closeBudgetFormButton = document.getElementById("closeBudgetFormButton");
const filterBudgetButton = document.getElementById("filterBudgetButton");
const logoutButton = document.getElementById("logoutButton");

let categorias = [];
let orcamentos = [];
let orcamentoEditando = null;

const hoje = new Date();

const mesAtual = hoje.getMonth() + 1;
const anoAtual = hoje.getFullYear();

budgetMonth.value = String(mesAtual);
budgetYear.value = anoAtual;

filterBudgetMonth.value = String(mesAtual);
filterBudgetYear.value = anoAtual;

function formatarMoeda(valor) {
    return Number(valor || 0).toLocaleString("pt-BR", {
        style: "currency",
        currency: "BRL"
    });
}

function escaparHTML(valor) {
    return String(valor ?? "").replace(/[&<>"']/g, caractere => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#039;"
    })[caractere]);
}

async function requisicao(endpoint, opcoes = {}) {
    const resposta = await fetch(API_URL + endpoint, {
        ...opcoes,
        headers: {
            "Content-Type": "application/json",
            "Authorization": `Bearer ${token}`,
            ...opcoes.headers
        }
    });

    if (resposta.status === 401 || resposta.status === 403) {
        sessionStorage.removeItem("monetraToken");
        window.location.href = "/login.html";
        throw new Error("Sessão expirada. Faça login novamente.");
    }

    if (!resposta.ok) {
        let mensagem = "Não foi possível concluir a operação.";

        try {
            const erro = await resposta.json();
            mensagem = erro.erro || erro.message || erro.mensagem || mensagem;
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

async function carregarCategorias() {
    try {
        const dados = await requisicao("/categorias");

        categorias = dados.filter(categoria =>
            String(categoria.tipo).toLowerCase() === "despesa"
        );

        budgetCategory.innerHTML =
            '<option value="">Selecione uma categoria</option>';

        categorias.forEach(categoria => {
            const option = document.createElement("option");
            option.value = categoria.id;
            option.textContent = categoria.nome;
            budgetCategory.appendChild(option);
        });

    } catch (erro) {
        mostrarMensagem(erro.message, true);
    }
}

function mostrarMensagem(mensagem, erro = false) {
    budgetFormMessage.textContent = mensagem;
    budgetFormMessage.style.color = erro ? "#D85C5C" : "#16745B";
}

function abrirFormulario() {
    budgetFormPanel.hidden = false;
    budgetFormPanel.scrollIntoView({
        behavior: "smooth",
        block: "start"
    });
}

function fecharFormulario() {
    budgetForm.reset();

    orcamentoEditando = null;

    budgetFormTitle.textContent = "Novo orçamento";
    document.getElementById("saveBudgetButton").textContent =
        "Salvar orçamento";

    budgetMonth.value = String(Number(filterBudgetMonth.value));
    budgetYear.value = Number(filterBudgetYear.value);

    mostrarMensagem("");

    budgetFormPanel.hidden = true;
}

function atualizarIndicadores() {
    const limiteTotal = orcamentos.reduce(
        (total, item) => total + Number(item.limite || 0), 0
    );

    const gastoTotal = orcamentos.reduce(
        (total, item) => total + Number(item.gasto || 0), 0
    );

    const saldoTotal = orcamentos.reduce(
        (total, item) => total + Number(item.saldoDisponivel || 0), 0
    );

    totalBudgetLimit.textContent = formatarMoeda(limiteTotal);
    totalBudgetSpent.textContent = formatarMoeda(gastoTotal);
    totalBudgetAvailable.textContent = formatarMoeda(saldoTotal);
}

function obterClasseStatus(status) {
    switch (status) {
        case "ULTRAPASSADO":
            return "budget-status exceeded";

        case "ATENCAO":
            return "budget-status attention";

        default:
            return "budget-status normal";
    }
}

function obterTextoStatus(status) {
    switch (status) {
        case "ULTRAPASSADO":
            return "Limite ultrapassado";

        case "ATENCAO":
            return "Atenção";

        default:
            return "Dentro do limite";
    }
}

function exibirOrcamentos() {
    budgetCount.textContent =
        `${orcamentos.length} orçamento(s) encontrado(s)`;

    atualizarIndicadores();

    if (orcamentos.length === 0) {
        budgetsList.innerHTML = `
            <div class="empty-transactions">
                <strong>Nenhum orçamento encontrado.</strong>
                <p>Cadastre um orçamento para acompanhar seus gastos.</p>
            </div>
        `;
        return;
    }

    budgetsList.innerHTML = orcamentos.map(orcamento => {
        const percentual = Number(orcamento.percentualConsumido || 0);
        const percentualVisual = Math.min(Math.max(percentual, 0), 100);

        const statusClasse = obterClasseStatus(orcamento.status);
        const statusTexto = obterTextoStatus(orcamento.status);

        return `
            <article class="budget-card">

                <div class="budget-card-header">
                    <div>
                        <h3>${escaparHTML(orcamento.categoriaNome)}</h3>
                        <span>${formatarMoeda(orcamento.gasto)} gastos de
                            ${formatarMoeda(orcamento.limite)}</span>
                    </div>

                    <span class="${statusClasse}">
                        ${statusTexto}
                    </span>
                </div>

                <div class="budget-progress-track">
                    <div class="budget-progress-fill"
                         style="width: ${percentualVisual}%">
                    </div>
                </div>

                <div class="budget-card-details">
                    <span>${percentual.toFixed(1)}% utilizado</span>
                    <strong>
                        ${formatarMoeda(orcamento.saldoDisponivel)} disponíveis
                    </strong>
                </div>

                <div class="budget-card-actions">
                    <button class="action-button edit-button"
                            data-action="edit"
                            data-id="${orcamento.id}">
                        Editar
                    </button>

                    <button class="action-button delete-button"
                            data-action="delete"
                            data-id="${orcamento.id}">
                        Excluir
                    </button>
                </div>

            </article>
        `;
    }).join("");
}

async function carregarOrcamentos() {
    budgetsList.innerHTML = `
        <p class="empty-transactions">Carregando orçamentos...</p>
    `;

    const mes = filterBudgetMonth.value;
    const ano = filterBudgetYear.value;

    if (!mes || !ano || Number(ano) < 2020) {
        budgetsList.innerHTML = `
            <p class="empty-transactions">
                Informe um mês e ano válidos.
            </p>
        `;
        return;
    }

    try {
        orcamentos = await requisicao(
            `/orcamentos/resumo?mes=${mes}&ano=${ano}`
        );

        exibirOrcamentos();

    } catch (erro) {
        budgetsList.innerHTML = `
            <p class="empty-transactions">
                ${escaparHTML(erro.message)}
            </p>
        `;
    }
}

async function salvarOrcamento(evento) {
    evento.preventDefault();

    const dados = {
        limite: Number(budgetLimit.value),
        mes: Number(budgetMonth.value),
        ano: Number(budgetYear.value),
        categoriaId: Number(budgetCategory.value)
    };

    if (!dados.categoriaId || dados.limite <= 0) {
        mostrarMensagem("Preencha todos os campos corretamente.", true);
        return;
    }

    const botaoSalvar = document.getElementById("saveBudgetButton");

    botaoSalvar.disabled = true;
    botaoSalvar.textContent = "Salvando...";

    try {
        if (orcamentoEditando !== null) {
            await requisicao(`/orcamentos/${orcamentoEditando}`, {
                method: "PUT",
                body: JSON.stringify(dados)
            });
        } else {
            await requisicao("/orcamentos", {
                method: "POST",
                body: JSON.stringify(dados)
            });
        }

        fecharFormulario();

        filterBudgetMonth.value = String(dados.mes);
        filterBudgetYear.value = dados.ano;

        await carregarOrcamentos();

    } catch (erro) {
        mostrarMensagem(erro.message, true);

    } finally {
        botaoSalvar.disabled = false;
        botaoSalvar.textContent = orcamentoEditando !== null
            ? "Atualizar orçamento"
            : "Salvar orçamento";
    }
}

async function editarOrcamento(id) {
    try {
        const orcamento = await requisicao(`/orcamentos/${id}`);

        orcamentoEditando = id;

        budgetCategory.value = String(orcamento.categoriaId);
        budgetLimit.value = orcamento.limite;
        budgetMonth.value = String(orcamento.mes);
        budgetYear.value = orcamento.ano;

        budgetFormTitle.textContent = "Editar orçamento";

        document.getElementById("saveBudgetButton").textContent =
            "Atualizar orçamento";

        mostrarMensagem("");

        abrirFormulario();

    } catch (erro) {
        alert(erro.message);
    }
}

async function excluirOrcamento(id) {
    const confirmar = confirm(
        "Tem certeza que deseja excluir este orçamento?"
    );

    if (!confirmar) {
        return;
    }

    try {
        await requisicao(`/orcamentos/${id}`, {
            method: "DELETE"
        });

        await carregarOrcamentos();

    } catch (erro) {
        alert(erro.message);
    }
}

budgetsList.addEventListener("click", async evento => {
    const botao = evento.target.closest("button[data-action]");

    if (!botao) {
        return;
    }

    const id = Number(botao.dataset.id);

    if (botao.dataset.action === "edit") {
        await editarOrcamento(id);
    }

    if (botao.dataset.action === "delete") {
        await excluirOrcamento(id);
    }
});

newBudgetButton.addEventListener("click", () => {
    budgetForm.reset();

    orcamentoEditando = null;

    budgetFormTitle.textContent = "Novo orçamento";
    document.getElementById("saveBudgetButton").textContent =
        "Salvar orçamento";

    budgetMonth.value = filterBudgetMonth.value;
    budgetYear.value = filterBudgetYear.value;

    mostrarMensagem("");
    abrirFormulario();
});

closeBudgetFormButton.addEventListener("click", fecharFormulario);

budgetForm.addEventListener("submit", salvarOrcamento);

filterBudgetButton.addEventListener("click", carregarOrcamentos);

logoutButton.addEventListener("click", () => {
    sessionStorage.removeItem("monetraToken");
    window.location.href = "/login.html";
});

async function iniciarPagina() {
    await carregarCategorias();
    await carregarOrcamentos();
}

iniciarPagina();
