var database = require("../database/config")

function cadastrar(fk_equipamento, fk_componente, limite){
    console.log("ACESSEI O USUARIO MODEL \n \n\t\t >> Se aqui der erro de 'Error: connect ECONNREFUSED',\n \t\t >> verifique suas credenciais de acesso ao banco\n \t\t >> e se o servidor de seu BD está rodando corretamente. \n\n function cadastrar():", fk_equipamento, fk_componente, limite);

    var instrucaoSql = `
    INSERT INTO equip_comp (fk_equipamento, fk_componente, limite) 
    VALUES (${fk_equipamento}, ${fk_componente}, ${limite})`
     console.log("Executando a instrução SQL: \n" + instrucaoSql);

    return database.executar(instrucaoSql);
    
}

function listar() {
    console.log("function listar():");
    var instrucaoSql = `SELECT * FROM equip_comp;
    `;

    console.log("Executando a instrução SQL: \n" + instrucaoSql);

    return database.executar(instrucaoSql);
}


function deletar(id){
    console.log("ACESSEI O USUARIO MODEL \n \n\t\t >> Se aqui der erro de 'Error: connect ECONNREFUSED',\n \t\t >> verifique suas credenciais de acesso ao banco\n \t\t >> e se o servidor de seu BD está rodando corretamente. \n\n function deletar():", id);

    var instrucaoSql = `
        DELETE FROM equip_comp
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