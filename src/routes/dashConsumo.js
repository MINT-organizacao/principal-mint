var express = require("express");
var router = express.Router();

var dashConsumoController = require("../controllers/dashConsumoController");

router.get("/getJson/:idEmpresa/:idTerminal", function (req, res) {
    dashConsumoController.getJson(req, res);
});


module.exports = router;