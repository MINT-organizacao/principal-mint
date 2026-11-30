let graficoPrevisao = null;

function criarGraficoPrevisao(dados) {

    let meses = [];
    let historico = [];
    let previsao = [];

    // add os dados historicos
    for (let item of dados.historico_prejuizos) {
        meses.push(item.mes);
        historico.push(item.prejuizo);
        previsao.push(null);}

    //ultimo custo registrado com a previsao
    if (dados.previsao_prejuizos.length > 0 && historico.length > 0) {
        previsao[historico.length - 1] = historico[historico.length - 1];}

    //add os dados da previsao
    for (let item of dados.previsao_prejuizos) {
        meses.push(item.mes);
        historico.push(null);
        previsao.push(item.prejuizo);}

    // apagar o grafico de antes, antes de atualizar
    if (graficoPrevisao != null) {
        graficoPrevisao.destroy();}

    graficoPrevisao = new Chart(
        document.getElementById("graficoPrevisao"), {
        type: "line",
        data: {
            labels: meses,
            datasets: [
                {label: "Custo registrado",
                data: historico,
                borderColor: "#d10404",
                backgroundColor: "#d10404",
                tension: 0.35,
                borderWidth: 3,
                pointRadius: 4
                },
                {label: "Custo projetado",
                data: previsao,
                borderColor: "#f6bd4a",
                backgroundColor: "#f6bd4a",
                tension: 0.35,
                borderWidth: 3,                    
                borderDash: [7, 5],
                pointRadius: 4
                }]},
options: {
            responsive: true,
            maintainAspectRatio: false,
            interaction: {
            mode: "index",
            intersect: false
            },plugins: {
                legend: {
                labels: {
                boxWidth: 12
                }},
                tooltip: {
                    callbacks: {
                        label: function(item) {
                            return item.dataset.label + ": " +
                                item.parsed.y.toLocaleString("pt-BR", {
                                    style: "currency",
                                    currency: "BRL"
                                });}}} },
scales: {
     x: {grid: { display: false}},
                y: {beginAtZero: true,
                    ticks: {
                        callback: function(valor) {
                            return "R$ " + valor.toLocaleString("pt-BR");
                        }
                    },grid: {
                        color: "#2a2b30"}}}}});
}


//hospitais

let hospitais = [];
let graficoHospitais = null;

let cores = [
'#d10404', 
  '#e23321', 
  '#f3623e', 
  '#ed873c', 
  '#e7ab3a', 
  '#7fa12c', 
  '#16961d' 
];

function criarGraficoHospitais(dados) {
    hospitais = [];
    // preenche com dado do gold
    for (let item of dados.prejuizo_por_hospital) {
        hospitais.push({
            nome: item.hospital,
            valor: item.prejuizo
        });}
    // apagar o grafico anterior
    if (graficoHospitais != null) {
        graficoHospitais.destroy();}

    graficoHospitais = new Chart(
        document.getElementById("graficoHospitais"), {
        type: "treemap",
        data: {
            datasets: [{
                label: "Custo por hospital",
                tree: hospitais,
                key: "valor",
                groups: ["nome"],
                backgroundColor: function(contexto) {
                    return cores[contexto.dataIndex % cores.length];
                },
                borderColor: "#151619",
                borderWidth: 4,
                labels: {
                    display: true,
                    color: "#ffffff",
                    font: {
                        size: 13,
                        weight: "bold"
                    },formatter: function(contexto) {
                        let item = contexto.raw._data;
                        return [
                            item.nome,
                            item.valor.toLocaleString("pt-BR", {
                                style: "currency",
                                currency: "BRL"
                            })
                        ];}}}]},
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: {
                    display: false
                },tooltip: {
                    callbacks: {
                        title: function() {
                            return "";
                        },label: function(contexto) {let item = contexto.raw._data;
                            return item.nome + ": " +
                                item.valor.toLocaleString("pt-BR", {
                                    style: "currency",
                                    currency: "BRL"
                                });
                        }}
                }}
        }});}


const abas = document.querySelectorAll(".abas button");
const acoes = document.querySelector(".acoes");

const conteudos = {
    "Plano de ação": [],

    "Divisão de SLAs": [
        {
            prioridade: "Alta prioridade",
            classe: "alta",
            titulo: "Diminuir o tempo de resolução",
            descricao: "Identificar os chamados com maior tempo de atendimento.",
            acao: "Analisar SLA de resolução"
        },
        {
            prioridade: "Média prioridade",
            classe: "media",
            titulo: "Monitorar terminais críticos",
            descricao: "Acompanhar equipamentos com alertas recorrentes.",
            acao: "Revisar terminais afetados"
        },
        {
            prioridade: "Baixa prioridade",
            classe: "baixa",
            titulo: "Revisar alertas frequentes",
            descricao: "Investigar padrões de falhas e ajustar limites.",
            acao: "Analisar histórico"
        }
    ],

    
"Divisão de SLAs": [
    {
        prioridade: "SLA 1",
        classe: "media",
        titulo: "Alocação do técnico",
        descricao: "Tempo entre a abertura do chamado e a alocação do técnico.",
        acao: "Analisar tempo de alocação",
        prejuizo: 4800
    },
    {
        prioridade: "SLA 2",
        classe: "media",
        titulo: "Início do atendimento",
        descricao: "Tempo entre a alocação e o início do atendimento.",
        acao: "Analisar tempo de atendimento",
        prejuizo: 3600
    },
    {
        prioridade: "SLA 3",
        classe: "media",
        titulo: "Finalização da manutenção",
        descricao: "Tempo entre o início e a conclusão da manutenção.",
        acao: "Analisar tempo de resolução",
        prejuizo: 2400
    },
    {
        prioridade: "SLA 4",
        classe: "media",
        titulo: "Tempo total",
        descricao: "Tempo entre a abertura e a conclusão do chamado.",
        acao: "Analisar duração total",
        prejuizo: 1200
    }
],

};


function mostrarAba(nome) {
    acoes.innerHTML = "";

    const itens = conteudos[nome];

    const prejuizoTotal = itens.reduce((total, item) => {
        return total + (item.prejuizo || 0);
    }, 0);

    itens.forEach(item => {
        const card = document.createElement("article");
        card.classList.add("acao");

        let progresso = "";

        if (nome === "Divisão de SLAs") {
            const percentual = prejuizoTotal > 0
                ? (item.prejuizo / prejuizoTotal) * 100
                : 0;

            progresso = `
                <div class="progresso-sla">
                    <div class="progresso-info">
                        <span>R$ ${item.prejuizo.toLocaleString("pt-BR")}</span>
                        <span>${percentual.toFixed(1)}%</span>
                    </div>

                    <div class="barra-sla">
                        <div class="barra-preenchida"
                             style="width: ${percentual}%">
                        </div>
                    </div>
                </div>
            `;
        }

        card.innerHTML = `
            <span class="prioridade ${item.classe}">
                ${item.prioridade}
            </span>

            <h3>${item.titulo}</h3>
            <p>${item.descricao}</p>
            <strong>${item.acao}</strong>

            ${progresso}
        `;

        acoes.appendChild(card);
    });
}


abas.forEach(aba => {
    aba.addEventListener("click", () => {

        abas.forEach(botao => {
            botao.classList.remove("aba-ativa");
        });

        aba.classList.add("aba-ativa");

        mostrarAba(aba.textContent.trim());
    });
});


