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

-- ---------------------------------------------------------------------
-- Catálogo de componentes e preços de mercado
-- O preço é preenchido 1x por dia pelo collectors/preco_collector.py (SerpApi)
-- e lido pelo silver_to_gold_finan.py. Preço NULL = ainda não consultado.
-- ---------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS catalogo_componente (
    id INT AUTO_INCREMENT PRIMARY KEY,
    configuracao ENUM('essencial', 'plus', 'expansao') NOT NULL,
    categoria ENUM('CPU', 'RAM', 'Armazenamento', 'GPU') NOT NULL,
    nome VARCHAR(100) NOT NULL,
    termo_busca VARCHAR(150) NOT NULL,             -- texto enviado para a API
    capacidade DECIMAL(10,2) NULL,                 -- GB (RAM e armazenamento) ou threads (CPU)
    preco_minimo_aceito DECIMAL(10,2) NOT NULL,    -- descarta anúncios de acessórios e peças usadas
    preco DECIMAL(10,2) NULL,
    loja VARCHAR(100) NULL,
    link VARCHAR(500) NULL,
    consultado_em DATETIME NULL,
    CONSTRAINT uk_catalogo_item UNIQUE (configuracao, nome)
);

INSERT IGNORE INTO catalogo_componente (configuracao, categoria, nome, termo_busca, capacidade, preco_minimo_aceito) VALUES
-- Apolo D Essencial (demanda leve)
('essencial', 'CPU', 'i5-14400', 'processador intel core i5-14400', 16, 300),
('essencial', 'RAM', 'Memória 16 GB DDR5', 'memoria ddr5 16gb', 16, 150),
('essencial', 'Armazenamento', 'SSD 512 GB NVMe', 'ssd nvme 512gb', 512, 150),
('essencial', 'Armazenamento', 'HDD 2 TB', 'hd 2tb sata', 2048, 150),
('essencial', 'GPU', 'RTX 3060 12 GB', 'placa de video rtx 3060 12gb', NULL, 300),
-- Apolo D Plus (demanda alta)
('plus', 'CPU', 'i7-13700', 'processador intel core i7-13700', 24, 300),
('plus', 'RAM', 'Memória 32 GB DDR5', 'memoria ddr5 32gb', 32, 150),
('plus', 'Armazenamento', 'SSD 512 GB NVMe', 'ssd nvme 512gb', 512, 150),
('plus', 'Armazenamento', 'HDD 2 TB', 'hd 2tb sata', 2048, 150),
('plus', 'GPU', 'RTX 3060 12 GB', 'placa de video rtx 3060 12gb', NULL, 300),
-- Expansões (compras previstas pela regressão)
('expansao', 'RAM', 'Memória 16 GB DDR5', 'memoria ddr5 16gb', 16, 150),
('expansao', 'Armazenamento', 'HDD 2 TB', 'hd 2tb sata', 2048, 150);
