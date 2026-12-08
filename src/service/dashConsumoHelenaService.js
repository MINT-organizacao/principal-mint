const mysql = require('mysql2/promise');
const { S3Client, ListObjectsV2Command, GetObjectCommand } = require("@aws-sdk/client-s3");

const s3 = new S3Client({
  region: process.env.AWS_DEFAULT_REGION,
  credentials: {
    accessKeyId: process.env.AWS_ACCESS_KEY_ID,
    secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY,
    sessionToken: process.env.AWS_SESSION_TOKEN
  },
});

const cacheKpis = {}

async function getKpisMensais(idEmpresa, idHospital, mac, componente) {
    const chaveCache = `${mac}-${componente}`;
    const agora = Date.now();

    if (cacheKpis[chaveCache] && (agora - cacheKpis[chaveCache].timestamp < 120000)) {
        console.log(`⚡ Retornando KPI do CACHE para: ${chaveCache}`);
        return cacheKpis[chaveCache].dados;
    }

    console.log(`Calculando KPI no S3 para: ${chaveCache}`);

    const conexao = await mysql.createConnection({
        host: process.env.DB_HOST,
        user: process.env.DB_USER,
        password: process.env.DB_PASSWORD,
        database: process.env.DB_DATABASE,
        port: process.env.DB_PORT
    });

    const [rows] = await conexao.execute(`
        SELECT ec.limite_min, ec.limite_max 
        FROM equip_comp ec 
        JOIN equipamento e ON ec.fk_equipamento = e.id 
        JOIN componente_monitorado cm ON ec.fk_componente = cm.id 
        WHERE e.mac_address = ? AND cm.identificador = ?
    `, [mac, componente]);
    await conexao.end();

    if (rows.length === 0) {
        console.log("Não achou limites no banco para:", mac, componente);
        return null; 
    }
    const limite_min = rows[0].limite_min;
    const limite_max = rows[0].limite_max;
    console.log("Limites encontrados no banco:", limite_min, limite_max);


    const hoje = new Date();
    const ano = hoje.getFullYear();
    const mes = String(hoje.getMonth() + 1).padStart(2, '0');
    

    const macFormatado = mac.replace(/:/g, '-');
    const prefixo = `bucket-gold/gestor/empresa_${idEmpresa}/hospital_${idHospital}/${macFormatado}/${ano}/${mes}/`;
    
    const listCommand = new ListObjectsV2Command({ Bucket: process.env.NOME_BUCKET, Prefix: prefixo });
    const listResponse = await s3.send(listCommand);
    
    if (!listResponse.Contents) {
        console.log("Nenhum arquivo encontrado na pasta do S3:", prefixo);
        return { limite_min, limite_max, media_mensal: 0, estabilidade: 100 };
    }


    const arquivosDoComponente = listResponse.Contents.filter(obj => obj.Key.endsWith(`/${componente}.json`));


    let todosOsValores = [];
    
    for (const arquivo of arquivosDoComponente) {
        const getCommand = new GetObjectCommand({ Bucket: process.env.NOME_BUCKET, Key: arquivo.Key });
        const resposta = await s3.send(getCommand);
        const json = JSON.parse(await resposta.Body.transformToString());
        
        if (json.usoReal && json.usoReal.length > 0) {
            todosOsValores = todosOsValores.concat(json.usoReal);
        }
    }

    if (todosOsValores.length === 0) {
        return { limite_min, limite_max, media_mensal: 0, estabilidade: 100 };
    }


    const soma = todosOsValores.reduce((acc, val) => acc + val, 0);
    const media_mensal = soma / todosOsValores.length;

    const pontosNormais = todosOsValores.filter(val => val <= limite_max).length;
    const estabilidade = (pontosNormais / todosOsValores.length) * 100;

    const resultadoFinal = {
      limite_min,
      limite_max,
      media_mensal: media_mensal.toFixed(1),
      estabilidade: estabilidade.toFixed(1)
    }

    cacheKpis[chaveCache] = {
      dados: resultadoFinal,
      timestamp: agora
    }

    return resultadoFinal
}

async function getJson(nomeDoArquivo) {
  const comando = new GetObjectCommand({
    Bucket: process.env.NOME_BUCKET,
    Key: nomeDoArquivo, 
  });


  const resposta = await s3.send(comando);

  const conteudo = await resposta.Body.transformToString();

  return JSON.parse(conteudo);
}

async function getProcessos(nomeDoArquivo) {
  const comando = new GetObjectCommand({
    Bucket: process.env.NOME_BUCKET,
    Key: nomeDoArquivo, 
  });


  const resposta = await s3.send(comando);

  const conteudo = await resposta.Body.transformToString();

  return JSON.parse(conteudo);
}

async function getTodosAlertas(idEmpresa, idHospital) {
  // 1. Listar todas as pastas de terminais que existem no hospital
  const prefixoTerminais = `bucket-gold/gestor/empresa_${idEmpresa}/hospital_${idHospital}/`;
  const listCommand = new ListObjectsV2Command({ Bucket: process.env.NOME_BUCKET, Prefix: prefixoTerminais, Delimiter: '/' });
  const listResponse = await s3.send(listCommand);

  if (!listResponse.CommonPrefixes) {
    return []; // Nenhum terminal encontrado
  }

  let todosOsAlertas = [];
  
  // 2. Iterar sobre cada pasta de terminal encontrada
  for (const prefixo of listResponse.CommonPrefixes) {
    // prefixo.Prefix vem como "bucket-gold/empresa_1/hospital_1/68-17-29-82-AE-5B/"
    const macFormatado = prefixo.Prefix.split('/')[4]; // Pega apenas "68-17-29-82-AE-5B"
    
    const hoje = new Date(2026,11,4);
    const ano = hoje.getFullYear();
    const mes = String(hoje.getMonth() + 1).padStart(2, '0');
    const dia = String(hoje.getDate()).padStart(2, '0'); // Pega o dia local
    
    // Caminho do JSON de alerta desse terminal hoje
    const caminhoAlerta = `${prefixo.Prefix}${ano}/${mes}/${dia}/processos_alertas.json`;

    try {
      const getCommand = new GetObjectCommand({ Bucket: process.env.NOME_BUCKET, Key: caminhoAlerta });
      const resposta = await s3.send(getCommand);
      const json = JSON.parse(await resposta.Body.transformToString());

      // 3. Se o JSON tiver alertas, adiciona o MAC neles e junta na lista geral
      if (json.alertas && json.alertas.length > 0) {
        // Adiciona o MAC em cada alerta para o front saber de onde veio
        const alertasComMac = json.alertas.map(alerta => ({
          ...alerta,
          mac: macFormatado.replace(/-/g, ':') // Devolve o MAC com os dois pontos
        }));
        
        todosOsAlertas = todosOsAlertas.concat(alertasComMac);
      }
    } catch (erro) {
      // Se o terminal não tiver o JSON de alerta (NoSuchKey), só ignora e continua
      if (erro.name !== 'NoSuchKey') {
        console.error(`Erro ao ler alertas do terminal ${macFormatado}:`, erro);
      }
    }
  }

  // 4. Ordena os alertas (mais recentes primeiro) e pega os 10 últimos
  todosOsAlertas.sort((a, b) => {
     return b.horario_fim.localeCompare(a.horario_fim);
  });

  return todosOsAlertas.slice(0, 10);
}

module.exports = {
  getJson,
  getProcessos,
  getKpisMensais,
  getTodosAlertas
}