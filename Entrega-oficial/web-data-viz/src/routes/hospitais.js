var express = require("express");
var router = express.Router();

var hospitalController = require("../controllers/hospitalController");

//Recebendo os dados do html e direcionando para a função cadastrar de usuarioController.js
router.post("/cadastrar", function (req, res) {
    hospitalController.cadastrar(req, res);
})

router.get("/listar", function (req, res) {
    hospitalController.listar(req, res);
});

router.get("/buscarPorId/:id", function (req, res) {
    hospitalController.buscarPorId(req, res);
});

router.put("/atualizar", function (req, res) {
    hospitalController.atualizar(req, res);
});

router.delete("/deletar/:id", function (req, res) {
    hospitalController.deletar(req, res);
});
module.exports = router;