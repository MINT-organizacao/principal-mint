var express = require("express");
var router = express.Router();

var equipamentoController = require("../controllers/equipamentoController");

//Recebendo os dados do html e direcionando para a função cadastrar de usuarioController.js
router.post("/cadastrar", function (req, res) {
    equipamentoController.cadastrar(req, res);
})

router.get("/listar", function (req, res) {
    equipamentoController.listar(req, res);
});

router.delete("/deletar/:id", function (req, res) {
    equipamentoController.deletar(req, res);
});

router.put("/atualizarStatus/:id", function (req, res) {
    equipamentoController.atualizarStatus(req, res);
});

router.get("/buscarTerminais", function (req, res) {
    equipamentoController.buscarTerminais(req, res);
})

module.exports = router;