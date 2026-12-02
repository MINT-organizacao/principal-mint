-- =====================================================================
-- MINT — Visão Financeira (persona Ricardo Fontes)
-- Rodar DEPOIS do script-bd.sql. Pode rodar mais de uma vez.
-- =====================================================================
USE db_mint;

-- ---------------------------------------------------------------------
-- Simulação: 6 terminais fictícios (MACs 02:00:00:00:00:0X)
-- 3 no Hospital Santa Marcelina e 3 no Hospital São Donato
-- ---------------------------------------------------------------------
INSERT INTO hospital (nome, fk_endereco)
SELECT 'Hospital São Donato', 1
WHERE NOT EXISTS (SELECT 1 FROM hospital WHERE nome = 'Hospital São Donato');

INSERT INTO equipamento (fk_empresa, mac_address, status_conexao, fk_hospital)
SELECT 1, simulados.mac, 'Online', h.id
FROM (
    SELECT '02:00:00:00:00:01' AS mac, 'Hospital Santa Marcelina' AS hospital UNION ALL
    SELECT '02:00:00:00:00:02', 'Hospital Santa Marcelina' UNION ALL
    SELECT '02:00:00:00:00:03', 'Hospital Santa Marcelina' UNION ALL
    SELECT '02:00:00:00:00:04', 'Hospital São Donato' UNION ALL
    SELECT '02:00:00:00:00:05', 'Hospital São Donato' UNION ALL
    SELECT '02:00:00:00:00:06', 'Hospital São Donato'
) AS simulados
JOIN hospital h ON h.nome = simulados.hospital
WHERE NOT EXISTS (SELECT 1 FROM equipamento e WHERE e.mac_address = simulados.mac);

-- ---------------------------------------------------------------------
-- Capacidade instalada dos terminais (usada no cálculo da capacidade ociosa)
-- Os componentes quantidade_nucleos, memoria_total_gb e disco_total_gb já existem
-- no script-bd.sql; aqui só corrigimos a conversão para GB (era / 10243, o certo
-- é / 1024**3) e ligamos os três aos terminais reais.
-- limite_max alto: capacidade não é métrica de alerta e não deve abrir chamado.
-- ---------------------------------------------------------------------
UPDATE componente_monitorado
SET comando = 'lambda: round(psutil.virtual_memory().total / 1024**3, 2)'
WHERE identificador = 'memoria_total_gb';

UPDATE componente_monitorado
SET comando = 'lambda: round(psutil.disk_usage("/").total / 1024**3, 2)'
WHERE identificador = 'disco_total_gb';

INSERT INTO equip_comp (fk_equipamento, fk_componente, limite_min, limite_max, situacao)
SELECT e.id, c.id, 0, 999999, 'ativo'
FROM equipamento e
JOIN componente_monitorado c ON c.identificador IN ('quantidade_nucleos', 'memoria_total_gb', 'disco_total_gb')
WHERE e.mac_address NOT LIKE '02:00:00:00:00:%'
AND NOT EXISTS (
    SELECT 1 FROM equip_comp ec WHERE ec.fk_equipamento = e.id AND ec.fk_componente = c.id
);
