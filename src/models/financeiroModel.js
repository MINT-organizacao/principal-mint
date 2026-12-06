const { S3Client, GetObjectCommand } = require("@aws-sdk/client-s3");

const s3 = new S3Client({
    region: process.env.AWS_REGION
});

const NOME_BUCKET = process.env.NOME_BUCKET;
const GOLD = "bucket-gold/monitoramento/dashboard-financeiro/"; // gerado pelo silver_to_gold_finan.py


async function buscarDashboard(idEmpresa) { // async: a resposta do S3 pode demorar

    idEmpresa = Number(idEmpresa);

    if (!Number.isSafeInteger(idEmpresa) || idEmpresa <= 0) {
        throw new Error("ID da empresa inválido");
    }

    let comando = new GetObjectCommand({ // prepara a solicitação
        Bucket: NOME_BUCKET,
        Key: GOLD + `empresa_${idEmpresa}.json`
    });

    let resposta = await s3.send(comando); // .send envia a solicitação
    let arquivo = await resposta.Body.transformToString(); // transforma a resposta em texto

    return JSON.parse(arquivo);
}


module.exports = {
    buscarDashboard
};
