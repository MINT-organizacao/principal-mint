var database = require("../database/config")
var equipCompModel = require("./equipCompModel");

function cadastrar(fk_empresa, mac_address, fk_hospital){
    console.log("ACESSEI O USUARIO MODEL \n \n\t\t >> Se aqui der erro de 'Error: connect ECONNREFUSED',\n \t\t >> verifique suas credenciais de acesso ao banco\n \t\t >> e se o servidor de seu BD está rodando corretamente. \n\n function cadastrar():", fk_empresa, mac_address, fk_hospital);

    var instrucaoSql = `
    INSERT INTO equipamento (fk_empresa, mac_address, fk_hospital) 
    VALUES (${fk_empresa}, '${mac_address}', '${fk_hospital}')`
     console.log("Executando a instrução SQL: \n" + instrucaoSql);

    return database.executar(instrucaoSql);
    
}

function listar() {
    console.log("function listar():");
            var instrucaoSql = `SELECT 
                    equipamento.id,
                    equipamento.mac_address,
                    equipamento.status_conexao,
                    equipamento.fk_hospital,
                    hospital.nome AS nome_hospital
            FROM equipamento INNER JOIN hospital ON equipamento.fk_hospital = hospital.id;
    `;

    console.log("Executando a instrução SQL: \n" + instrucaoSql);

    return database.executar(instrucaoSql);
}


function deletar(id) {
    console.log("Excluindo equipamento:", id);

    return equipCompModel.deletar(id)
        .then(function () {

            var instrucaoSql = `
                DELETE FROM equipamento
                WHERE id = '${id}';
            `;

            console.log("Executando a instrução SQL: \n" + instrucaoSql);

            return database.executar(instrucaoSql);
        });
}

function atualizarStatus(id, status_conexao) {
    console.log("Atualizando status do equipamento:", id, status_conexao);

    var instrucaoSql = `
        UPDATE equipamento
        SET status_conexao = '${status_conexao}'
        WHERE id = ${id};
    `;

    console.log("Executando a instrução SQL: \n" + instrucaoSql);

    return database.executar(instrucaoSql);
}

function buscarTerminais(fk_empresa, fk_hospital){
    console.log("Buscando os terminais do hospital: ", fk_hospital);

    var instrucaoSql = `
        SELECT mac_address, id FROM equipamento WHERE fk_hospital = ${fk_hospital} AND fk_empresa = ${fk_empresa};
    `
    return database.executar(instrucaoSql);
}

module.exports = {
    cadastrar,
    listar,
    deletar,
    atualizarStatus,
    buscarTerminais
}