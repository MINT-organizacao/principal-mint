var database = require("../database/config")

function cadastrar(nome, fk_endereco){
    console.log("ACESSEI O USUARIO MODEL \n \n\t\t >> Se aqui der erro de 'Error: connect ECONNREFUSED',\n \t\t >> verifique suas credenciais de acesso ao banco\n \t\t >> e se o servidor de seu BD está rodando corretamente. \n\n function cadastrar():", nome, fk_endereco);

    var instrucaoSql = `
    INSERT INTO hospital (nome, fk_endereco) 
    VALUES ('${nome}', ${fk_endereco})`
     console.log("Executando a instrução SQL: \n" + instrucaoSql);

    return database.executar(instrucaoSql);
    
}

function listar() {
    console.log("function listar():");
    var instrucaoSql = `SELECT * FROM hospital;
    `;

    console.log("Executando a instrução SQL: \n" + instrucaoSql);

    return database.executar(instrucaoSql);
}

function buscarPorId(id){

    var instrucaoSql = `
        SELECT * FROM hospital
        WHERE id = '${id}';
    `;
    console.log("Executando a instrução SQL: \n" + instrucaoSql);
    return database.executar(instrucaoSql);

}


function deletar(id){
    console.log("ACESSEI O USUARIO MODEL \n \n\t\t >> Se aqui der erro de 'Error: connect ECONNREFUSED',\n \t\t >> verifique suas credenciais de acesso ao banco\n \t\t >> e se o servidor de seu BD está rodando corretamente. \n\n function deletar():", id);

    var instrucaoSql = `
        DELETE FROM hospital
        WHERE id = '${id}';
    `;
    console.log("Executando a instrução SQL: \n" + instrucaoSql);
    return database.executar(instrucaoSql);

}

function atualizar(id, nome){
    console.log("function atualizar():", id, nome);

    var instrucaoSql = `
        UPDATE hospital SET nome = '${nome}'
        WHERE id = ${id};
    `;
    console.log("Executando a instrução SQL: \n" + instrucaoSql);
    return database.executar(instrucaoSql);
}

module.exports = {
    cadastrar,
    listar,
    buscarPorId,
    atualizar,
    deletar
}