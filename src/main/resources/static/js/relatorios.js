
const token = sessionStorage.getItem("monetraToken");

if (!token) {
    window.location.href = "/login.html";
}

const API_URL = "";

const reportMonth = document.getElementById("reportMonth");
const reportYear = document.getElementById("reportYear");
const generateReportButton = document.getElementById("generateReportButton");
const exportReportButton = document.getElementById("exportReportButton");
const reportMessage = document.getElementById("reportMessage");

const monthlyReport = document.getElementById("monthlyReport");
const reportIncome = document.getElementById("reportIncome");
const reportExpenses = document.getElementById("reportExpenses");
const reportBalance = document.getElementById("reportBalance");
const categoryReport = document.getElementById("categoryReport");

const compareMonth1 = document.getElementById("compareMonth1");
const compareYear1 = document.getElementById("compareYear1");
const compareMonth2 = document.getElementById("compareMonth2");
const compareYear2 = document.getElementById("compareYear2");

const compareReportButton = document.getElementById("compareReportButton");
const comparisonMessage = document.getElementById("comparisonMessage");
const comparisonResults = document.getElementById("comparisonResults");
const comparisonIncome = document.getElementById("comparisonIncome");
const comparisonExpenses = document.getElementById("comparisonExpenses");
const comparisonDetails = document.getElementById("comparisonDetails");

const logoutButton = document.getElementById("logoutButton");

const hoje = new Date();
const mesAtual = hoje.getMonth() + 1;
const anoAtual = hoje.getFullYear();

reportMonth.value = String(mesAtual);
reportYear.value = anoAtual;

compareMonth1.value = String(mesAtual === 1 ? 12 : mesAtual - 1);
compareYear1.value = mesAtual === 1 ? anoAtual - 1 : anoAtual;

compareMonth2.value = String(mesAtual);
compareYear2.value = anoAtual;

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

function mostrarMensagem(elemento, mensagem, erro = false) {
    elemento.textContent = mensagem;
    elemento.style.color = erro ? "#D85C5C" : "#16745B";
}

async function requisicao(endpoint, opcoes = {}) {
    const resposta = await fetch(API_URL + endpoint, {
        ...opcoes,
        headers: {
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

    return resposta.json();
}

function validarPeriodo(mes, ano) {
    return Number(mes) >= 1
        && Number(mes) <= 12
        && Number.isInteger(Number(ano))
        && Number(ano) >= 2020
        && Number(ano) <= 2100;
}

async function gerarRelatorio() {
    const mes = Number(reportMonth.value);
    const ano = Number(reportYear.value);

    if (!validarPeriodo(mes, ano)) {
        mostrarMensagem(reportMessage, "Informe um mês e ano válidos.", true);
        return;
    }

    generateReportButton.disabled = true;
    generateReportButton.textContent = "Gerando...";

    mostrarMensagem(reportMessage, "Consultando dados financeiros...");

    try {
        const [mensal, categorias] = await Promise.all([
            requisicao(`/relatorios/mensal?mes=${mes}&ano=${ano}`),
            requisicao(`/relatorios/categorias?mes=${mes}&ano=${ano}`)
        ]);

        reportIncome.textContent = formatarMoeda(mensal.totalEntradas);
        reportExpenses.textContent = formatarMoeda(mensal.totalDespesas);
        reportBalance.textContent = formatarMoeda(mensal.saldoMensal);

        exibirCategorias(categorias);

        monthlyReport.hidden = false;

        mostrarMensagem(
            reportMessage,
            `Relatório de ${String(mes).padStart(2, "0")}/${ano} gerado com sucesso.`
        );

    } catch (erro) {
        monthlyReport.hidden = true;
        mostrarMensagem(reportMessage, erro.message, true);

    } finally {
        generateReportButton.disabled = false;
        generateReportButton.textContent = "Gerar relatório";
    }
}

function exibirCategorias(categorias) {
    if (!categorias || categorias.length === 0) {
        categoryReport.innerHTML = `
            <div class="empty-transactions">
                <strong>Nenhuma despesa registrada neste período.</strong>
                <p>Quando houver despesas, elas aparecerão aqui.</p>
            </div>
        `;
        return;
    }

    const total = categorias.reduce(
        (soma, categoria) => soma + Number(categoria.totalGasto || 0),
        0
    );

    categoryReport.innerHTML = categorias.map(categoria => {
        const valor = Number(categoria.totalGasto || 0);
        const percentual = total > 0 ? (valor / total) * 100 : 0;

        return `
            <article class="report-category-item">
                <div>
                    <strong>${escaparHTML(categoria.categoriaNome)}</strong>
                    <div class="report-category-progress">
                        <div class="report-category-progress-fill"
                             style="width: ${percentual}%"></div>
                    </div>
                    <small>${percentual.toFixed(1)}% das despesas</small>
                </div>

                <span>${formatarMoeda(valor)}</span>
            </article>
        `;
    }).join("");
}

async function compararPeriodos() {
    const mes1 = Number(compareMonth1.value);
    const ano1 = Number(compareYear1.value);
    const mes2 = Number(compareMonth2.value);
    const ano2 = Number(compareYear2.value);

    if (!validarPeriodo(mes1, ano1) || !validarPeriodo(mes2, ano2)) {
        mostrarMensagem(comparisonMessage, "Informe períodos válidos.", true);
        return;
    }

    if (mes1 === mes2 && ano1 === ano2) {
        mostrarMensagem(
            comparisonMessage,
            "Selecione dois períodos diferentes.",
            true
        );
        return;
    }

    compareReportButton.disabled = true;
    compareReportButton.textContent = "Comparando...";

    mostrarMensagem(comparisonMessage, "Comparando períodos...");

    try {
        const dados = await requisicao(
            `/relatorios/comparativo?mes1=${mes1}&ano1=${ano1}&mes2=${mes2}&ano2=${ano2}`
        );

        comparisonIncome.textContent = formatarMoeda(dados.diferencaEntradas);
        comparisonExpenses.textContent = formatarMoeda(dados.diferencaDespesas);

        const primeiro = dados.primeiroPeriodo;
        const segundo = dados.segundoPeriodo;

        comparisonDetails.innerHTML = `
            <div class="comparison-periods">

                <div class="comparison-period-card">
                    <h4>Primeiro período</h4>
                    <p>${String(primeiro.mes).padStart(2, "0")}/${primeiro.ano}</p>
                    <span>Receitas: ${formatarMoeda(primeiro.totalEntradas)}</span>
                    <span>Despesas: ${formatarMoeda(primeiro.totalDespesas)}</span>
                    <strong>Saldo: ${formatarMoeda(primeiro.saldoMensal)}</strong>
                </div>

                <div class="comparison-period-card">
                    <h4>Segundo período</h4>
                    <p>${String(segundo.mes).padStart(2, "0")}/${segundo.ano}</p>
                    <span>Receitas: ${formatarMoeda(segundo.totalEntradas)}</span>
                    <span>Despesas: ${formatarMoeda(segundo.totalDespesas)}</span>
                    <strong>Saldo: ${formatarMoeda(segundo.saldoMensal)}</strong>
                </div>

            </div>
        `;

        comparisonResults.hidden = false;

        mostrarMensagem(
            comparisonMessage,
            "Comparativo gerado com sucesso."
        );

    } catch (erro) {
        comparisonResults.hidden = true;
        mostrarMensagem(comparisonMessage, erro.message, true);

    } finally {
        compareReportButton.disabled = false;
        compareReportButton.textContent = "Comparar períodos";
    }
}

async function exportarCSV() {
    const mes = Number(reportMonth.value);
    const ano = Number(reportYear.value);

    if (!validarPeriodo(mes, ano)) {
        mostrarMensagem(reportMessage, "Informe um mês e ano válidos.", true);
        return;
    }

    exportReportButton.disabled = true;
    exportReportButton.textContent = "Exportando...";

    try {
        const resposta = await fetch(
            `/relatorios/exportar?mes=${mes}&ano=${ano}`,
            {
                headers: {
                    "Authorization": `Bearer ${token}`
                }
            }
        );

        if (resposta.status === 401 || resposta.status === 403) {
            sessionStorage.removeItem("monetraToken");
            window.location.href = "/login.html";
            throw new Error("Sessão expirada. Faça login novamente.");
        }

        if (!resposta.ok) {
            throw new Error("Não foi possível exportar o relatório.");
        }

        const arquivo = await resposta.blob();
        const url = URL.createObjectURL(arquivo);

        const link = document.createElement("a");
        link.href = url;
        link.download = `relatorio-monetra-${mes}-${ano}.csv`;

        document.body.appendChild(link);
        link.click();
        link.remove();

        URL.revokeObjectURL(url);

        mostrarMensagem(reportMessage, "Relatório exportado com sucesso.");

    } catch (erro) {
        mostrarMensagem(reportMessage, erro.message, true);

    } finally {
        exportReportButton.disabled = false;
        exportReportButton.textContent = "Exportar CSV";
    }
}

generateReportButton.addEventListener("click", gerarRelatorio);

compareReportButton.addEventListener("click", compararPeriodos);

exportReportButton.addEventListener("click", exportarCSV);

logoutButton.addEventListener("click", () => {
    sessionStorage.removeItem("monetraToken");
    window.location.href = "/login.html";
});
