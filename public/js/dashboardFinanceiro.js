Chart.defaults.color = '#7C7C8A';
Chart.defaults.font.size = 11;

const MESES = ['jan', 'fev', 'mar', 'abr', 'mai', 'jun', 'jul', 'ago', 'set', 'out', 'nov', 'dez'];

let dadosDashboard = null;
let hospitalEscolhido = null;
const LINHAS_TABELA = 7;
let graficoGasto = null;


function brl(valor) {
    if (valor == null) {
        return "sem dados";
    }
    return valor.toLocaleString("pt-BR", { style: "currency", currency: "BRL", maximumFractionDigits: 0 });
}

function rotuloMes(mes) {
    let partes = mes.split("-");
    return MESES[Number(partes[1]) - 1] + "/" + partes[0].slice(2);
}

function dataCurta(texto) {
    let partes = texto.split("-");
    return partes[2] + "/" + partes[1];
}

function escapar(texto) {
    return String(texto)
        .replaceAll("&", "&amp;")
        .replaceAll("<", "&lt;")
        .replaceAll(">", "&gt;")
        .replaceAll('"', "&quot;")
        .replaceAll("'", "&#39;");
}

function nomeCurto(nome) {
    if (nome == null) {
        return "—";
    }
    return escapar(nome.replace("Hospital ", ""));
}

function capacidade(valor, unidade) {
    if (valor == null) {
        return "sem dados";
    }
    return valor.toLocaleString("pt-BR") + " " + unidade;
}


function gerarFotoPerfil(nome) {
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


function carregarDashboard() {
    let nomeUsuario = sessionStorage.NOME_USUARIO;

    if (nomeUsuario) {
        gerarFotoPerfil(nomeUsuario);
        document.getElementById("nome").innerText = nomeUsuario;
        document.getElementById("cargo").innerText = sessionStorage.CARGO || "";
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
            renderizarKpis(dados);
            renderizarFrota(dados, null);
            renderizarGasto(dados, null);
            montarInsights(dados);
        })
        .catch(function (erro) {
            console.log(erro);
            document.getElementById("baseDados").innerText = erro.message;
        });
}

function mostrarBaseDeDados(dados) {
    let texto = "Base: últimos " + dados.dias_base + " dias";

    if (dados.precos_consultados_em) {
        texto += "\nPreços de " + dataCurta(dados.precos_consultados_em);
    } else {
        texto += "\nPreços: sem dados";
    }
    document.getElementById("baseDados").innerText = texto;
}

function filtrarHospital(idHospital) {
    hospitalEscolhido = idHospital;

    let campo = document.getElementById("campoHospital");
    campo.value = "";
    for (let hospital of dadosDashboard.hospitais) {
        if (hospital.id == idHospital) {
            campo.value = hospital.nome.replace("Hospital ", "");
        }
    }

    renderizarFrota(dadosDashboard, idHospital);
    renderizarGasto(dadosDashboard, idHospital);
}


function semAcento(texto) {
    return texto.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
}

function abrirListaHospitais() {
    let busca = semAcento(document.getElementById("campoHospital").value.trim());

    for (let hospital of dadosDashboard.hospitais) {
        if (hospital.id == hospitalEscolhido && busca == semAcento(hospital.nome.replace("Hospital ", ""))) {
            busca = "";
        }
    }

    let html = `<li onmousedown="escolherHospital(null)">Todos os hospitais</li>`;
    let achou = 0;
    for (let hospital of dadosDashboard.hospitais) {
        if (semAcento(hospital.nome).includes(busca)) {
            html += `<li onmousedown="escolherHospital(${hospital.id})">${nomeCurto(hospital.nome)}<small>${hospital.terminais} terminais</small></li>`;
            achou++;
        }
    }
    if (achou == 0) {
        html += `<li class="vazio">Nenhum hospital encontrado</li>`;
    }

    let lista = document.getElementById("listaHospitais");
    lista.innerHTML = html;
    lista.classList.add("aberta");
}

function fecharListaHospitais() {
    document.getElementById("listaHospitais").classList.remove("aberta");
}

function escolherHospital(idHospital) {
    fecharListaHospitais();
    document.getElementById("campoHospital").blur();
    filtrarHospital(idHospital);
}

function teclaBuscaHospital(evento) {
    if (evento.key == "Escape") {
        fecharListaHospitais();
        evento.target.blur();
        filtrarHospital(hospitalEscolhido);
    }
}

document.addEventListener("click", function (evento) {
    let lista = document.getElementById("listaHospitais");
    if (lista.classList.contains("aberta") && !evento.target.closest(".busca-hospital")) {
        fecharListaHospitais();
        filtrarHospital(hospitalEscolhido);
    }
});


function renderizarKpis(dados) {
    let kpis = dados.kpis;

    document.getElementById("tituloFrota").innerText = "Situação da frota · " + kpis.terminais + " terminais";
    document.getElementById("kpiFrota").innerHTML =
        `<div class="situacao-kpi texto-azul"><b>${kpis.superdimensionados}</b><small>super&shy;dimensionados</small></div>` +
        `<div class="situacao-kpi texto-verde"><b>${kpis.adequados}</b><small>adequados</small></div>` +
        `<div class="situacao-kpi texto-vermelho"><b>${kpis.no_limite}</b><small>no limite</small></div>`;

    let total = kpis.terminais;
    if (total == 0) {
        total = 1;
    }
    document.getElementById("barraFrota").innerHTML =
        `<div class="cor-azul" style="width:${kpis.superdimensionados / total * 100}%"></div>` +
        `<div class="cor-verde" style="width:${kpis.adequados / total * 100}%"></div>` +
        `<div class="cor-vermelho" style="width:${kpis.no_limite / total * 100}%"></div>`;

    document.getElementById("kpiOciosa").innerText = brl(kpis.ociosa_total);

    let quantidadeSuper = kpis.superdimensionados;
    if (quantidadeSuper > 0) {
        let porcentagem = Math.round(quantidadeSuper / total * 100);
        let texto = `${quantidadeSuper} de ${kpis.terminais} terminais (${porcentagem}% da frota)`;

        let concentracao = hospitalComMaisTerminais(dados, "Superdimensionado");
        if (concentracao != null && dados.hospitais.length > 1) {
            texto += ` · maior concentração: ${nomeCurto(concentracao.hospital.nome)}`;
        }

        document.getElementById("metaOciosa").innerHTML = texto;
    } else {
        document.getElementById("metaOciosa").innerText = "Nenhum terminal superdimensionado";
    }

    document.getElementById("kpiGasto").innerText = brl(kpis.gasto_6_meses);
}


function celulaUso(valor, limite) {
    if (valor == null) {
        return "sem dados";
    }

    let classe = "";
    if (limite != null && valor >= limite) {
        classe = "limite";
    } else if (valor >= 70) {
        classe = "atencao";
    }

    let dica = "";
    if (limite != null) {
        dica = ` title="Limite cadastrado: ${limite}%"`;
    }

    return `<div class="uso ${classe}"${dica}><div class="trilho"><div style="width:${Math.min(valor, 100)}%"></div></div><b>${Math.round(valor)}%</b></div>`;
}

function limiteDe(terminal, componente) {
    if (terminal.limite == null) {
        return null;
    }
    return terminal.limite[componente];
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

function celulaDisco(discoGb) {
    if (discoGb == null) {
        return "sem dados";
    }
    return (discoGb / 1024).toLocaleString("pt-BR", { maximumFractionDigits: 1 }) + " TB";
}

function celulaCompra(acao) {
    if (acao == null) {
        return `<span class="texto-cinza">Nenhuma prevista</span>`;
    }

    let texto = escapar(acao.item || acao.categoria);

    let quando = rotuloMes(acao.mes);
    if (acao.agora) {
        quando = "agora";
    }

    let valor = "";
    if (acao.categoria != "CPU") {
        valor = `<small>${brl(acao.valor)}</small>`;
    }

    if (acao.agora) {
        return `<span class="compra-agora">${texto} · ${quando}</span>${valor}`;
    }
    if (!acao.no_horizonte) {
        return `<span class="texto-cinza">${texto} · ${quando}</span>`;
    }
    return `${texto} · ${quando}${valor}`;
}

function maiorPico(t) {
    return Math.max(t.pico.cpu || 0, t.pico.ram || 0);
}

function ordenarPorPrioridade(terminais) {
    const ORDEM = { "No limite": 0, "Superdimensionado": 1, "Adequado": 2 };

    return terminais.slice().sort(function (a, b) {
        let grupoA = ORDEM[a.situacao] ?? 3;
        let grupoB = ORDEM[b.situacao] ?? 3;
        if (grupoA != grupoB) {
            return grupoA - grupoB;
        }
        if (a.situacao == "No limite") {
            let agoraA = a.proxima_acao != null && a.proxima_acao.agora ? 0 : 1;
            let agoraB = b.proxima_acao != null && b.proxima_acao.agora ? 0 : 1;
            return agoraA - agoraB || maiorPico(b) - maiorPico(a);
        }
        if (a.situacao == "Superdimensionado") {
            return (b.ociosa || 0) - (a.ociosa || 0) || maiorPico(a) - maiorPico(b);
        }
        return maiorPico(b) - maiorPico(a);
    });
}

function renderizarFrota(dados, idHospital) {
    let html = "";

    let terminais = [];
    for (let t of dados.terminais) {
        if (idHospital == null || t.id_hospital == idHospital) {
            terminais.push(t);
        }
    }
    let visiveis = ordenarPorPrioridade(terminais).slice(0, LINHAS_TABELA);

    for (let t of visiveis) {
        html += `<tr>
            <td>${escapar(t.nome)}<small>${nomeCurto(t.hospital)}</small></td>
            <td>${celulaUso(t.pico.cpu, limiteDe(t, "cpu"))}</td>
            <td>${celulaUso(t.pico.ram, limiteDe(t, "ram"))}</td>
            <td>${celulaUso(t.pico.disco, limiteDe(t, "disco"))}</td>
            <td>${celulaSituacao(t.situacao)}</td>
            <td>${celulaOciosa(t.ociosa)}</td>
            <td>${celulaCompra(t.proxima_acao)}</td>
        </tr>`;
    }

    if (html == "") {
        html = `<tr><td colspan="7">Nenhum terminal com dados nos últimos ${dados.dias_base} dias.</td></tr>`;
    }

    document.querySelector("#tabelaFrota tbody").innerHTML = html;
}


function gastoMensal(dados, idHospital) {
    if (idHospital == null) {
        return dados.gasto_mensal;
    }

    for (let hospital of dados.gasto_por_hospital) {
        if (hospital.id_hospital == idHospital) {
            return hospital.mensal;
        }
    }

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
    let hospital = "Todos os hospitais";
    for (let h of dados.hospitais) {
        if (h.id == idHospital) {
            hospital = h.nome.replace("Hospital ", "");
        }
    }
    document.getElementById("totalGasto").innerText = hospital + " · total " + brl(total);

    let rotulos = [];
    let valores = [];
    let acumulados = [];
    for (let mes of meses) {
        rotulos.push(rotuloMes(mes.mes));
        valores.push(mes.valor);
        acumulados.push(mes.acumulado);
    }

    if (graficoGasto != null) {
        graficoGasto.destroy();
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
                    yAxisID: "y1"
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


function hospitalComMaisTerminais(dados, situacao) {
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

function insightFrota(dados) {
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

function insightGasto(dados) {
    let total = dados.kpis.gasto_6_meses;

    if (total == 0) {
        return "Nenhuma compra de componente prevista para os próximos 6 meses.";
    }
    if (total == null || dados.gasto_por_hospital.length == 0) {
        return "";
    }

    let maior = dados.gasto_por_hospital[0];
    for (let hospital of dados.gasto_por_hospital) {
        if (hospital.valor > maior.valor) {
            maior = hospital;
        }
    }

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

function mostrarInsight(id, rotulo, texto) {
    if (texto == "") {
        document.getElementById(id).innerHTML = "";
    } else {
        document.getElementById(id).innerHTML = `<span>${rotulo}</span>` + texto;
    }
}

function montarInsights(dados) {
    mostrarInsight("insightFrota", "INSIGHT", insightFrota(dados));
    mostrarInsight("insightGasto", "INSIGHT", insightGasto(dados));
}


function pegar(id) {
    return escapar(document.getElementById(id).textContent.trim().replaceAll("\n", " "));
}

function exportarPDF() {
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
