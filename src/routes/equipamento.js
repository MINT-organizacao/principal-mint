var express = require("express");
var router = express.Router();

var equipamentoController = require("../controllers/equipamentoController");

//Recebendo os dados do html e direcionando para a função cadastrar de usuarioController.js
router.post("/cadastrar", function (req, res) {
    equipamentoController.cadastrar(req, res);
})

router.get("/listar", function (req, res) {
    equipamentoController.listar(req, res);
});

router.delete("/deletar/:id", function (req, res) {
    equipamentoController.deletar(req, res);
});

router.put("/atualizarStatus/:id", function (req, res) {
    equipamentoController.atualizarStatus(req, res);
});

const { S3Client, GetObjectCommand } = require("@aws-sdk/client-s3");

const s3 = new S3Client({ region: process.env.AWS_REGION });

router.get("/dadosTelaTerminais", async function (req, res) {
    try {
        const resposta = await s3.send(new GetObjectCommand({
            Bucket: process.env.S3_BUCKET,
            Key: process.env.S3_KEY
        }));

        const texto = await resposta.Body.transformToString();
        res.json(JSON.parse(texto));
    } catch (erro) {
        console.error("Erro ao ler o S3:", erro.name, erro.message);
        res.status(500).json({ erro: "Resumo indisponível" });
    }
});

router.get("/buscarTerminais", function (req, res) {
    equipamentoController.buscarTerminais(req, res);
})

module.exports = router;