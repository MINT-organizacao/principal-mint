var database = require("../database/config");

function cadastrar(fk_equipamento, fk_componente, limite_minimo, limite_maximo) {

    console.log(
        "Cadastrando componente:",
        fk_equipamento,
        fk_componente,
        limite_minimo,
        limite_maximo
    );

    var instrucaoSql = `
        INSERT INTO equip_comp (
        fk_equipamento,
        fk_componente,
        limite_min,
        limite_max,
        situacao
    )
    VALUES (
        ${Number(fk_equipamento)},
        ${Number(fk_componente)},
        ${Number(limite_maximo)},
        ${Number(limite_minimo)},
        ${Number(limite_maximo)},
        1
    )
    ON DUPLICATE KEY UPDATE
        limite = VALUES(limite),
        limite_min = VALUES(limite_minimo),
        limite_max = VALUES(limite_maximo),
        situacao = 1;
`;

    console.log("Executando SQL:\n" + instrucaoSql);

    return database.executar(instrucaoSql);
}

function listar() {
    var instrucaoSql = `
        SELECT
            ec.id,
            ec.fk_equipamento,
            ec.fk_componente,
            cm.nome AS nome_componente,
            cm.tipo_valor,
            ec.limite_min,
            ec.limite_max,
            ec.situacao
        FROM equip_comp ec
        INNER JOIN componente_monitorado cm
            ON ec.fk_componente = cm.id;
    `;

    return database.executar(instrucaoSql);
}

function deletar(id) {

    console.log("Excluindo componentes do equipamento:", id);

    var instrucaoSql = `
        DELETE FROM equip_comp
        WHERE fk_equipamento = ${Number(id)};
    `;

    console.log("Executando SQL:\n" + instrucaoSql);

    return database.executar(instrucaoSql);
}


function salvar(idTerminal, componentes) {

    let id = Number(idTerminal);

    return database.executar(
        `DELETE FROM equip_comp WHERE fk_equipamento = ${id};`
    ).then(function () {

        if (componentes.length === 0) {
            return;
        }

        var valores = componentes.map(function (c) {
            return `(
                ${id}, 
                ${Number(c.fk_componente)}, 
                ${Number(c.limite_min)}, 
                ${Number(c.limite_max)},
                'ativo'
            )`;
        }).join(",");

        return database.executar(`
            INSERT INTO equip_comp (
                fk_equipamento, 
                fk_componente,
                limite_min, 
                limite_max,
                situacao
            )
            VALUES ${valores};
        `);
    });
}

function buscarComponentesPorTerminal(fk_equipamento){
    var instrucaoSql = `select cm.nome, cm.identificador from equip_comp ec join componente_monitorado cm on
fk_componente = cm.id where cm.nome NOT IN ('Uptime', 'Disco total', 'Memoria total', 'Disco disponivel', 
'Memoria disponivel', 'Pacotes descartados', 'Erros entrada', 'Erros saida', 'Quantidade de nucleos',
 'Bytes enviados', 'Bytes recebidos', 'Processos CPU', 'Disco utilizado') AND ec.fk_equipamento = ${fk_equipamento};`
 
 return database.executar(instrucaoSql);
}


module.exports = {
    cadastrar,
    listar,
    deletar,
    salvar,
    buscarComponentesPorTerminal
};