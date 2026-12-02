
var equipCompModel = require("../models/equipCompModel.js");

function cadastrar(req, res) {
    var fk_equipamento = req.body.fk_equipamento;
    var fk_componente = req.body.fk_componente;
    var limite_minimo = req.body.limite_minimo;
    var limite_maximo = req.body.limite_maximo;

    if (fk_equipamento == undefined ||
        fk_componente == undefined ||
        limite_minimo == undefined ||
        limite_maximo == undefined) {
        return res.status(400).send("Preencha todos os campos!");
    }

    equipCompModel.cadastrar(
        fk_equipamento,
        fk_componente,
        limite_minimo,
        limite_maximo
    )
    .then(function(resultado) {
        res.json(resultado);
    })
    .catch(function(erro) {
        console.log("Erro ao cadastrar componente:", erro);
        res.status(500).json(erro.sqlMessage);
    });
}

function listar(req, res) {
    equipCompModel.listar()
        .then(function(resultado) {
            res.json(resultado);
        })
        .catch(function(erro) {
            console.log("Erro ao listar componentes:", erro);
            res.status(500).json(erro.sqlMessage);
        });
}

function deletar(req, res) {
    var id = req.params.id;

    if (id == undefined) {
        return res.status(400).send("Seu id está undefined!");
    }

    equipCompModel.deletar(id)
        .then(function(resultado) {
            res.json(resultado);
        })
        .catch(function(erro) {
            console.log("Erro ao deletar componentes:", erro);
            res.status(500).json(erro.sqlMessage);
        });
}


function salvar(req, res) {
    var idTerminal = Number(req.params.id);
    var componentes = req.body.componentes;

    if (!Number.isInteger(idTerminal) || idTerminal <= 0) {
        return res.status(400).send("Terminal inválido!");
    }

    if (!Array.isArray(componentes)) {
        return res.status(400).send("Lista de componentes inválida!");
    }

    equipCompModel.salvar(idTerminal, componentes)
        .then(function(resultado) {
            res.json({
                mensagem: "Componentes salvos com sucesso!",
                resultado: resultado
            });
        })
        .catch(function(erro) {
            console.log("Erro ao salvar componentes:", erro);
            res.status(500).json({
                erro: erro.sqlMessage || erro.message
            });
        });
}

function buscarComponentesPorTerminal(req, res) {
    fk_equipamento = req.params.idTerminal;
    if(fk_equipamento == undefined){
        res.status(400).send("Seu fk_equipamento está undefined!")
    }

    equipCompModel.buscarComponentesPorTerminal(fk_equipamento)
        .then(function(resultado) {
            res.json(resultado);
        })
        .catch(function(erro) {
            console.log("Erro ao listar componentes:", erro);
            res.status(500).json(erro.sqlMessage);
        });

}


module.exports = {
    cadastrar,
    listar,
    deletar,
    salvar,
    buscarComponentesPorTerminal
};