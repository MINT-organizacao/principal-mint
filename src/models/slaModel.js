var database = require("../database/config");

const { S3Client, GetObjectCommand } = require("@aws-sdk/client-s3");

const s3 = new S3Client({
    region: process.env.AWS_REGION
});

const NOME_BUCKET = process.env.NOME_BUCKET;
const GOLD = "bucket-gold/jira/";


async function buscarDashboard(idEmpresa) { //async funcao assincrona - pode demorar a resposta 

    idEmpresa = Number(idEmpresa);

    if (!Number.isSafeInteger(idEmpresa) || idEmpresa <= 0) {
        throw new Error("ID da empresa inválido");
    }

    let caminho = GOLD + `empresa_${idEmpresa}/dashboard_sla.json`; //mostra o caminho pro jason
    let comando = new GetObjectCommand({ //prepara solicitacao
        Bucket: NOME_BUCKET,
        Key: caminho
    });


    let resposta = await s3.send(comando); //.send envia a solicitacao
    let arquivo = await resposta.Body.transformToString(); // transforma resposta em tetxo
    let dados = JSON.parse(arquivo);


    // busca o limite orcamentario no banco
    let instrucaoSql = `
        SELECT SUM(limite_orcamento) AS limite_orcamento
        FROM sla_contrato
        WHERE fk_empresa = ${idEmpresa}
        AND CURDATE() BETWEEN data_inicio AND data_fim;
    `;

    let resultado = await database.executar(instrucaoSql);

    dados.kpis.limite_orcamento = Number(resultado[0].limite_orcamento);

    return dados;
}


module.exports = {
    buscarDashboard
};