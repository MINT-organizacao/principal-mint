var database = require("../database/config")

function buscarEmpresaPorCodigo(id) {
    let instrucaoSql = `select * from empresa where id = ${id};`
        
    console.log("Executando a instrução SQL: \n" + instrucaoSql);
    return database.executar(instrucaoSql);
}


module.exports = {
    buscarEmpresaPorCodigo
};