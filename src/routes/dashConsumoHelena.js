var express = require("express");
var router = express.Router();

var dashConsumoController = require("../controllers/dashConsumoHelenaController");

router.get("/getJson/:idEmpresa/:mac", function (req, res) {
    dashConsumoController.getJson(req, res);
});

router.get("/getProcessos/:idEmpresa/:mac", function (req, res) {
    dashConsumoController.getProcessos(req, res);
})

router.get("/getKpisMensais/:idEmpresa/:mac", function (req, res) {
    dashConsumoController.getKpisMensais(req, res);
})

router.get("/getTodosAlertas/:idEmpresa/:idHospital", function (req, res) {
    dashConsumoController.getTodosAlertas(req, res);
})

module.exports = router;