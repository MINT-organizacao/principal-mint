const { response } = require("express");
var componenteMonitoradoModel = require("../models/componenteMonitorado");

function cadastrar(req, res) {
    // Crie uma variável que vá recuperar os valores do arquivo cadastro.html
    var nome = req.body.nome;
    var tipo_valor = req.body.tipo_valor;
    var biblioteca = req.body.biblioteca;
    var comando = req.body.comando;
    var identificador = req.body.identificador;
    

    // Faça as validações dos valores
    if (nome == undefined) {
        res.status(400).send("Seu nome de componenteMonitorado está undefined!");
    } else if (tipo_valor == undefined) {
        res.status(400).send("Seu tipo_valor de componenteMonitorado está undefined!");
    } else if(biblioteca == undefined) {
        res.status(400).send("Sua biblioteca de componenteMonitorado está undefined!");
    } else if(comando == undefined) {
        res.status(400).send("Seu comando de componenteMonitorado está undefined!");
    } else if(identificador == undefined) {
        res.status(400).send("Seu identificador de componenteMonitorado está undefined!");
    } else {

        // Passe os valores como parâmetro e vá para o arquivo usuarioModel.js
        componenteMonitoradoModel.cadastrar(nome, tipo_valor)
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

    componenteMonitoradoModel.listar() 
        .then(function (resultado) { 
            res.json(resultado); 
        }) 
        .catch(function (erro) { 
            console.log(erro); 
            console.log( 
                "\nHouve um erro ao listar os componenteMonitorado Erro: ", 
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

    componenteMonitoradoModel.deletar(id)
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

module.exports = {
    cadastrar,
    listar,
    deletar
}