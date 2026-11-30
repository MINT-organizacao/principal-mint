// Lê o JSON da dashboard já processado pela ETL no bucket Gold (S3).

// O Gold não gera textos: ele manda só os dados do CSV. O front monta as frases.

var AWS = require("@aws-sdk/client-s3");

var CACHE_MS = 2 * 60 * 1000;
var cachePorEmpresa = {};
var clienteS3 = null;

// cria uma única instância do S3Client utilizando as credenciais do .env.dev

function obterCliente() {
    if (clienteS3) {
        return clienteS3;
    }

    clienteS3 = new AWS.S3Client({
        region: process.env.AWS_DEFAULT_REGION,
        credentials: {
            accessKeyId: process.env.AWS_ACCESS_KEY_ID,
            secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY,
            sessionToken: process.env.AWS_SESSION_TOKEN || undefined
        }
    });

    return clienteS3;
}


// monta a chave de acesso do objeto, ou seja, cada empresa tem seu próprio JSON gerado pela ETL localizado no S3

function chaveS3(idEmpresa) {
    return "bucket-gold/jira/dashboard-gestor/empresa_" + Number(idEmpresa) + ".json";
}

// garante que o JSON tenha hospitais, resumo e periodos, regressao, etc.

function validar(dados) {
    if (!dados || typeof dados !== "object") {
        throw new Error("JSON da dashboard invalido.");
    }
    if (!Array.isArray(dados.hospitais)) {
        throw new Error("JSON da dashboard sem 'hospitais'.");
    }
    if (!dados.resumo || !dados.periodos) {
        throw new Error("JSON da dashboard sem 'resumo' ou 'periodos'.");
    }
}

// Entregar os dados da dashboard da Helena para o front guardadi dentro de um cache de 2 min (buscando do S3 só quando precisa)

function buscarDadosDashboard(idEmpresa) {
    var chaveEmpresa = String(Number(idEmpresa)); // id padronizado em número 03 -> 3
    var emCache = cachePorEmpresa[chaveEmpresa];

    if (emCache && Date.now() < emCache.validade) {
        return Promise.resolve(emCache.dados);
    }

    var comando = new AWS.GetObjectCommand({
        Bucket: process.env.NOME_BUCKET,
        Key: chaveS3(chaveEmpresa)
    });

    return obterCliente()
        .send(comando)
        .then(function (resposta) {
            return resposta.Body.transformToString();
        })
        .then(function (conteudo) {
            var dados = JSON.parse(conteudo);
            validar(dados);
            cachePorEmpresa[chaveEmpresa] = {
                dados: dados,
                validade: Date.now() + CACHE_MS
            };
            return dados;
        })
        .catch(function (erro) {
            delete cachePorEmpresa[chaveEmpresa];
            throw erro;
        });
}

module.exports = {
    buscarDadosDashboard
};
