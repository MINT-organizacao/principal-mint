// O controller diz quais rotas existem e para qual controller encaminhar cada pedido utilizando o método GET

var express = require("express");
var router = express.Router();

var dashboardController = require("../controllers/dashboardController");

// Chama o controller do buscar dados do S3
router.get("/dados/:idEmpresa", function (req, res) {
    dashboardController.buscarDados(req, res);
});

// Chama o controller de listar os hospitais no banco
router.get("/hospitais/:idEmpresa", function (req, res) {
    dashboardController.listarHospitais(req, res);
});

module.exports = router;
