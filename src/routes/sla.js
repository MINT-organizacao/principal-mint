var express = require("express");
var router = express.Router();

var slaController = require("../controllers/slaController"); //importa o controller 

router.get("/dashboard/:idEmpresa", function(req, res) { //consulta 
    slaController.buscarDashboard(req, res);
});

module.exports = router;