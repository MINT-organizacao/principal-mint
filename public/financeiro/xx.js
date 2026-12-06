let graficoPrevisao = null;
let hospitalSelecionado = null;

function criarGraficoPrevisao(dados) {

    let meses = [];
    let historico = [];
    let previsao = [];
    
    


    // add os dados dos ultimos 6 meses
for (let item of dados.historico_prejuizos.slice(-6)) { //pega os ultimos 6 da lista
    meses.push(item.mes);
    historico.push(item.prejuizo);
    previsao.push(null);
}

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
    // visao geral
    if (hospitalSelecionado == null) {
        for (let item of dados.prejuizo_por_hospital.slice(0, 6)) { 
            hospitais.push({
                id: item.id_hospital,
                nome: item.hospital,
                valor: item.prejuizo
            });
        }
    } else {
        // visao individual
        for (let item of dados.ultimos_12_meses) {
            hospitais.push({
                nome: item.mes,
                valor: item.prejuizo
            });
        }
    }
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

    let indice = contexto.dataIndex;

    let percentual = indice / Math.max(hospitais.length - 1, 1);

    let indiceCor = Math.round(percentual * (cores.length - 1));

    return cores[indiceCor];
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
            onHover: function(evento, elementos) {

    if (elementos.length > 0) {
        evento.native.target.style.cursor = "pointer";
    } else {
        evento.native.target.style.cursor = "default";
    }
},
            onClick: function(evento, elementos) {
        if (hospitalSelecionado != null) {
    return;
}

    if (elementos.length > 0) {

        let indice = elementos[0].index;

        let item = graficoHospitais.data.datasets[0].data[indice]._data;

        for (let hospital of hospitais) {

            if (hospital.nome == item.nome) {

                hospitalSelecionado = hospital.id;

                atualizarVisao();

                return;
            }
        }
    }
},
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
    "Divisão de SLAs": []
};


function mostrarAba(nome) {
    acoes.innerHTML = "";

    const itens = conteudos[nome];

    let prejuizoTotal = 0;

for (let item of itens) {
    if (item.prejuizo) {
        prejuizoTotal += item.prejuizo;
    }
}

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

function atualizarPlanoAcao(dados) {

    conteudos["Plano de ação"] = [];

    for (let recomendacao of dados.plano_acao) {

        conteudos["Plano de ação"].push({
            prioridade: "Recomendação",
            classe: "media",
            titulo: "Ação recomendada",
            descricao: recomendacao,
            acao: ""
        });
    }

    let abaAtiva = document.querySelector(".aba-ativa");

    if (abaAtiva && abaAtiva.textContent.trim() == "Plano de ação") {
        mostrarAba("Plano de ação");
    }
}


function atualizarDivisaoSlas(dados) {
    conteudos["Divisão de SLAs"] = [];
    for (let item of dados.divisao_slas) {
        let titulo = item.sla;
        if (item.sla == "SLA 1") {
            titulo = "Alocação do técnico";
        } else if (item.sla == "SLA 2") {
            titulo = "Início do atendimento";
        } else if (item.sla == "SLA 3") {
            titulo = "Finalização da manutenção";
        } else if (item.sla == "SLA 4") {
            titulo = "Tempo total";
        }
        conteudos["Divisão de SLAs"].push({
            prioridade: item.sla,
            classe: "media",
            titulo: titulo,
            descricao: "Participação nos custos contratuais",
            acao: item.ocorrencias + " descumprimentos registrados",
            prejuizo: item.prejuizo
        });
    }
    let abaAtiva = document.querySelector(".aba-ativa");
    if (abaAtiva && abaAtiva.textContent.trim() == "Divisão de SLAs") {
        mostrarAba("Divisão de SLAs");
    }
}


