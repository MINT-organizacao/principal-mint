var dashConsumoService = require("../models/dashConsumoService");

function getJson(req, res) {
    var idEmpresa = req.params.idEmpresa;
    var idTerminal = req.params.idTerminal;

    var nomeDoArquivo = `tecnico/${idEmpresa}/${idTerminal}.json`;

    dashConsumoService.getJson(nomeDoArquivo)  
        .then(function (resultado){
            res.json(resultado);
        })
        .catch(function (erro){
            res.status(500).json({ error: erro });
        });
}

module.exports = {
    getJson
}