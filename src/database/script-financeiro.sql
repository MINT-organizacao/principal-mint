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
