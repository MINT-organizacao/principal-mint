var express = require("express");
var router = express.Router();

var financeiroController = require("../controllers/financeiroController"); // importa o controller

router.get("/dados/:idEmpresa", function (req, res) { // consulta
    financeiroController.buscarDashboard(req, res);
});

module.exports = router;
