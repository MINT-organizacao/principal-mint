var database = require("../database/config")

function cadastrar(cep, logradouro, numero, complemento, estado, municipio){
    console.log("ACESSEI O USUARIO MODEL \n \n\t\t >> Se aqui der erro de 'Error: connect ECONNREFUSED',\n \t\t >> verifique suas credenciais de acesso ao banco\n \t\t >> e se o servidor de seu BD está rodando corretamente. \n\n function cadastrar():", cep, logradouro, numero, complemento, estado, municipio);

    var instrucaoSql = `
    INSERT INTO endereco (cep, logradouro, numero, complemento, estado, municipio) 
    VALUES ('${cep}', '${logradouro}', ${numero}, '${complemento}', '${estado}', '${municipio}')`
     console.log("Executando a instrução SQL: \n" + instrucaoSql);

    return database.executar(instrucaoSql);
    
}

function listar() {
    console.log("function listar():");
    var instrucaoSql = `SELECT * FROM endereco;
    `;

    console.log("Executando a instrução SQL: \n" + instrucaoSql);

    return database.executar(instrucaoSql);
}


function deletar(id){
    console.log("ACESSEI O USUARIO MODEL \n \n\t\t >> Se aqui der erro de 'Error: connect ECONNREFUSED',\n \t\t >> verifique suas credenciais de acesso ao banco\n \t\t >> e se o servidor de seu BD está rodando corretamente. \n\n function deletar():", id);

    var instrucaoSql = `
        DELETE FROM endereco
        WHERE id = '${id}';
    `;
    console.log("Executando a instrução SQL: \n" + instrucaoSql);
    return database.executar(instrucaoSql);

}

function atualizar(id, cep, logradouro, numero, complemento, estado, municipio){
    console.log("function atualizar():", id, cep, logradouro, numero, complemento, estado, municipio);

    var instrucaoSql = `
        UPDATE endereco
        SET cep = '${cep}', logradouro = '${logradouro}', numero = ${numero},
            complemento = '${complemento}', estado = '${estado}', municipio = '${municipio}'
        WHERE id = ${id};
    `;
    console.log("Executando a instrução SQL: \n" + instrucaoSql);
    return database.executar(instrucaoSql);
}

module.exports = {
    cadastrar,
    listar,
    atualizar,
    deletar
}