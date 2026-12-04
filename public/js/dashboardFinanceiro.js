/* =====================================================================
   DASHBOARD FINANCEIRO (COMPONENTES) — Persona: Ricardo Fontes

   Todos os números vêm prontos do JSON gerado pelo silver_to_gold_finan.py
   (rota /financeiro/dados/:idEmpresa). Aqui a tela só desenha os números e
   escreve os textos (insights), igual às telas da Helena e da Rafaela.

   Ordem do arquivo:
     1. formatação      4. KPIs            7. configuração ideal
     2. sessão          5. tabela da frota 8. insights
     3. carregamento    6. gráfico de gasto 9. exportar PDF
   ===================================================================== */

Chart.defaults.color = '#7C7C8A';
Chart.defaults.font.size = 11;

const MESES = ['jan', 'fev', 'mar', 'abr', 'mai', 'jun', 'jul', 'ago', 'set', 'out', 'nov', 'dez'];

// especificação da documentação do Apolo D (não vem do ETL)
const DOCUMENTACAO = {
    CPU: ['i5 9ª geração', 'i7 12ª/13ª geração'],
    RAM: ['8 GB', '16 a 32 GB'],
    Armazenamento: ['1 TB', 'SSD 512 GB + 2 TB'],
    GPU: ['GTX 1050 Ti', 'RTX 3060']
};

let dadosDashboard = null; // JSON recebido da rota, guardado para os filtros e o PDF
let graficoGasto = null;


/* --------------------------- 1. FORMATAÇÃO --------------------------- */

function brl(valor) { // 918 -> "R$ 918"
    if (valor == null) {
        return "sem dados";
    }
    return valor.toLocaleString("pt-BR", { style: "currency", currency: "BRL", maximumFractionDigits: 0 });
}

function rotuloMes(mes) { // "2026-12" -> "dez/26"
    let partes = mes.split("-");
    return MESES[Number(partes[1]) - 1] + "/" + partes[0].slice(2);
}

function dataCurta(texto) { // "2026-12-01" -> "01/12"
    let partes = texto.split("-");
    return partes[2] + "/" + partes[1];
}

function escapar(texto) {
    // nomes de hospital vêm do cadastro: se alguém cadastrar um nome com HTML,
    // ele aparece como texto e não vira código na tela (proteção contra XSS)
    return String(texto)
        .replaceAll("&", "&amp;")
        .replaceAll("<", "&lt;")
        .replaceAll(">", "&gt;")
        .replaceAll('"', "&quot;")
        .replaceAll("'", "&#39;");
}

function nomeCurto(nome) { // "Hospital São Donato" -> "São Donato"
    if (nome == null) {
        return "—";
    }
    return escapar(nome.replace("Hospital ", ""));
}

function capacidade(valor, unidade) { // 32 -> "32 GB"
    if (valor == null) {
        return "sem dados";
    }
    return valor.toLocaleString("pt-BR") + " " + unidade;
}


/* ----------------------------- 2. SESSÃO ----------------------------- */

function gerarFotoPerfil(nome) { // igual à tela da Rafaela
    let partes = nome.trim().split(" ");
    let iniciais = partes[0][0];
    if (partes.length > 1) {
        iniciais += partes[partes.length - 1][0];
    }

    let cores = ["#2563eb", "#7c3aed", "#15803d", "#b45309", "#be185d", "#0e7490"];
    document.getElementById("fotoPerfil").innerText = iniciais.toUpperCase();
    document.getElementById("fotoPerfil").style.backgroundColor = cores[Math.floor(Math.random() * cores.length)];
}

function sair() {
    sessionStorage.clear();
    window.location = "../login.html";
}


/* -------------------------- 3. CARREGAMENTO -------------------------- */

function carregarDashboard() {
    let nomeUsuario = sessionStorage.NOME_USUARIO;

    if (nomeUsuario) {
        gerarFotoPerfil(nomeUsuario);
        document.getElementById("nome").innerText = nomeUsuario;
        document.getElementById("cargo").innerText = sessionStorage.CARGO || "";
        document.getElementById("saudacao").innerText = "Olá, " + nomeUsuario + "!";
    }

    fetch("/financeiro/dados/" + sessionStorage.ID_EMPRESA)
        .then(function (resposta) {
            if (resposta.status == 404) {
                throw new Error("Os dados financeiros desta empresa ainda não foram gerados pelo ETL.");
            }
            if (!resposta.ok) {
                throw new Error("Erro ao buscar os dados financeiros.");
            }
            return resposta.json();
        })
        .then(function (dados) {
            dadosDashboard = dados;

            mostrarBaseDeDados(dados);
            criarFiltros(dados);
            renderizarKpis(dados);
            renderizarFrota(dados, null);
            renderizarGasto(dados, null);
            renderizarConfiguracoes(dados);
            montarInsights(dados);
        })
        .catch(function (erro) {
            console.log(erro);
            document.getElementById("baseDados").innerText = "Sem dados";
            document.getElementById("avisos").innerText = erro.message;
        });
}

function mostrarBaseDeDados(dados) {
    let texto = "Base: últimos " + dados.dias_base + " dias";

    if (dados.precos_consultados_em) {
        texto += " · Preços de " + dataCurta(dados.precos_consultados_em);
    } else {
        texto += " · Preços: sem dados";
    }
    document.getElementById("baseDados").innerText = texto;

    if (dados.avisos.length > 0) {
        document.getElementById("avisos").innerText = "⚠ " + dados.avisos.join(" · ");
    }
}

function criarFiltros(dados) {
    // um botão "Todos" + um botão por hospital; o id do hospital fica no data-id
    let html = `<button data-id="" class="aba-ativa" onclick="filtrarHospital(null)">Todos</button>`;
    for (let hospital of dados.hospitais) {
        html += `<button data-id="${hospital.id}" onclick="filtrarHospital(${hospital.id})">${nomeCurto(hospital.nome)}</button>`;
    }

    // os dois filtros (tabela e gráfico) são iguais e andam juntos
    document.getElementById("filtroFrota").innerHTML = html;
    document.getElementById("filtroGasto").innerHTML = html;
}

function filtrarHospital(idHospital) { // filtra no front, sem nova requisição
    let idTexto = "";
    if (idHospital != null) {
        idTexto = String(idHospital);
    }

    // pinta de vermelho só o botão do hospital escolhido
    let botoes = document.querySelectorAll("#filtroFrota button, #filtroGasto button");
    for (let botao of botoes) {
        if (botao.dataset.id == idTexto) {
            botao.className = "aba-ativa";
        } else {
            botao.className = "";
        }
    }

    renderizarFrota(dadosDashboard, idHospital);
    renderizarGasto(dadosDashboard, idHospital);
}


/* ------------------------------ 4. KPIs ------------------------------ */

function renderizarKpis(dados) {
    let kpis = dados.kpis;

    document.getElementById("tituloFrota").innerText = "Situação da frota · " + kpis.terminais + " terminais";
    document.getElementById("kpiFrota").innerHTML =
        `<b class="texto-azul">${kpis.superdimensionados}</b><small class="texto-azul">superdimensionados</small>` +
        `<b class="texto-verde">${kpis.adequados}</b><small class="texto-verde">adequados</small>` +
        `<b class="texto-vermelho">${kpis.no_limite}</b><small class="texto-vermelho">no limite</small>`;

    // barra colorida: cada cor ocupa a porcentagem de terminais naquela situação
    let total = kpis.terminais;
    if (total == 0) {
        total = 1; // evita divisão por zero
    }
    document.getElementById("barraFrota").innerHTML =
        `<div class="cor-azul" style="width:${kpis.superdimensionados / total * 100}%"></div>` +
        `<div class="cor-verde" style="width:${kpis.adequados / total * 100}%"></div>` +
        `<div class="cor-vermelho" style="width:${kpis.no_limite / total * 100}%"></div>`;

    document.getElementById("kpiOciosa").innerText = brl(kpis.ociosa_total);

    let superdimensionados = [];
    for (let terminal of dados.terminais) {
        if (terminal.situacao == "Superdimensionado") {
            superdimensionados.push(terminal.nome.replace("Terminal ", ""));
        }
    }
    if (superdimensionados.length > 0) {
        document.getElementById("metaOciosa").innerText = "RAM acima do necessário nos terminais " + superdimensionados.join(", ");
    } else {
        document.getElementById("metaOciosa").innerText = "Nenhum terminal superdimensionado";
    }

    document.getElementById("kpiGasto").innerText = brl(kpis.gasto_6_meses);
}


/* ------------------------- 5. TABELA DA FROTA ------------------------- */

function celulaUso(valor) { // barrinha + porcentagem; laranja a partir de 70%, vermelho a partir de 85%
    if (valor == null) {
        return "sem dados";
    }

    let classe = "";
    if (valor >= 85) {
        classe = "limite";
    } else if (valor >= 70) {
        classe = "atencao";
    }

    return `<div class="uso ${classe}"><div class="trilho"><div style="width:${Math.min(valor, 100)}%"></div></div><b>${Math.round(valor)}%</b></div>`;
}

function celulaSituacao(situacao) {
    if (situacao == "Superdimensionado") {
        return `<span class="situacao super">Superdimensionado</span>`;
    } else if (situacao == "Adequado") {
        return `<span class="situacao adequado">Adequado</span>`;
    } else if (situacao == "No limite") {
        return `<span class="situacao limite">No limite</span>`;
    }
    return "sem dados";
}

function celulaOciosa(ociosa) {
    if (ociosa == null) {
        return "sem dados";
    }
    if (ociosa == 0) {
        return "—";
    }
    return brl(ociosa);
}

function celulaDisco(discoGb) { // 2560 GB -> "2,5 TB"
    if (discoGb == null) {
        return "sem dados";
    }
    return (discoGb / 1024).toLocaleString("pt-BR", { maximumFractionDigits: 1 }) + " TB";
}

function celulaCompra(acao) { // próxima compra prevista pela regressão
    if (acao == null) {
        return `<span class="texto-cinza">Nenhuma prevista</span>`;
    }

    let texto = escapar(acao.item || acao.categoria);

    let quando = rotuloMes(acao.mes);
    if (acao.agora) {
        quando = "agora";
    }

    let valor = "";
    if (acao.categoria != "CPU") { // CPU não tem preço: é aviso para avaliar o Plus
        valor = `<small>${brl(acao.valor)}</small>`;
    }

    if (acao.agora) {
        return `<span class="compra-agora">${texto} · ${quando}</span>${valor}`;
    }
    if (!acao.no_horizonte) { // depois dos 6 meses: aparece em cinza e não entra no gasto
        return `<span class="texto-cinza">${texto} · ${quando}</span>`;
    }
    return `${texto} · ${quando}${valor}`;
}

function renderizarFrota(dados, idHospital) {
    let html = "";

    for (let t of dados.terminais) {
        if (idHospital != null && t.id_hospital != idHospital) {
            continue; // terminal de outro hospital
        }

        html += `<tr>
            <td>${escapar(t.nome)}<small>${nomeCurto(t.hospital)}</small></td>
            <td>${capacidade(t.cpu_threads, "threads")}</td>
            <td>${capacidade(t.ram_total_gb, "GB")}</td>
            <td>${celulaDisco(t.disco_total_gb)}</td>
            <td>${celulaUso(t.pico.cpu)}</td>
            <td>${celulaUso(t.pico.ram)}</td>
            <td>${celulaUso(t.pico.disco)}</td>
            <td>${celulaSituacao(t.situacao)}</td>
            <td>${celulaOciosa(t.ociosa)}</td>
            <td>${celulaCompra(t.proxima_acao)}</td>
        </tr>`;
    }

    if (html == "") {
        html = `<tr><td colspan="10">Nenhum terminal com dados nos últimos ${dados.dias_base} dias.</td></tr>`;
    }

    document.querySelector("#tabelaFrota tbody").innerHTML = html;
}


/* ------------------------ 6. GRÁFICO DE GASTO ------------------------ */

function gastoMensal(dados, idHospital) {
    // "Todos" usa o gasto geral; um hospital usa o gasto dele. Os dois vêm prontos do ETL.
    if (idHospital == null) {
        return dados.gasto_mensal;
    }

    for (let hospital of dados.gasto_por_hospital) {
        if (hospital.id_hospital == idHospital) {
            return hospital.mensal;
        }
    }

    // hospital sem nenhuma compra prevista: 6 meses zerados
    let zerado = [];
    for (let mes of dados.gasto_mensal) {
        zerado.push({ mes: mes.mes, valor: 0, acumulado: 0 });
    }
    return zerado;
}

function renderizarGasto(dados, idHospital) {
    let meses = gastoMensal(dados, idHospital);

    let total = null;
    if (meses.length > 0) {
        total = meses[meses.length - 1].acumulado;
    }
    document.getElementById("totalGasto").innerText = "Pela tendência de uso de cada terminal · total " + brl(total);

    let rotulos = [];
    let valores = [];
    let acumulados = [];
    for (let mes of meses) {
        rotulos.push(rotuloMes(mes.mes));
        valores.push(mes.valor);
        acumulados.push(mes.acumulado);
    }

    if (graficoGasto != null) {
        graficoGasto.destroy(); // apaga o gráfico anterior antes de desenhar de novo
    }

    graficoGasto = new Chart(document.getElementById("graficoGasto"), {
        data: {
            labels: rotulos,
            datasets: [
                {
                    type: "bar",
                    label: "Peças",
                    data: valores,
                    backgroundColor: "#ff1a1a",
                    borderRadius: 4,
                    yAxisID: "y"
                },
                {
                    type: "line",
                    label: "Acumulado",
                    data: acumulados,
                    borderColor: "#ffffff",
                    borderDash: [5, 5],
                    pointBackgroundColor: "#ffffff",
                    yAxisID: "y1" // eixo da direita
                }
            ]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                tooltip: {
                    callbacks: {
                        label: function (contexto) {
                            return contexto.dataset.label + ": " + brl(contexto.raw);
                        }
                    }
                }
            },
            scales: {
                y: { beginAtZero: true, grid: { color: "rgba(255,255,255,0.06)" }, ticks: { callback: brl } },
                y1: { beginAtZero: true, position: "right", grid: { display: false }, ticks: { callback: brl } }
            }
        }
    });
}


/* ----------------------- 7. CONFIGURAÇÃO IDEAL ----------------------- */

function itensDaCategoria(configuracao, categoria) { // ex.: "SSD 512 GB NVMe + HDD 2 TB"
    let nomes = [];
    for (let item of configuracao.itens) {
        if (item.categoria == categoria) {
            nomes.push(escapar(item.nome));
        }
    }

    if (nomes.length == 0) {
        return "sem dados";
    }
    return nomes.join(" + ");
}

function renderizarConfiguracoes(dados) {
    let essencial = dados.configuracoes.essencial;
    let plus = dados.configuracoes.plus;
    let html = "";

    for (let categoria of ["CPU", "RAM", "Armazenamento", "GPU"]) {
        let rotulo = categoria;
        if (categoria == "Armazenamento") {
            rotulo = "ARMAZEN.";
        }

        html += `<tr>
            <td class="texto-cinza">${rotulo}</td>
            <td>${DOCUMENTACAO[categoria][0]}</td>
            <td>${DOCUMENTACAO[categoria][1]}</td>
            <td class="destaque"><b>${itensDaCategoria(essencial, categoria)}</b></td>
            <td class="destaque"><b>${itensDaCategoria(plus, categoria)}</b></td>
        </tr>`;
    }

    html += `<tr>
        <td class="texto-cinza">CUSTO</td>
        <td>—</td>
        <td>—</td>
        <td class="destaque texto-verde"><b>${brl(essencial.total)}</b></td>
        <td class="destaque"><b>${brl(plus.total)}</b></td>
    </tr>`;

    document.querySelector("#tabelaConfiguracao tbody").innerHTML = html;
}


/* ---------------------------- 8. INSIGHTS ---------------------------- */

function hospitalComMaisTerminais(dados, situacao) {
    // conta, por hospital, quantos terminais estão na situação pedida e devolve o maior
    let maior = null;

    for (let hospital of dados.hospitais) {
        let quantidade = 0;
        for (let terminal of dados.terminais) {
            if (terminal.id_hospital == hospital.id && terminal.situacao == situacao) {
                quantidade++;
            }
        }

        if (quantidade > 0 && (maior == null || quantidade > maior.quantidade)) {
            maior = { hospital: hospital, quantidade: quantidade };
        }
    }

    return maior;
}

function insightFrota(dados) { // onde sobra hardware e onde falta
    let sobra = hospitalComMaisTerminais(dados, "Superdimensionado");
    let falta = hospitalComMaisTerminais(dados, "No limite");
    let texto = "";

    if (sobra != null) {
        texto += `O ${nomeCurto(sobra.hospital.nome)} tem <b>${sobra.quantidade} terminais superdimensionados</b>`;
        if (sobra.hospital.uso_ram_medio != null) {
            texto += ` e usa em média ${Math.round(sobra.hospital.uso_ram_medio)}% da RAM`;
        }
        texto += ". ";
    }
    if (falta != null) {
        texto += `No ${nomeCurto(falta.hospital.nome)}, <b>${falta.quantidade} terminais</b> já estão no limite.`;
    }
    if (sobra != null && falta != null && sobra.hospital.id != falta.hospital.id) {
        texto += " O hardware que sobra num hospital é o que falta no outro.";
    }

    return texto;
}

function insightGasto(dados) { // onde o gasto se concentra
    let total = dados.kpis.gasto_6_meses;

    if (total == 0) {
        return "Nenhuma compra de componente prevista para os próximos 6 meses.";
    }
    if (total == null || dados.gasto_por_hospital.length == 0) {
        return "";
    }

    // hospital com o maior gasto
    let maior = dados.gasto_por_hospital[0];
    for (let hospital of dados.gasto_por_hospital) {
        if (hospital.valor > maior.valor) {
            maior = hospital;
        }
    }

    // categoria (RAM, Armazenamento...) com o maior gasto nesse hospital
    let categoria = "";
    let valorCategoria = 0;
    for (let nome in maior.por_categoria) {
        if (maior.por_categoria[nome] > valorCategoria) {
            categoria = nome;
            valorCategoria = maior.por_categoria[nome];
        }
    }

    let porcentagem = Math.round(maior.valor / total * 100);
    return `<b>${porcentagem}% do gasto previsto</b> é no ${nomeCurto(maior.hospital)}, principalmente em ${categoria}: ${brl(maior.valor)} nos próximos 6 meses.`;
}

function insightConfiguracao(dados) { // qual configuração vender para cada perfil de hospital
    let economia = dados.configuracoes.economia_por_terminal;
    if (economia == null) {
        return "";
    }

    let leves = [];
    let altos = [];
    for (let hospital of dados.hospitais) {
        if (hospital.demanda == "leve") {
            leves.push(nomeCurto(hospital.nome));
        } else if (hospital.demanda == "alta") {
            altos.push(nomeCurto(hospital.nome));
        }
    }

    if (leves.length > 0) {
        let texto = `Vender o <b>Apolo D Essencial</b> para hospitais de demanda leve (${leves.join(", ")}) economiza <b>${brl(economia)} por terminal</b>.`;
        if (altos.length > 0) {
            texto += ` ${altos.join(", ")} fica com o Plus.`;
        }
        return texto;
    }

    if (altos.length > 0) {
        return `Nenhum hospital tem demanda leve hoje: o <b>Apolo D Plus</b> é o indicado para ${altos.join(", ")}. O Essencial custaria ${brl(economia)} a menos por terminal, mas não daria conta do pico.`;
    }

    return "";
}

function mostrarInsight(id, rotulo, texto) {
    if (texto == "") {
        document.getElementById(id).innerHTML = ""; // caixa vazia fica escondida pelo CSS
    } else {
        document.getElementById(id).innerHTML = `<span>${rotulo}</span>` + texto;
    }
}

function montarInsights(dados) {
    mostrarInsight("insightFrota", "INSIGHT", insightFrota(dados));
    mostrarInsight("insightGasto", "INSIGHT", insightGasto(dados));
    mostrarInsight("insightConfiguracao", "DECISÃO", insightConfiguracao(dados));
}


/* -------------------------- 9. EXPORTAR PDF -------------------------- */

function pegar(id) { // texto que está na tela, escapado porque vai para document.write
    return escapar(document.getElementById(id).textContent.trim().replaceAll("\n", " "));
}

function exportarPDF() { // mesmo jeito da tela da Helena: janela limpa + imprimir
    if (dadosDashboard == null) {
        return;
    }

    let terminais = "";
    for (let t of dadosDashboard.terminais) {
        let acao = "Nenhuma prevista";
        if (t.proxima_acao != null) {
            let quando = rotuloMes(t.proxima_acao.mes);
            if (t.proxima_acao.agora) {
                quando = "agora";
            }
            acao = escapar(t.proxima_acao.item || t.proxima_acao.categoria) + " · " + quando;
        }
        terminais += `<li><b>${escapar(t.nome)}</b> (${nomeCurto(t.hospital)}) — ${t.situacao || "sem dados"} — próxima compra: ${acao}</li>`;
    }

    let meses = "";
    for (let m of dadosDashboard.gasto_mensal) {
        meses += `<li>${rotuloMes(m.mes)}: ${brl(m.valor)} (acumulado ${brl(m.acumulado)})</li>`;
    }

    let pagina_relatorio = window.open("", "_blank");

    pagina_relatorio.document.write(`
        <html>
        <head>
          <title>relatorio-visao-financeira</title>
          <style>
            body { font-family: Arial, sans-serif; color: #222; padding: 30px; }
            h1 { font-size: 24px; color: #d10404; margin-bottom: 5px; }
            h2 { font-size: 16px; color: #d10404; margin: 25px 0 10px 0; border-bottom: 2px solid #d10404; padding-bottom: 5px; }
            p, li { font-size: 13px; line-height: 1.5; margin: 5px 0; }
            ul { margin-left: 20px; }
            .bloco { break-inside: avoid; }
            .rodape { margin-top: 30px; font-size: 11px; color: #888; }
          </style>
        </head>
        <body>
          <h1>MINT - Visão Financeira (Componentes)</h1>
          <p><b>${pegar("baseDados")}</b></p>
          <p><b>Gerado em:</b> ${new Date().toLocaleString("pt-BR")}</p>
          <p><b>Responsável:</b> ${escapar(sessionStorage.NOME_USUARIO || "—")}</p>

          <div class="bloco">
            <h2>Indicadores principais</h2>
            <ul>
              <li><b>${pegar("tituloFrota")}:</b> ${pegar("kpiFrota")}</li>
              <li><b>Capacidade ociosa paga:</b> ${pegar("kpiOciosa")} - ${pegar("metaOciosa")}</li>
              <li><b>Gasto previsto com componentes (6 meses):</b> ${pegar("kpiGasto")}</li>
            </ul>
          </div>

          <div class="bloco"><h2>Frota</h2><ul>${terminais}</ul></div>
          <div class="bloco"><h2>Gasto previsto por mês</h2><ul>${meses}</ul></div>

          <div class="bloco">
            <h2>Insights</h2>
            <ul>
              <li>${pegar("insightFrota")}</li>
              <li>${pegar("insightGasto")}</li>
              <li>${pegar("insightConfiguracao")}</li>
            </ul>
          </div>

          <p class="rodape">Relatório gerado automaticamente pelo sistema MINT - Monitoring & Infrastructure Technology.</p>
        </body>
        </html>
    `);

    pagina_relatorio.document.close();

    setTimeout(function () {
        pagina_relatorio.focus();
        pagina_relatorio.print();
    }, 300);
}


carregarDashboard();
