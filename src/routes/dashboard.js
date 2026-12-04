// O router diz quais rotas existem e para qual controller encaminhar cada pedido utilizando o método GET

var express = require("express");
var router = express.Router();

var dashboardController = require("../controllers/dashboardController");

// Chama o controller que busca os dados do S3
router.get("/dados/:idEmpresa", function (req, res) {
    dashboardController.buscarDados(req, res);
});

module.exports = router;
