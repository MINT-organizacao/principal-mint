// É o orquestrador da dashboard. É ele quem recebe o pedido do front e decide de onde vêm os dados: hospitais vêm do MySQL, o resto vem do S3. Depois ele devolve tudo pronto, e se o S3 falhar, entrega um dado zerado pra tela não quebrar.

var dashboardModel = require("../models/dashboardModel");
var dashboardService = require("../services/dashboardService");

// Ele chama o model e pega a lista do banco dos hospitais com terminais
 
function listarHospitais(req, res) {
    var idEmpresa = req.params.idEmpresa;

    if (idEmpresa == undefined) {
        res.status(400).send("Seu id de empresa está undefined!");
    } else {
        dashboardModel.listarHospitais(idEmpresa)
            .then(function (resultado) {
                res.json(resultado);
            })
            .catch(function (erro) {
                console.log(erro);
                console.log(
                    "\nHouve um erro ao listar os hospitais da dashboard! Erro: ",
                    erro.sqlMessage
                );
                res.status(500).json(erro.sqlMessage);
            });
    }
}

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
    listarHospitais,
    buscarDados
};
