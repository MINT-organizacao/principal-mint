/* =====================================================================
   DASHBOARD FINANCEIRO (COMPONENTES) — Persona: Ricardo Fontes

   Todos os números vêm prontos do JSON gerado pelo silver_to_gold_finan.py
   (rota /financeiro/dados/:idEmpresa). Aqui só desenhamos e escrevemos os
   textos (insights), igual às telas da Helena e da Rafaela.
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

let dadosDashboard = null;
let hospitalSelecionado = null; // null = todos
let graficoGasto = null;


/* ---------------------------- FORMATAÇÃO ---------------------------- */

function brl(valor) {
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

function escapar(texto) { // nomes vêm do banco: não podem virar HTML
    return String(texto)
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;")
        .replace(/'/g, "&#39;");
}

function nomeCurto(nome) {
    return nome ? escapar(nome.replace("Hospital ", "")) : "—";
}

function capacidade(valor, unidade) {
    return valor == null ? "sem dados" : valor.toLocaleString("pt-BR") + " " + unidade;
}


/* ------------------------------ SESSÃO ------------------------------ */

function gerarFotoPerfil(nome) { // igual à tela da Rafaela
    let partes = nome.trim().split(/\s+/);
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


/* ---------------------------- CARREGAMENTO ---------------------------- */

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

            let base = "Base: últimos " + dados.dias_base + " dias";
            base += dados.precos_consultados_em ? " · Preços de " + dataCurta(dados.precos_consultados_em) : " · Preços: sem dados";
            document.getElementById("baseDados").innerText = base;
            document.getElementById("avisos").innerText = dados.avisos.length ? "⚠ " + dados.avisos.join(" · ") : "";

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


/* ------------------------------ FILTROS ------------------------------ */

function criarFiltros(dados) {
    ["filtroFrota", "filtroGasto"].forEach(function (id) {
        let html = `<button class="aba-ativa" onclick="filtrarHospital(null)">Todos</button>`;
        dados.hospitais.forEach(function (hospital) {
            html += `<button onclick="filtrarHospital(${hospital.id})">${nomeCurto(hospital.nome)}</button>`;
        });
        document.getElementById(id).innerHTML = html;
    });
}

function filtrarHospital(idHospital) { // filtra no front, sem nova requisição
    hospitalSelecionado = idHospital;

    document.querySelectorAll("#filtroFrota button, #filtroGasto button").forEach(function (botao, indice) {
        let posicao = indice % (dadosDashboard.hospitais.length + 1); // 0 = Todos
        let idBotao = posicao == 0 ? null : dadosDashboard.hospitais[posicao - 1].id;
        botao.className = idBotao == idHospital ? "aba-ativa" : "";
    });

    renderizarFrota(dadosDashboard, idHospital);
    renderizarGasto(dadosDashboard, idHospital);
}


/* -------------------------------- KPIs -------------------------------- */

function renderizarKpis(dados) {
    let kpis = dados.kpis;

    document.getElementById("tituloFrota").innerText = "Situação da frota · " + kpis.terminais + " terminais";
    document.getElementById("kpiFrota").innerHTML =
        `<b class="texto-azul">${kpis.superdimensionados}</b><small class="texto-azul">superdimensionados</small>` +
        `<b class="texto-verde">${kpis.adequados}</b><small class="texto-verde">adequados</small>` +
        `<b class="texto-vermelho">${kpis.no_limite}</b><small class="texto-vermelho">no limite</small>`;

    let total = kpis.terminais || 1;
    document.getElementById("barraFrota").innerHTML =
        `<div class="cor-azul" style="width:${kpis.superdimensionados / total * 100}%"></div>` +
        `<div class="cor-verde" style="width:${kpis.adequados / total * 100}%"></div>` +
        `<div class="cor-vermelho" style="width:${kpis.no_limite / total * 100}%"></div>`;

    document.getElementById("kpiOciosa").innerText = brl(kpis.ociosa_total);
    let superdimensionados = dados.terminais.filter(t => t.situacao == "Superdimensionado").map(t => t.nome.replace("Terminal ", ""));
    document.getElementById("metaOciosa").innerText = superdimensionados.length
        ? "RAM acima do necessário nos terminais " + superdimensionados.join(", ")
        : "Nenhum terminal superdimensionado";

    document.getElementById("kpiGasto").innerText = brl(kpis.gasto_6_meses);
}


/* ------------------------------- FROTA ------------------------------- */

function celulaUso(valor) {
    if (valor == null) {
        return "sem dados";
    }
    let classe = valor >= 85 ? "limite" : valor >= 70 ? "atencao" : "";
    return `<div class="uso ${classe}"><div class="trilho"><div style="width:${Math.min(valor, 100)}%"></div></div><b>${Math.round(valor)}%</b></div>`;
}

function celulaSituacao(situacao) {
    let classes = { "Superdimensionado": "super", "Adequado": "adequado", "No limite": "limite" };
    return situacao ? `<span class="situacao ${classes[situacao]}">${situacao}</span>` : "sem dados";
}

function celulaCompra(acao) {
    if (acao == null) {
        return `<span class="texto-cinza">Nenhuma prevista</span>`;
    }

    let texto = escapar(acao.item ? acao.item : acao.categoria);
    let quando = acao.agora ? "agora" : rotuloMes(acao.mes);
    let valor = acao.categoria == "CPU" ? "" : `<small>${brl(acao.valor)}</small>`;

    if (acao.agora) {
        return `<span class="compra-agora">${texto} · ${quando}</span>${valor}`;
    }
    if (!acao.no_horizonte) {
        return `<span class="texto-cinza">${texto} · ${quando}</span>`;
    }
    return `${texto} · ${quando}${valor}`;
}

function renderizarFrota(dados, idHospital) {
    let html = "";

    dados.terminais
        .filter(t => idHospital == null || t.id_hospital == idHospital)
        .forEach(function (t) {
            let ociosa = t.ociosa == null ? "sem dados" : t.ociosa > 0 ? brl(t.ociosa) : "—";
            let disco = t.disco_total_gb == null ? "sem dados" : (t.disco_total_gb / 1024).toLocaleString("pt-BR", { maximumFractionDigits: 1 }) + " TB";

            html += `<tr>
                <td>${escapar(t.nome)}<small>${nomeCurto(t.hospital)}</small></td>
                <td>${capacidade(t.cpu_threads, "threads")}</td>
                <td>${capacidade(t.ram_total_gb, "GB")}</td>
                <td>${disco}</td>
                <td>${celulaUso(t.pico.cpu)}</td>
                <td>${celulaUso(t.pico.ram)}</td>
                <td>${celulaUso(t.pico.disco)}</td>
                <td>${celulaSituacao(t.situacao)}</td>
                <td>${ociosa}</td>
                <td>${celulaCompra(t.proxima_acao)}</td>
            </tr>`;
        });

    if (html == "") {
        html = `<tr><td colspan="10">Nenhum terminal com dados nos últimos ${dados.dias_base} dias.</td></tr>`;
    }

    document.querySelector("#tabelaFrota tbody").innerHTML = html;
}


/* ------------------------------- GASTO ------------------------------- */

function gastoDoHospital(dados, idHospital) {
    // "Todos" usa o gasto mensal do ETL; por hospital soma as compras dos terminais dele
    if (idHospital == null) {
        return dados.gasto_mensal;
    }

    let acumulado = 0;
    return dados.gasto_mensal.map(function (mes) {
        let valor = 0;
        dados.terminais
            .filter(t => t.id_hospital == idHospital)
            .forEach(function (t) {
                t.compras.forEach(function (c) {
                    if (c.no_horizonte && c.valor != null && c.mes == mes.mes) {
                        valor += c.valor;
                    }
                });
            });
        acumulado += valor;
        return { mes: mes.mes, valor: valor, acumulado: acumulado };
    });
}

function renderizarGasto(dados, idHospital) {
    let meses = gastoDoHospital(dados, idHospital);
    let total = meses.length ? meses[meses.length - 1].acumulado : null;

    document.getElementById("totalGasto").innerText =
        "Pela tendência de uso de cada terminal · total " + brl(total);

    if (graficoGasto != null) {
        graficoGasto.destroy(); // apaga o gráfico anterior antes de desenhar de novo
    }

    graficoGasto = new Chart(document.getElementById("graficoGasto"), {
        data: {
            labels: meses.map(m => rotuloMes(m.mes)),
            datasets: [
                {
                    type: "bar",
                    label: "Peças",
                    data: meses.map(m => m.valor),
                    backgroundColor: "#ff1a1a",
                    borderRadius: 4,
                    yAxisID: "y"
                },
                {
                    type: "line",
                    label: "Acumulado",
                    data: meses.map(m => m.acumulado),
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
                    callbacks: { label: contexto => contexto.dataset.label + ": " + brl(contexto.raw) }
                }
            },
            scales: {
                y: { beginAtZero: true, grid: { color: "rgba(255,255,255,0.06)" }, ticks: { callback: v => brl(v) } },
                y1: { beginAtZero: true, position: "right", grid: { display: false }, ticks: { callback: v => brl(v) } }
            }
        }
    });
}


/* --------------------------- CONFIGURAÇÕES --------------------------- */

function itensDaCategoria(configuracao, categoria) {
    let nomes = configuracao.itens.filter(i => i.categoria == categoria).map(i => escapar(i.nome));
    return nomes.length ? nomes.join(" + ") : "sem dados";
}

function renderizarConfiguracoes(dados) {
    let essencial = dados.configuracoes.essencial;
    let plus = dados.configuracoes.plus;
    let html = "";

    ["CPU", "RAM", "Armazenamento", "GPU"].forEach(function (categoria) {
        html += `<tr>
            <td class="texto-cinza">${categoria == "Armazenamento" ? "ARMAZEN." : categoria}</td>
            <td>${DOCUMENTACAO[categoria][0]}</td>
            <td>${DOCUMENTACAO[categoria][1]}</td>
            <td class="destaque"><b>${itensDaCategoria(essencial, categoria)}</b></td>
            <td class="destaque"><b>${itensDaCategoria(plus, categoria)}</b></td>
        </tr>`;
    });

    html += `<tr>
        <td class="texto-cinza">CUSTO</td>
        <td>—</td>
        <td>—</td>
        <td class="destaque texto-verde"><b>${brl(essencial.total)}</b></td>
        <td class="destaque"><b>${brl(plus.total)}</b></td>
    </tr>`;

    document.querySelector("#tabelaConfiguracao tbody").innerHTML = html;
}


/* ------------------------------ INSIGHTS ------------------------------ */

function montarInsights(dados) {
    // frota: onde sobra e onde falta
    let porSituacao = function (situacao) {
        let contagem = {};
        dados.terminais.filter(t => t.situacao == situacao).forEach(function (t) {
            contagem[t.id_hospital] = (contagem[t.id_hospital] || 0) + 1;
        });
        let maior = Object.keys(contagem).sort((a, b) => contagem[b] - contagem[a])[0];
        return maior ? { hospital: dados.hospitais.find(h => h.id == maior), quantidade: contagem[maior] } : null;
    };

    let sobra = porSituacao("Superdimensionado");
    let falta = porSituacao("No limite");
    let textoFrota = "";

    if (sobra) {
        let uso = sobra.hospital.uso_ram_medio == null ? "" : ` e usa em média ${Math.round(sobra.hospital.uso_ram_medio)}% da RAM`;
        textoFrota += `O ${nomeCurto(sobra.hospital.nome)} tem <b>${sobra.quantidade} terminais superdimensionados</b>${uso}. `;
    }
    if (falta) {
        textoFrota += `No ${nomeCurto(falta.hospital.nome)}, <b>${falta.quantidade} terminais</b> já estão no limite.`;
    }
    if (sobra && falta && sobra.hospital.id != falta.hospital.id) {
        textoFrota += " O hardware que sobra num hospital é o que falta no outro.";
    }
    document.getElementById("insightFrota").innerHTML = textoFrota ? "<span>INSIGHT</span>" + textoFrota : "";

    // gasto: onde ele se concentra
    let total = dados.kpis.gasto_6_meses;
    let maior = dados.gasto_por_hospital.slice().sort((a, b) => b.valor - a.valor)[0];
    let textoGasto = "";

    if (total && maior) {
        let categoria = Object.keys(maior.por_categoria).sort((a, b) => maior.por_categoria[b] - maior.por_categoria[a])[0];
        textoGasto = `<b>${Math.round(maior.valor / total * 100)}% do gasto previsto</b> é no ${nomeCurto(maior.hospital)}, principalmente em ${categoria}: ${brl(maior.valor)} nos próximos 6 meses.`;
    } else if (total == 0) {
        textoGasto = "Nenhuma compra de componente prevista para os próximos 6 meses.";
    }
    document.getElementById("insightGasto").innerHTML = textoGasto ? "<span>INSIGHT</span>" + textoGasto : "";

    // configuração: qual vender para cada perfil
    let economia = dados.configuracoes.economia_por_terminal;
    let leves = dados.hospitais.filter(h => h.demanda == "leve").map(h => nomeCurto(h.nome));
    let altos = dados.hospitais.filter(h => h.demanda == "alta").map(h => nomeCurto(h.nome));
    let textoDecisao = "";

    if (economia != null && leves.length) {
        textoDecisao = `Vender o <b>Apolo D Essencial</b> para hospitais de demanda leve (${leves.join(", ")}) economiza <b>${brl(economia)} por terminal</b>.`;
        if (altos.length) {
            textoDecisao += ` ${altos.join(", ")} fica com o Plus.`;
        }
    } else if (economia != null && altos.length) {
        textoDecisao = `Nenhum hospital tem demanda leve hoje: o <b>Apolo D Plus</b> é o indicado para ${altos.join(", ")}. O Essencial custaria ${brl(economia)} a menos por terminal, mas não daria conta do pico.`;
    }
    document.getElementById("insightConfiguracao").innerHTML = textoDecisao ? "<span>DECISÃO</span>" + textoDecisao : "";
}


/* ------------------------------ EXPORTAR ------------------------------ */

function pegar(id) { // texto da tela, escapado porque vai para document.write
    return escapar(document.getElementById(id).textContent.trim().replace(/\s+/g, " "));
}

function exportarPDF() { // mesmo jeito da tela da Helena: janela limpa + imprimir
    if (dadosDashboard == null) {
        return;
    }

    let terminais = "";
    dadosDashboard.terminais.forEach(function (t) {
        let acao = t.proxima_acao ? escapar(t.proxima_acao.item || t.proxima_acao.categoria) + " · " + (t.proxima_acao.agora ? "agora" : rotuloMes(t.proxima_acao.mes)) : "Nenhuma prevista";
        terminais += `<li><b>${escapar(t.nome)}</b> (${nomeCurto(t.hospital)}) — ${t.situacao || "sem dados"} — próxima compra: ${acao}</li>`;
    });

    let meses = "";
    dadosDashboard.gasto_mensal.forEach(function (m) {
        meses += `<li>${rotuloMes(m.mes)}: ${brl(m.valor)} (acumulado ${brl(m.acumulado)})</li>`;
    });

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
          <p><b>Responsável:</b> ${sessionStorage.NOME_USUARIO || "—"}</p>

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
