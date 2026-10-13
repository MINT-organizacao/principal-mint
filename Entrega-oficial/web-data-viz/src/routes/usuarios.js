var express = require("express");
var router = express.Router();

var usuarioController = require("../controllers/usuarioController");

//Recebendo os dados do html e direcionando para a função cadastrar de usuarioController.js
router.post("/cadastrar", function (req, res) {
    usuarioController.cadastrar(req, res);
})

router.post("/autenticar", function (req, res) {
    usuarioController.autenticar(req, res);
});

router.get("/buscarUsuarios/:fkEmpresa/:idGestor", function (req, res) {
    usuarioController.buscarUsuarios(req,res);
})

router.put("/atualizar", function (req,res) {
    usuarioController.atualizar(req, res);
});

router.delete("/remover", function (req, res) {
    usuarioController.remover(req,res);
});

module.exports = router;