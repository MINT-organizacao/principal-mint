let meses = ['Jun', 'Jul', 'Ago', 'Set', 'Out', 'Nov', 'Dez', 'Jan', 'Fev'];

let historico = [9200, 10800, 9700, 12600, 11800, 14200, null, null, null];

let previsao = [null, null, null, null, null, 14200, 15100, 16200, 17400];

let min = [null, null, null, null, null, 14200, 13100, 13300, 13800];
let max = [null, null, null, null, null, 14200, 17100, 19100, 21000];

new Chart(document.getElementById('graficoPrevisao'), {
  type: 'line',
  data: {
    labels: meses,
    datasets: [
      { label: 'Custo registrado', data: historico, borderColor: '#d10404', backgroundColor: '#d10404', tension: 0.35, borderWidth: 3, pointRadius: 4 },
      { label: 'Custo projetado', data: historico, borderColor: '#f6bd4a', backgroundColor: '#f6bd4a', tension: 0.35, borderWidth: 3, pointRadius: 4 },
      { label: 'prevew', data: previsao, borderColor: '#f6bd4a', backgroundColor: '#f6bd4a', tension: 0.35, borderWidth: 3, borderDash: [7, 5], pointRadius: 4 }
    ]
  },
  options: {
    responsive: true, maintainAspectRatio: false,
    interaction: { mode: 'index', intersect: false },
    plugins: {
      legend: { labels: { filter: item => item.text === 'Custo registrado' || item.text === 'Custo projetado', boxWidth: 12 } },
      tooltip: { filter: item => item.dataset.label === 'Custo registrado' || item.dataset.label === 'Custo projetado', callbacks: { label: item => item.dataset.label + ': R$ ' + item } }
    },
    scales: {
      x: { grid: { display: false } },
      y: { beginAtZero: false, suggestedMin: 5000, ticks: { callback: valor => 'R$ ' + valor }, grid: { color: '#2a2b30' } }
    }
  }
});

let hospitais = [
  { nome: 'Hospital Santa Clara', valor: 84500 },
  { nome: 'Hospital São Lucas', valor: 63200 },
  { nome: 'Hospital Nossa Senhora das Graças', valor: 52800 },
  { nome: 'Hospital Modelo Paulista', valor: 45100 },
  { nome: 'Hospital Santo Antônio', valor: 28400 },
  { nome: 'Hospital Vida & Saúde', valor: 14900 },
  { nome: 'Hospital Central Jardins', valor: 10200 }
];

let cores = [
'#d10404', 
  '#e23321', 
  '#f3623e', 
  '#ed873c', 
  '#e7ab3a', 
  '#7fa12c', 
  '#16961d' 
];

if (Chart.registry.controllers.items.treemap) {
  new Chart(document.getElementById('graficoHospitais'), {
    type: 'treemap',
    data: {
      datasets: [{
        label: 'prej por hospital', tree: hospitais, key: 'valor', groups: ['nome'],
        backgroundColor: contexto => cores[contexto.dataIndex % cores.length],
        borderColor: '#151619', borderWidth: 4,
        labels: {
          display: true, color: '#ffffff', font: { size: 13, weight: 'bold' },
          formatter: contexto => {
            let item = contexto.raw && contexto.raw._data;
            return item ? [item.nome, 'R$ ' + item.valor] : '';
          }
        }
      }]
    },
    
    options: {
    responsive: true,
    maintainAspectRatio: false,

    onHover: (evento, elementos, grafico) => {
        grafico.canvas.style.cursor =
            elementos.length ? "pointer" : "default";
    },

    
        onClick: (evento, elementos, grafico) => {

            if (elementos.length === 0) return;

            const indice = elementos[0].index;
            const item = grafico.data.datasets[0].data[indice];

            let nome = item._data?.nome;

            if (!nome && item.g) {
                nome = item.g;
            }

            if (!dadosHospitais[nome]) {
                console.log("Hospital não encontrado:", nome, item);
                return;
            }

            selecionarHospital(nome);
        },


    plugins: {
        legend: { display: false },
        tooltip: {
            callbacks: {
                title: () => ""
            }
        }
    }
}

  });
}


const abas = document.querySelectorAll(".abas button");
const acoes = document.querySelector(".acoes");

const conteudos = {
    "Plano de ação": [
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


/* ==========================================
   DADOS MOCADOS DOS HOSPITAIS
========================================== */

const dadosHospitais = {
    "Hospital Santa Clara": {
        cumprimento: [90, 89, 91, 87, 92, 88, 89, 86, 90, 85, 88, 89],
        prejuizos: [6200, 7100, 6800, 7500, 8100, 6400, 7200, 6900, 7800, 6700, 7500, 5200],
        quebradas: 42,
        slaAfetado: "SLA 3"
    },
    "Hospital São Lucas": {
        cumprimento: [94, 92, 93, 90, 91, 89, 92, 94, 91, 90, 93, 92],
        prejuizos: [4200, 5100, 4800, 5600, 5900, 5200, 4800, 5500, 6100, 5300, 4900, 6100],
        quebradas: 28,
        slaAfetado: "SLA 2"
    },
    "Hospital Nossa Senhora das Graças": {
        cumprimento: [91, 93, 90, 92, 89, 91, 90, 88, 92, 91, 90, 93],
        prejuizos: [3500, 4200, 3900, 4600, 4800, 4300, 4100, 4900, 5200, 4400, 4700, 4200],
        quebradas: 24,
        slaAfetado: "SLA 1"
    },
    "Hospital Modelo Paulista": {
        cumprimento: [93, 94, 92, 91, 95, 93, 92, 94, 91, 93, 95, 94],
        prejuizos: [3100, 3400, 3700, 3900, 4200, 3500, 3800, 4100, 4300, 3900, 3700, 3500],
        quebradas: 19,
        slaAfetado: "SLA 4"
    },
    "Hospital Santo Antônio": {
        cumprimento: [95, 94, 96, 93, 94, 95, 92, 94, 96, 95, 94, 95],
        prejuizos: [2100, 2400, 2200, 2500, 2600, 2300, 2400, 2700, 2800, 2500, 2300, 2400],
        quebradas: 13,
        slaAfetado: "SLA 3"
    },
    "Hospital Vida & Saúde": {
        cumprimento: [96, 97, 95, 96, 98, 97, 96, 95, 97, 98, 96, 97],
        prejuizos: [1100, 1200, 1300, 1000, 1400, 1200, 1100, 1300, 1500, 1200, 1300, 1300],
        quebradas: 7,
        slaAfetado: "SLA 2"
    },
    "Hospital Central Jardins": {
        cumprimento: [90, 89.8, 90.2, 86.7, 90.4, 86.8, 87.5, 85.5, 89.1, 84.3, 87.5, 88.3],
        prejuizos: [11760, 17010, 15960, 15330, 14070, 13440, 18480, 13020, 15960, 17430, 21000, 12390],
        quebradas: 35,
        slaAfetado: "SLA 3"
    }
};

const mesesHospital = [
    "Jan", "Fev", "Mar", "Abr", "Mai", "Jun",
    "Jul", "Ago", "Set", "Out", "Nov", "Dez"
];

let graficoCumprimento = null;
let graficoMensalHospital = null;


// Guardar os valores originais das KPIs
const idsKpis = [
    "kpiPrejuizo",
    "kpiCumprimento",
    "kpiQuebradas",
    "kpiSlaAfetado"
];

const kpisGerais = {};

idsKpis.forEach(id => {
    const elemento = document.getElementById(id);
    if (elemento) {
        kpisGerais[id] = elemento.textContent;
    }
});


/* ==========================================
   SELECIONAR HOSPITAL
========================================== */

function selecionarHospital(nome) {

    const hospital = dadosHospitais[nome];
    if (!hospital) return;

    const info = hospitais.find(item => item.nome === nome);

    // Esconder gráficos gerais
    document.getElementById("cardPrevisao").style.display = "none";
    document.getElementById("cardHospitais").style.display = "none";

    // Mostrar gráficos individuais
    document.getElementById("graficosIndividuais").style.display = "block";

    document.getElementById("nomeHospital").textContent = nome;
    document.getElementById("tituloHospital").textContent = nome;

    // Média de cumprimento de SLA
    const media = hospital.cumprimento.reduce(
        (total, valor) => total + valor, 0
    ) / hospital.cumprimento.length;

    // Atualizar KPIs
    document.getElementById("kpiPrejuizo").textContent =
        "R$ " + info.valor.toLocaleString("pt-BR");

    document.getElementById("kpiCumprimento").textContent =
        media.toFixed(1).replace(".", ",") + "%";

    document.getElementById("kpiQuebradas").textContent =
        hospital.quebradas;

    document.getElementById("kpiSlaAfetado").textContent =
        hospital.slaAfetado;

    criarGraficoCumprimento(hospital);
    criarGraficoMensal(hospital);
}


/* ==========================================
   GRÁFICO DE CUMPRIMENTO DE SLA
========================================== */

function criarGraficoCumprimento(hospital) {

    if (graficoCumprimento) {
        graficoCumprimento.destroy();
    }

    graficoCumprimento = new Chart(
        document.getElementById("graficoCumprimento"),
        {
            type: "line",

            data: {
                labels: mesesHospital,
                datasets: [
                    {
                        label: "Cumprimento de SLA",
                        data: hospital.cumprimento,
                        borderColor: "#f04455",
                        backgroundColor: "rgba(240,68,85,0.12)",
                        fill: true,
                        tension: 0.35,
                        borderWidth: 3,
                        pointRadius: 4
                    },
                    {
                        label: "Meta de 95%",
                        data: Array(12).fill(95),
                        borderColor: "#34a88b",
                        borderDash: [6, 5],
                        borderWidth: 2,
                        pointRadius: 0
                    }
                ]
            },

            options: {
                responsive: true,
                maintainAspectRatio: false,

                plugins: {
                    legend: { display: false },

                    tooltip: {
                        callbacks: {
                            label: item =>
                                item.dataset.label + ": " +
                                item.parsed.y.toFixed(1) + "%"
                        }
                    }
                },

                scales: {
                    x: {
                        grid: { display: false }
                    },

                    y: {
                        min: 78,
                        max: 100,
                        ticks: {
                            callback: valor => valor + "%"
                        },
                        grid: {
                            color: "#2a2b30"
                        }
                    }
                }
            }
        }
    );
}


/* ==========================================
   GRÁFICO DE PREJUÍZO MENSAL
========================================== */


function criarGraficoMensal(hospital) {

    if (graficoMensalHospital) {
        graficoMensalHospital.destroy();
    }

    const valores = hospital.prejuizos;

    const menor = Math.min(...valores);
    const maior = Math.max(...valores);

    const dadosMensais = mesesHospital.map((mes, indice) => {

        const valor = valores[indice];

        // Calcula a posição do valor entre o menor e o maior
        const percentual = maior === menor
            ? 0.5
            : (valor - menor) / (maior - menor);

        // Verde = menor prejuízo
        // Amarelo = prejuízo intermediário
        // Vermelho = maior prejuízo
        const tonalidade = 120 * (1 - percentual);

        const cor = `hsl(${tonalidade}, 75%, 38%)`;

        return {
            mes: mes,
            valor: valor,
            cor: cor
        };
    });

    graficoMensalHospital = new Chart(
        document.getElementById("graficoMensalHospital"),
        {
            type: "treemap",

            data: {
                datasets: [{
                    label: "Prejuízo mensal",
                    tree: dadosMensais,
                    key: "valor",

                    
                    backgroundColor: contexto => {
                        const item = contexto.raw?._data;

                        if (!item) return "#52826f";

                        return item.cor;
                    },

                    borderColor: "#151619",
                    borderWidth: 4,

                    labels: {
                        display: true,
                        color: "#ffffff",

                        font: {
                            size: 12,
                            weight: "bold"
                        },

                        formatter: contexto => {
                            const item = contexto.raw?._data;

                            if (!item) return "";

                            return [
                                item.mes,
                                "R$ " + item.valor.toLocaleString("pt-BR")
                            ];
                        }
                    }
                }]
            },

            options: {
                responsive: true,
                maintainAspectRatio: false,

                plugins: {
                    legend: { display: false },

                    tooltip: {
                        callbacks: {
                            title: () => "",

                            label: contexto => {
                                const item = contexto.raw?._data;

                                return item
                                    ? item.mes + ": R$ " +
                                      item.valor.toLocaleString("pt-BR")
                                    : "";
                            }
                        }
                    }
                }
            }
        }
    );
}



/* ==========================================
   VOLTAR PARA VISÃO GERAL
========================================== */

function voltarVisaoGeral() {

    document.getElementById("cardPrevisao").style.display = "";
    document.getElementById("cardHospitais").style.display = "";

    document.getElementById("graficosIndividuais").style.display = "none";

    // Restaurar KPIs originais
    idsKpis.forEach(id => {
        const elemento = document.getElementById(id);

        if (elemento && kpisGerais[id] !== undefined) {
            elemento.textContent = kpisGerais[id];
        }
    });
}
