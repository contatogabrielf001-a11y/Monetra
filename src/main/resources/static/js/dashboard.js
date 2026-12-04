
const token = sessionStorage.getItem("monetraToken");

if (!token) {
    window.location.href = "/login.html";
}

const API_URL = "";

const totalReceitas = document.getElementById("totalReceitas");
const totalDespesas = document.getElementById("totalDespesas");
const saldoTotal = document.getElementById("saldoTotal");

const comparacaoReceitas = document.getElementById("comparacaoReceitas");
const comparacaoDespesas = document.getElementById("comparacaoDespesas");
const comparacaoSaldo = document.getElementById("comparacaoSaldo");

const transactionsTable = document.getElementById("transactionsTable");
const logoutButton = document.getElementById("logoutButton");
const categoryLegend = document.getElementById("categoryLegend");

let financialChartInstance = null;
let categoryChartInstance = null;

const chartColors = [
    "#16745B",
    "#D5A85C",
    "#547C9B",
    "#9B6B8E",
    "#7B8D5A",
    "#C47755",
    "#7777A8",
    "#A0A0A0"
];

const formatarMoeda = (valor) => {
    return Number(valor || 0).toLocaleString("pt-BR", {
        style: "currency",
        currency: "BRL"
    });
};

async function requisicao(endpoint) {
    const response = await fetch(`${API_URL}${endpoint}`, {
        method: "GET",
        headers: {
            "Authorization": `Bearer ${token}`,
            "Content-Type": "application/json"
        }
    });

    if (response.status === 401) {
        sessionStorage.removeItem("monetraToken");
        window.location.href = "/login.html";
        throw new Error("Sessão expirada. Faça login novamente.");
    }

    if (!response.ok) {
        throw new Error(
            `Erro ao consultar ${endpoint}: ${response.status}`
        );
    }

    return response.json();
}

function exibirResumo(relatorio) {
    totalReceitas.textContent = formatarMoeda(relatorio.totalEntradas);
    totalDespesas.textContent = formatarMoeda(relatorio.totalDespesas);
    saldoTotal.textContent = formatarMoeda(relatorio.saldoMensal);
}

function exibirComparacao(elemento, diferenca, tipo, valorAnterior) {
    if (!elemento) return;

    elemento.classList.remove(
        "comparison-positive",
        "comparison-negative",
        "comparison-neutral"
    );

    const valor = Number(diferenca || 0);
    const anterior = Number(valorAnterior || 0);

    if (valor === 0) {
        elemento.textContent = "Sem alteração em relação ao mês anterior";
        elemento.classList.add("comparison-neutral");
        return;
    }

    const aumentou = valor > 0;
    const valorAbsoluto = formatarMoeda(Math.abs(valor));

    const resultadoPositivo =
        tipo === "despesa" ? !aumentou : aumentou;

    const direcao = aumentou ? "↑" : "↓";
    const descricao = aumentou ? "a mais" : "a menos";

    let percentualTexto = "";

    if (anterior !== 0) {
        const percentual = (
            Math.abs(valor) / Math.abs(anterior)
        ) * 100;

        percentualTexto = ` (${percentual.toLocaleString("pt-BR", {
            minimumFractionDigits: 1,
            maximumFractionDigits: 1
        })}%)`;
    } else {
        percentualTexto = " (sem base anterior)";
    }

    elemento.textContent =
        `${direcao} ${valorAbsoluto} ${descricao}${percentualTexto}`;

    elemento.classList.add(
        resultadoPositivo
            ? "comparison-positive"
            : "comparison-negative"
    );
}

function exibirComparativos(comparativo) {
    const diferencaEntradas = Number(
        comparativo.diferencaEntradas || 0
    );

    const diferencaDespesas = Number(
        comparativo.diferencaDespesas || 0
    );

    const receitasAnteriores = Number(
        comparativo.primeiroPeriodo.totalEntradas || 0
    );

    const despesasAnteriores = Number(
        comparativo.primeiroPeriodo.totalDespesas || 0
    );

    const saldoAnterior = Number(
        comparativo.primeiroPeriodo.saldoMensal || 0
    );

    const saldoAtual = Number(
        comparativo.segundoPeriodo.saldoMensal || 0
    );

    const diferencaSaldo = saldoAtual - saldoAnterior;

    exibirComparacao(
        comparacaoReceitas,
        diferencaEntradas,
        "receita",
        receitasAnteriores
    );

    exibirComparacao(
        comparacaoDespesas,
        diferencaDespesas,
        "despesa",
        despesasAnteriores
    );

    exibirComparacao(
        comparacaoSaldo,
        diferencaSaldo,
        "saldo",
        saldoAnterior
    );
}

function criarGraficoFinanceiro(relatorio) {
    const canvas = document.getElementById("financialChart");

    if (!canvas) {
        throw new Error("Canvas financialChart não encontrado.");
    }

    if (typeof Chart === "undefined") {
        throw new Error("Chart.js não foi carregado.");
    }

    const container = canvas.parentElement;

    if (financialChartInstance) {
        financialChartInstance.destroy();
        financialChartInstance = null;
    }

    const receitas = Number(relatorio.totalEntradas || 0);
    const despesas = Number(relatorio.totalDespesas || 0);

    let estadoVazio = document.getElementById("financialEmptyState");

    if (receitas === 0 && despesas === 0) {
        canvas.style.display = "none";

        if (!estadoVazio) {
            estadoVazio = document.createElement("div");
            estadoVazio.id = "financialEmptyState";
            estadoVazio.className = "financial-empty-state";

            estadoVazio.innerHTML = `
                <div class="financial-empty-icon">
                    <span>↗</span>
                </div>

                <h4>Nenhuma movimentação neste mês</h4>

                <p>
                    Quando você registrar receitas ou despesas,
                    seu fluxo financeiro aparecerá aqui.
                </p>
            `;

            container.appendChild(estadoVazio);
        }

        estadoVazio.style.display = "flex";
        return;
    }

    canvas.style.display = "block";

    if (estadoVazio) {
        estadoVazio.style.display = "none";
    }

    financialChartInstance = new Chart(canvas, {
        type: "bar",

        data: {
            labels: ["Receitas", "Despesas"],

            datasets: [{
                label: "Movimentação do mês",
                data: [receitas, despesas],
                backgroundColor: ["#16745B", "#D96C6C"],
                borderRadius: 10,
                borderSkipped: false,
                maxBarThickness: 90,
                barPercentage: 0.55,
                categoryPercentage: 0.65
            }]
        },

        options: {
            responsive: true,
            maintainAspectRatio: false,

            animation: {
                duration: 900,
                easing: "easeOutQuart"
            },

            plugins: {
                legend: {
                    display: false
                },

                tooltip: {
                    backgroundColor: "#102B27",
                    titleColor: "#FFFFFF",
                    bodyColor: "#FFFFFF",
                    padding: 12,
                    cornerRadius: 8,

                    callbacks: {
                        label: function (context) {
                            return formatarMoeda(context.raw);
                        }
                    }
                }
            },

            scales: {
                x: {
                    grid: {
                        display: false
                    },
                    border: {
                        display: false
                    },
                    ticks: {
                        color: "#52645F",
                        font: {
                            family: "DM Sans",
                            size: 13,
                            weight: "600"
                        }
                    }
                },

                y: {
                    beginAtZero: true,
                    border: {
                        display: false,
                        dash: [4, 4]
                    },
                    grid: {
                        color: "rgba(16, 43, 39, 0.08)"
                    },
                    ticks: {
                        color: "#87938F",
                        padding: 10,

                        callback: function (valor) {
                            return Number(valor).toLocaleString(
                                "pt-BR",
                                {
                                    notation: "compact",
                                    style: "currency",
                                    currency: "BRL"
                                }
                            );
                        }
                    }
                }
            }
        }
    });
}

function criarGraficoCategorias(relatoriosCategorias) {
    const canvas = document.getElementById("categoryChart");

    if (!canvas || typeof Chart === "undefined") {
        throw new Error("Canvas ou Chart.js não encontrado.");
    }

    const container = canvas.parentElement;

    if (categoryChartInstance) {
        categoryChartInstance.destroy();
        categoryChartInstance = null;
    }

    categoryLegend.innerHTML = "";

    const categorias = (relatoriosCategorias || [])
        .filter(item => Number(item.totalGasto) > 0)
        .sort((a, b) => Number(b.totalGasto) - Number(a.totalGasto));

    if (categorias.length === 0) {
        canvas.style.display = "none";
        container.style.display = "none";

        categoryLegend.classList.add("empty-state");
        categoryLegend.textContent =
            "Nenhuma despesa registrada neste mês.";

        return;
    }

    container.style.display = "flex";
    canvas.style.display = "block";
    categoryLegend.classList.remove("empty-state");

    categoryChartInstance = new Chart(canvas, {
        type: "doughnut",

        data: {
            labels: categorias.map(item => item.categoriaNome),

            datasets: [{
                data: categorias.map(item => Number(item.totalGasto)),
                backgroundColor: categorias.map(
                    (_, index) => chartColors[index % chartColors.length]
                ),
                borderWidth: 0,
                hoverOffset: 6
            }]
        },

        options: {
            responsive: true,
            maintainAspectRatio: false,
            cutout: "68%",

            plugins: {
                legend: {
                    display: false
                },

                tooltip: {
                    callbacks: {
                        label: function (context) {
                            return `${context.label}: ${formatarMoeda(context.raw)}`;
                        }
                    }
                }
            }
        }
    });

    categorias.forEach((categoria, index) => {
        const item = document.createElement("div");
        item.className = "legend-item";

        const bolinha = document.createElement("span");
        bolinha.className = "legend-dot";
        bolinha.style.backgroundColor =
            chartColors[index % chartColors.length];

        const nome = document.createElement("span");
        nome.className = "legend-name";
        nome.textContent = categoria.categoriaNome;

        const valor = document.createElement("span");
        valor.className = "legend-value";
        valor.textContent = formatarMoeda(categoria.totalGasto);

        item.append(bolinha, nome, valor);
        categoryLegend.appendChild(item);
    });
}

function exibirTransacoes(transacoes, categorias) {
    transactionsTable.innerHTML = "";

    if (!transacoes || transacoes.length === 0) {
        transactionsTable.innerHTML = `
            <tr>
                <td colspan="4" class="empty-transactions">
                    Nenhuma transação encontrada.
                </td>
            </tr>
        `;
        return;
    }

    const mapaCategorias = new Map(
        categorias.map(categoria => [
            categoria.id,
            categoria.nome
        ])
    );

    const recentes = [...transacoes]
        .sort((a, b) => new Date(b.data) - new Date(a.data))
        .slice(0, 5);

    recentes.forEach(transacao => {
        const linha = document.createElement("tr");
        linha.className = "transaction-row";

        const tipo = String(transacao.tipo || "")
            .toLowerCase()
            .normalize("NFD")
            .replace(/[\u0300-\u036f]/g, "");

        const ehEntrada = ["entrada", "receita", "income"].includes(tipo);
        const ehDespesa = ["saida", "despesa", "expense"].includes(tipo);

        const descricao = document.createElement("td");
        descricao.className = "transaction-description";
        descricao.textContent = transacao.descricao;

        const categoria = document.createElement("td");
        categoria.className = "transaction-category";

        const categoriaNome =
            mapaCategorias.get(transacao.categoriaId) || "Sem categoria";

        const etiqueta = document.createElement("span");
        etiqueta.className = "category-tag";
        etiqueta.textContent = categoriaNome;

        categoria.appendChild(etiqueta);

        const valor = document.createElement("td");
        valor.className = "transaction-value";

        const valorFormatado = formatarMoeda(transacao.valor);

        if (ehEntrada) {
            valor.classList.add("income");
            valor.textContent = `+ ${valorFormatado}`;
        } else if (ehDespesa) {
            valor.classList.add("expense");
            valor.textContent = `− ${valorFormatado}`;
        } else {
            valor.textContent = valorFormatado;
        }

        const data = document.createElement("td");
        data.className = "transaction-date";

        const dataFormatada = new Date(
            `${transacao.data}T00:00:00`
        );

        data.textContent = Number.isNaN(dataFormatada.getTime())
            ? transacao.data
            : dataFormatada.toLocaleDateString("pt-BR");

        linha.append(descricao, categoria, valor, data);
        transactionsTable.appendChild(linha);
    });
}

async function carregarDashboard() {
    try {
        const agora = new Date();

        const mes = agora.getMonth() + 1;
        const ano = agora.getFullYear();

        const dataAnterior = new Date(ano, mes - 2, 1);

        const mesAnterior = dataAnterior.getMonth() + 1;
        const anoAnterior = dataAnterior.getFullYear();

        const [
            relatorio,
            relatoriosCategorias,
            transacoes,
            categorias,
            comparativo
        ] = await Promise.all([
            requisicao(`/relatorios/mensal?mes=${mes}&ano=${ano}`),
            requisicao(`/relatorios/categorias?mes=${mes}&ano=${ano}`),
            requisicao("/transacoes"),
            requisicao("/categorias"),
            requisicao(
                `/relatorios/comparativo?mes1=${mesAnterior}&ano1=${anoAnterior}&mes2=${mes}&ano2=${ano}`
            )
        ]);

        exibirResumo(relatorio);
        exibirComparativos(comparativo);
        criarGraficoFinanceiro(relatorio);
        criarGraficoCategorias(relatoriosCategorias);
        exibirTransacoes(transacoes, categorias);

    } catch (error) {
        console.error("Erro ao carregar dashboard:", error);

        totalReceitas.textContent = "Indisponível";
        totalDespesas.textContent = "Indisponível";
        saldoTotal.textContent = "Indisponível";

        transactionsTable.innerHTML = `
            <tr>
                <td colspan="4">
                    Não foi possível carregar as transações.
                </td>
            </tr>
        `;

        if (categoryLegend) {
            categoryLegend.textContent =
                "Não foi possível carregar as categorias.";
        }
    }
}

logoutButton.addEventListener("click", () => {
    sessionStorage.removeItem("monetraToken");
    window.location.href = "/login.html";
});

carregarDashboard();
