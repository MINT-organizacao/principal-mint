var express = require("express");
var router = express.Router();

var enderecoController = require("../controllers/enderecoController");

//Recebendo os dados do html e direcionando para a função cadastrar de usuarioController.js
router.post("/cadastrar", function (req, res) {
    enderecoController.cadastrar(req, res);
})

router.get("/listar", function (req, res) {
    enderecoController.listar(req, res);
});

router.put("/atualizar", function (req, res) {
    enderecoController.atualizar(req, res);
});

router.delete("/deletar/:id", function (req, res) {
    enderecoController.deletar(req, res);
});
module.exports = router;