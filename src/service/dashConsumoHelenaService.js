const { S3Client, GetObjectCommand } = require("@aws-sdk/client-s3");

const s3 = new S3Client({
  region: process.env.AWS_DEFAULT_REGION,
  credentials: {
    accessKeyId: process.env.AWS_ACCESS_KEY_ID,
    secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY,
    sessionToken: process.env.AWS_SESSION_TOKEN
  },
});

async function getJson(nomeDoArquivo) {
  const comando = new GetObjectCommand({
    Bucket: process.env.NOME_BUCKET,
    Key: nomeDoArquivo, // Ex: "relatorios/janeiro.pdf"
  });

  // Gera o link válido por 3600 segundos (1 hora)
  const resposta = await s3.send(comando);

  const conteudo = await resposta.Body.transformToString();

  return JSON.parse(conteudo);
}

module.exports = {
  getJson
}