const { response } = require("express");
var equipamentoModel = require("../models/equipamentoModel.js");

function cadastrar(req, res) {
    // Crie uma variável que vá recuperar os valores do arquivo cadastro.html
    var mac_address = req.body.mac_address;
    var fk_empresa = req.body.fk_empresa;
    var fk_hospital = req.body.fk_hospital;
    

    // Faça as validações dos valores
    if (fk_hospital == undefined) {
        res.status(400).send("Seu id de hospital está undefined!");
    } else if (mac_address == undefined) {
        res.status(400).send("Seu endereço está undefined!");
    }else if(fk_empresa == undefined){
        res.status(400).send("Seu id de empresa está undefined!");
    } else {

        // Passe os valores como parâmetro e vá para o arquivo usuarioModel.js
        equipamentoModel.cadastrar(fk_empresa, mac_address, fk_hospital)
            .then(
                function (resultado) {
                    res.json(resultado);
                }
            ).catch(
                function (erro) {
                    console.log(erro);
                    console.log(
                        "\nHouve um erro ao realizar o cadastro! Erro: ",
                        erro.sqlMessage
                    );
                    res.status(500).json(erro.sqlMessage);
                }
            );
    }
}

function listar(req, res) {

    equipamentoModel.listar() 
        .then(function (resultado) { 
            res.json(resultado); 
        }) 
        .catch(function (erro) { 
            console.log(erro); 
            console.log( 
                "\nHouve um erro ao listar os equipamentos Erro: ", 
                erro.sqlMessage 
            ); 
            res.status(500).json(erro.sqlMessage); 
        }); 
}

function deletar(req, res) {
     // Crie uma variável que vá recuperar os valores do arquivo cadastro.html
    var id = req.params.id;

    // Faça as validações dos valores
    if (id == undefined) {
        res.status(400).send("Seu id está undefined!");
    } else {

    equipamentoModel.deletar(id)
        .then(function (resultado) {
            res.json(resultado);
        })
        .catch(function (erro) {
            console.log(erro);
            console.log(
                "\nHouve um erro ao deletar  Erro: ",
                erro.sqlMessage
            );
            res.status(500).json(erro.sqlMessage);
        });
    }
}

function atualizarStatus(req, res) {
    var id = req.params.id;
    var status_conexao = req.body.status_conexao;

    if (id == undefined || status_conexao == undefined) {
        return res.status(400).send("Dados não informados!");
    }

    if (status_conexao !== "Online" && status_conexao !== "Offline") {
        return res.status(400).send("Status inválido!");
    }

    equipamentoModel.atualizarStatus(id, status_conexao)
        .then(function(resultado) {
            res.json(resultado);
        })
        .catch(function(erro) {
            console.log(erro);
            res.status(500).json(erro.sqlMessage);
        });
}

function buscarTerminais(req, res){
    // MUDANÇA AQUI: Lendo de req.query em vez de req.body
    var fk_hospital = req.query.fk_hospital;
    var fk_empresa = req.query.fk_empresa; 

    if (fk_hospital == undefined) {
        return res.status(400).send("fk_hospital está undefined!");
    }
    if (fk_empresa == undefined) {
        return res.status(400).send("fk_empresa está undefined!");
    }

    equipamentoModel.buscarTerminais(fk_empresa, fk_hospital)
        .then(function (resultado) {
            res.json(resultado);
        })
        .catch(function(erro) {
            console.log(erro);
            res.status(500).json(erro.sqlMessage)
        })
}

module.exports = {
    cadastrar,
    listar,
    deletar,
    atualizarStatus,
    buscarTerminais
}