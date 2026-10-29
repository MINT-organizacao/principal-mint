const { response } = require("express");
var equipCompModel = require("../models/equipCompModel.js");

function cadastrar(req, res) {
    // Crie uma variável que vá recuperar os valores do arquivo cadastro.html
    var fk_equipamento = req.body.fk_equipamento;
    var fk_componente = req.body.fk_componente;
    var limite = req.body.limite;
    

    // Faça as validações dos valores
    if (fk_equipamento == undefined) {
        res.status(400).send("Seu fk_equipamento está undefined!");
    } else if (fk_componente == undefined) {
        res.status(400).send("Seu fk_componente está undefined!");
    }else if(limite == undefined){
        res.status(400).send("Seu limite está undefined!");
    } else {

        // Passe os valores como parâmetro e vá para o arquivo usuarioModel.js
        equipCompModel.cadastrar(fk_equipamento, fk_componente, limite)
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

    equipCompModel.listar() 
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

    equipCompModel.deletar(id)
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