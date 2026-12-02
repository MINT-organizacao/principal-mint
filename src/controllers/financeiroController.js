var financeiroModel = require("../models/financeiroModel"); // importa a model

async function buscarDashboard(req, res) {

    let idEmpresa = req.params.idEmpresa;

    try {
        let dados = await financeiroModel.buscarDashboard(idEmpresa); // await espera a resposta do S3

        res.status(200).json(dados); // retorna o json da gold

    } catch (erro) {
        console.log(erro); // mostra erro

        if (erro.message == "ID da empresa inválido") {
            res.status(400).json({ mensagem: erro.message });
        } else if (erro.name == "NoSuchKey") {
            res.status(404).json({ mensagem: "Dados financeiros ainda não gerados para esta empresa" });
        } else {
            res.status(500).json({ mensagem: "Erro ao buscar dados da visão financeira" });
        }
    }
}

module.exports = {
    buscarDashboard
};
