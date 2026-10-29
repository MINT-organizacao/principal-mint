var express = require("express");
var router = express.Router();

var equipCompController = require("../controllers/equipCompController");

//Recebendo os dados do html e direcionando para a função cadastrar de usuarioController.js
router.post("/cadastrar", function (req, res) {
    equipCompController.cadastrar(req, res);
})

router.get("/listar", function (req, res) {
    equipCompController.listar(req, res);
});

router.delete("/deletar/:id", function (req, res) {
    equipCompController.deletar(req, res);
});
module.exports = router;