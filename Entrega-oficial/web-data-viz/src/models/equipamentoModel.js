var database = require("../database/config")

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
    var instrucaoSql = `SELECT * FROM equipamento;
    `;

    console.log("Executando a instrução SQL: \n" + instrucaoSql);

    return database.executar(instrucaoSql);
}


function deletar(id){
    console.log("ACESSEI O USUARIO MODEL \n \n\t\t >> Se aqui der erro de 'Error: connect ECONNREFUSED',\n \t\t >> verifique suas credenciais de acesso ao banco\n \t\t >> e se o servidor de seu BD está rodando corretamente. \n\n function deletar():", id);

    var instrucaoSql = `
        DELETE FROM equipamento
        WHERE id = '${id}';
    `;
    console.log("Executando a instrução SQL: \n" + instrucaoSql);
    return database.executar(instrucaoSql);

}

module.exports = {
    cadastrar,
    listar,
    deletar
}