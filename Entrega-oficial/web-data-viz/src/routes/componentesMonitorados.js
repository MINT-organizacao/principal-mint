var express = require("express");
var router = express.Router();

var componenteMonitoradoController = require("../controllers/componenteMonitoradoController");

//Recebendo os dados do html e direcionando para a função cadastrar de usuarioController.js
router.post("/cadastrar", function (req, res) {
    componenteMonitoradoController.cadastrar(req, res);
})

router.get("/listar", function (req, res) {
    componenteMonitoradoController.listar(req, res);
});

router.delete("/deletar/:id", function (req, res) {
    componenteMonitoradoController.deletar(req, res);
});
module.exports = router;