
const token = sessionStorage.getItem("monetraToken");

if (!token) {
    window.location.href = "/login.html";
}

const API_URL = "";

const transactionForm = document.getElementById("transactionForm");
const transactionFormPanel = document.getElementById("transactionFormPanel");
const transactionsTable = document.getElementById("transactionsTable");

const descricaoInput = document.getElementById("descricao");
const valorInput = document.getElementById("valor");
const tipoInput = document.getElementById("tipo");
const categoriaInput = document.getElementById("categoriaId");
const dataInput = document.getElementById("data");

const filterTipo = document.getElementById("filterTipo");
const filterCategoria = document.getElementById("filterCategoria");
const filterDataInicial = document.getElementById("filterDataInicial");
const filterDataFinal = document.getElementById("filterDataFinal");

const formMessage = document.getElementById("formMessage");
const formTitle = document.getElementById("formTitle");
const transactionCount = document.getElementById("transactionCount");

const summaryReceitas = document.getElementById("summaryReceitas");
const summaryDespesas = document.getElementById("summaryDespesas");
const summarySaldo = document.getElementById("summarySaldo");

const transactionsChartCanvas = document.getElementById("transactionsChart");

let transactionsChart = null;

let categorias = [];
let transacoes = [];
let transacaoEditando = null;

// CONVERSÃO DOS TIPOS

function converterTipo(tipo) {
    const valor = tipo.toLowerCase();

    if (valor === "receita") return "entrada";
    if (valor === "despesa") return "saida";

    return valor;
}

function formatarTipo(tipo) {
    return tipo.toLowerCase() === "entrada"
        ? "Receita"
        : "Despesa";
}

// REQUISIÇÕES À API

async function requisicao(endpoint, options = {}) {
    const resposta = await fetch(API_URL + endpoint, {
        ...options,
        headers: {
            "Authorization": `Bearer ${token}`,
            "Content-Type": "application/json",
            ...options.headers
        }
    });

    if (!resposta.ok) {
        let mensagem = "Não foi possível realizar a operação.";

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

// FORMATAÇÃO

function formatarMoeda(valor) {
    return Number(valor).toLocaleString("pt-BR", {
        style: "currency",
        currency: "BRL"
    });
}

function formatarData(data) {
    if (!data) return "-";

    const [ano, mes, dia] = data.split("-");
    return `${dia}/${mes}/${ano}`;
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

// CATEGORIAS

async function carregarCategorias() {
    categorias = await requisicao("/categorias");

    filterCategoria.innerHTML = '<option value="">Todas</option>';

    categorias.forEach(categoria => {
        filterCategoria.innerHTML += `
            <option value="${categoria.id}">
                ${escaparHTML(categoria.nome)}
            </option>
        `;
    });

    atualizarCategoriasFormulario();
}

function atualizarCategoriasFormulario() {
    const tipoSelecionado = tipoInput.value
        ? converterTipo(tipoInput.value)
        : "";

    categoriaInput.innerHTML = '<option value="">Selecione</option>';

    if (!tipoSelecionado) return;

    const tipoCategoria = tipoSelecionado === "entrada"
        ? "entrada"
        : "despesa";

    const categoriasFiltradas = categorias.filter(categoria =>
        String(categoria.tipo).toLowerCase() === tipoCategoria
    );

    categoriasFiltradas.forEach(categoria => {
        categoriaInput.innerHTML += `
            <option value="${categoria.id}">
                ${escaparHTML(categoria.nome)}
            </option>
        `;
    });
}

// LISTAGEM

async function carregarTransacoes() {
    try {
        const parametros = new URLSearchParams();

        if (filterTipo.value) {
            parametros.append("tipo", converterTipo(filterTipo.value));
        }

        if (filterCategoria.value) {
            parametros.append("categoriaId", filterCategoria.value);
        }

        if (filterDataInicial.value) {
            parametros.append("dataInicial", filterDataInicial.value);
        }

        if (filterDataFinal.value) {
            parametros.append("dataFinal", filterDataFinal.value);
        }

        const query = parametros.toString();

        transacoes = await requisicao(
            "/transacoes" + (query ? `?${query}` : "")
        );

        exibirTransacoes();

    } catch (erro) {
        transactionsTable.innerHTML = `
            <tr>
                <td colspan="6" class="empty-transactions">
                    ${escaparHTML(erro.message)}
                </td>
            </tr>
        `;

        transactionCount.textContent = "Erro ao carregar";
    }
}

// INDICADORES FINANCEIROS

function atualizarIndicadores() {
    const totalReceitas = transacoes
        .filter(t => String(t.tipo).toLowerCase() === "entrada")
        .reduce((total, t) => total + Number(t.valor), 0);

    const totalDespesas = transacoes
        .filter(t => String(t.tipo).toLowerCase() === "saida")
        .reduce((total, t) => total + Number(t.valor), 0);

    const saldo = totalReceitas - totalDespesas;

    summaryReceitas.textContent = formatarMoeda(totalReceitas);
    summaryDespesas.textContent = formatarMoeda(totalDespesas);
    summarySaldo.textContent = formatarMoeda(saldo);

    summarySaldo.style.color = saldo >= 0
        ? "#16845C"
        : "#D85C5C";

    atualizarGrafico(totalReceitas, totalDespesas);
}

// GRÁFICO

function atualizarGrafico(receitas, despesas) {
    if (!transactionsChartCanvas || typeof Chart === "undefined") {
        console.error("Chart.js não foi carregado.");
        return;
    }

    if (transactionsChart) {
        transactionsChart.data.datasets[0].data = [receitas];
        transactionsChart.data.datasets[1].data = [despesas];
        transactionsChart.update();
        return;
    }

    transactionsChart = new Chart(transactionsChartCanvas, {
        type: "bar",

        data: {
            labels: ["Movimentações"],

            datasets: [
                {
                    label: "Receitas",
                    data: [receitas],
                    backgroundColor: "#16845C",
                    borderRadius: 8,
                    maxBarThickness: 65
                },
                {
                    label: "Despesas",
                    data: [despesas],
                    backgroundColor: "#D85C5C",
                    borderRadius: 8,
                    maxBarThickness: 65
                }
            ]
        },

        options: {
            responsive: true,
            maintainAspectRatio: false,

            plugins: {
                legend: {
                    position: "top",
                    labels: {
                        usePointStyle: true,
                        padding: 20
                    }
                },

                tooltip: {
                    callbacks: {
                        label: function(context) {
                            return context.dataset.label + ": " +
                                formatarMoeda(context.raw);
                        }
                    }
                }
            },

            scales: {
                y: {
                    beginAtZero: true,

                    ticks: {
                        callback: function(value) {
                            return new Intl.NumberFormat("pt-BR", {
                                style: "currency",
                                currency: "BRL",
                                maximumFractionDigits: 0
                            }).format(value);
                        }
                    },

                    grid: {
                        color: "#EEF1EE"
                    }
                },

                x: {
                    grid: {
                        display: false
                    }
                }
            }
        }
    });
}

// EXIBIÇÃO DAS TRANSAÇÕES

function exibirTransacoes() {
    atualizarIndicadores();

    transactionCount.textContent =
        `${transacoes.length} transação(ões)`;

    if (transacoes.length === 0) {
        transactionsTable.innerHTML = `
            <tr>
                <td colspan="6" class="empty-transactions">
                    Nenhuma transação encontrada.
                </td>
            </tr>
        `;
        return;
    }

    transactionsTable.innerHTML = transacoes.map(transacao => {
        const categoria = categorias.find(
            item => item.id === transacao.categoriaId
        );

        const tipo = String(transacao.tipo).toLowerCase();
        const classe = tipo === "entrada" ? "income" : "expense";

        return `
            <tr>
                <td class="transaction-description">
                    ${escaparHTML(transacao.descricao)}
                </td>

                <td>
                    <span class="category-tag">
                        ${escaparHTML(categoria?.nome || "Sem categoria")}
                    </span>
                </td>

                <td>${formatarTipo(tipo)}</td>

                <td class="transaction-date">
                    ${formatarData(transacao.data)}
                </td>

                <td class="transaction-value ${classe}">
                    ${formatarMoeda(transacao.valor)}
                </td>

                <td>
                    <button type="button"
                        class="action-button edit-button"
                        data-action="edit"
                        data-id="${transacao.id}">
                        Editar
                    </button>

                    <button type="button"
                        class="action-button delete-button"
                        data-action="delete"
                        data-id="${transacao.id}">
                        Excluir
                    </button>
                </td>
            </tr>
        `;
    }).join("");
}

// ABRIR FORMULÁRIO

function abrirFormulario() {
    transacaoEditando = null;

    transactionForm.reset();

    formTitle.textContent = "Nova transação";

    document.getElementById("saveTransactionButton").textContent =
        "Salvar transação";

    formMessage.textContent = "";

    atualizarCategoriasFormulario();

    transactionFormPanel.hidden = false;

    transactionFormPanel.scrollIntoView({
        behavior: "smooth",
        block: "start"
    });
}

// FECHAR FORMULÁRIO

function fecharFormulario() {
    transactionFormPanel.hidden = true;
    transactionForm.reset();
    transacaoEditando = null;
    formMessage.textContent = "";
}

// EDITAR TRANSAÇÃO

async function editarTransacao(id) {
    try {
        const transacao = await requisicao(`/transacoes/${id}`);

        transacaoEditando = id;

        descricaoInput.value = transacao.descricao;
        valorInput.value = transacao.valor;
        dataInput.value = transacao.data;

        tipoInput.value =
            transacao.tipo.toLowerCase() === "entrada"
                ? "RECEITA"
                : "DESPESA";

        atualizarCategoriasFormulario();

        categoriaInput.value = transacao.categoriaId;

        formTitle.textContent = "Editar transação";

        document.getElementById("saveTransactionButton").textContent =
            "Salvar alterações";

        formMessage.textContent = "";

        transactionFormPanel.hidden = false;

        transactionFormPanel.scrollIntoView({
            behavior: "smooth",
            block: "start"
        });

    } catch (erro) {
        alert(erro.message);
    }
}

// EXCLUIR TRANSAÇÃO

async function excluirTransacao(id) {
    const confirmar = confirm(
        "Tem certeza de que deseja excluir esta transação?"
    );

    if (!confirmar) return;

    try {
        await requisicao(`/transacoes/${id}`, {
            method: "DELETE"
        });

        await carregarTransacoes();

    } catch (erro) {
        alert(erro.message);
    }
}

// SALVAR TRANSAÇÃO

transactionForm.addEventListener("submit", async evento => {
    evento.preventDefault();

    formMessage.textContent = "";

    const transacao = {
        descricao: descricaoInput.value.trim(),
        valor: Number(valorInput.value),
        data: dataInput.value,
        tipo: converterTipo(tipoInput.value),
        categoriaId: Number(categoriaInput.value)
    };

    if (!transacao.descricao ||
        !transacao.valor ||
        transacao.valor <= 0 ||
        !transacao.data ||
        !transacao.tipo ||
        !transacao.categoriaId) {

        formMessage.textContent =
            "Preencha todos os campos corretamente.";

        return;
    }

    try {
        const endpoint = transacaoEditando
            ? `/transacoes/${transacaoEditando}`
            : "/transacoes";

        const metodo = transacaoEditando ? "PUT" : "POST";

        await requisicao(endpoint, {
            method: metodo,
            body: JSON.stringify(transacao)
        });

        fecharFormulario();

        await carregarTransacoes();

    } catch (erro) {
        formMessage.textContent = erro.message;
    }
});

// EVENTOS

document.getElementById("newTransactionButton")
    .addEventListener("click", abrirFormulario);

document.getElementById("closeFormButton")
    .addEventListener("click", fecharFormulario);

tipoInput.addEventListener("change", atualizarCategoriasFormulario);

document.getElementById("filterButton")
    .addEventListener("click", carregarTransacoes);

document.getElementById("clearFiltersButton")
    .addEventListener("click", () => {
        filterTipo.value = "";
        filterCategoria.value = "";
        filterDataInicial.value = "";
        filterDataFinal.value = "";

        carregarTransacoes();
    });

transactionsTable.addEventListener("click", evento => {
    const botao = evento.target.closest("button[data-action]");

    if (!botao) return;

    const id = Number(botao.dataset.id);

    if (botao.dataset.action === "edit") {
        editarTransacao(id);
    }

    if (botao.dataset.action === "delete") {
        excluirTransacao(id);
    }
});

// LOGOUT

document.getElementById("logoutButton")
    .addEventListener("click", () => {
        sessionStorage.removeItem("monetraToken");
        window.location.href = "/login.html";
    });

// INICIALIZAÇÃO

async function iniciarPagina() {
    try {
        await carregarCategorias();
        await carregarTransacoes();
    } catch (erro) {
        transactionsTable.innerHTML = `
            <tr>
                <td colspan="6" class="empty-transactions">
                    ${escaparHTML(erro.message)}
                </td>
            </tr>
        `;
    }
}

iniciarPagina();
