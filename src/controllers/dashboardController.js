// É o orquestrador da dashboard. Recebe o pedido do front, busca os dados no S3 Gold pelo service e devolve tudo pronto. Se o S3 falhar, entrega um dado zerado pra tela não quebrar.

var dashboardService = require("../services/dashboardService");

// Payload mínimo se o Gold estiver indisponível.
// Continua sem textos: o front que monta descrições e insights.
function dadosFallback() {
    return {
        hospitais: [],
        resumo: {
            metaSlaMin: 90,
            limiteAlertas: 10,
            totalOcorrencias: 0,
            variacaoOcorrencias: 0,
            mttrMin: 0,
            variacaoMttr: 0,
            hospitalMaiorOcorrencia: "",
            hospitalMaiorOcorrenciaTotal: 0,
            hospitalMaiorMttr: "",
            hospitalMaiorMttrMin: 0
        },
        periodos: {
            Mensal: {
                labels: ["—", "—", "—"],
                ocorrencias: [0, 0, 0],
                mttr: [0, 0, 0],
                metaSla: [90, 90, 90]
            },
            Semanal: {
                labels: ["Sem. 1", "Sem. 2", "Sem. 3", "Sem. 4"],
                ocorrencias: [0, 0, 0, 0],
                mttr: [0, 0, 0, 0],
                metaSla: [90, 90, 90, 90]
            }
        },
        regressao: {},
        labelsRegressao: ["—", "—", "—", "— (Prev.)"],
        comparacao: "—"
    };
}

// Ele chama o service, que vai no S3 com cache de 2 minutos

function buscarDados(req, res) {
    var idEmpresa = req.params.idEmpresa;

    if (idEmpresa == undefined) {
        res.status(400).send("Seu id de empresa está undefined!");
    } else {
        dashboardService.buscarDadosDashboard(idEmpresa)
            .then(function (dados) {
                res.json(dados);
            })
            .catch(function (erro) {
                console.log(erro);
                console.log(
                    "\nHouve um erro ao ler os dados da dashboard no S3! Erro: ",
                    erro.message
                );
                res.json(dadosFallback());
            });
    }
}

module.exports = {
    buscarDados
};
