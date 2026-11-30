var slaModel = require("../models/slaModel"); //importa a model

async function buscarDashboard(req, res) {

    let idEmpresa = req.params.idEmpresa;

    try {
        let dados = await slaModel.buscarDashboard(idEmpresa); // await espera a resposta sem dar erro

        res.status(200).json(dados); //retorna json com sucesso

    } catch (erro) {
        console.log(erro); //mostra erro

        res.status(500).json({
            mensagem: "Erro ao buscar dados da dashboard"
        });
    }
}

module.exports = {
    buscarDashboard
};