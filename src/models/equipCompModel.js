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
        limite,
        limite_minimo,
        limite_maximo,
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
        limite_minimo = VALUES(limite_minimo),
        limite_maximo = VALUES(limite_maximo),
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
            ec.limite,
            ec.limite_minimo,
            ec.limite_maximo,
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
            return `(${id}, ${Number(c.fk_componente)}, ${Number(c.limite_maximo)}, ${Number(c.limite_minimo)}, ${Number(c.limite_maximo)})`;
        }).join(",");

        return database.executar(`
            INSERT INTO equip_comp (fk_equipamento, fk_componente, limite, limite_minimo, limite_maximo)
            VALUES ${valores};
        `);
    });
}


module.exports = {
    cadastrar,
    listar,
    deletar,
    salvar
};