// DASHBOARDMODEL.JS -> arquivo que monta e executa as queries SQL necessárias para alimentar a tela


var database = require("../database/config");

// function listarHospitais(idEmpresa) 
// lista só os hospitais com terminais cadastrados, por meio de um INNER JOIN entre hospital e equipamento

function listarHospitais(idEmpresa) {
    var instrucaoSql = `
        SELECT DISTINCT
            h.id,
            h.nome
        FROM hospital h
        INNER JOIN equipamento e ON e.fk_hospital = h.id
        WHERE e.fk_empresa = ${Number(idEmpresa)}
        ORDER BY h.nome;
    `;

    console.log("Executando a instrução SQL: \n" + instrucaoSql);

    return database.executar(instrucaoSql);
}

// function buscarMetaSla(idEmpresa)
// busca as metas de SLA do tipo MTTR por meio de um join entre SLA_CONTRATO E SLA_REGRA

function buscarMetaSla(idEmpresa) {
    var instrucaoSql = `
        SELECT sr.limite
        FROM sla_regra sr
        INNER JOIN sla_contrato sc ON sc.id = sr.fk_contrato
        WHERE sc.fk_empresa = ${Number(idEmpresa)}
          AND sr.tipo = 'MTTR';
    `;

    console.log("Executando a instrução SQL: \n" + instrucaoSql);

    return database.executar(instrucaoSql);
}

// function buscarLimiteAlertas(idEmpresa) 
// busca o limite de alerta de cada hospital por meio do mesmo JOIN, só que do tipo "LIMITE_ALERTAS"

function buscarLimiteAlertas(idEmpresa) {
    var instrucaoSql = `
        SELECT sr.limite
        FROM sla_regra sr
        INNER JOIN sla_contrato sc ON sc.id = sr.fk_contrato
        WHERE sc.fk_empresa = ${Number(idEmpresa)}
          AND sr.tipo = 'LIMITE_ALERTAS';
    `;

    console.log("Executando a instrução SQL: \n" + instrucaoSql);

    return database.executar(instrucaoSql);
}

module.exports = {
    listarHospitais,
    buscarMetaSla,
    buscarLimiteAlertas
};
