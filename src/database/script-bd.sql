DROP DATABASE IF EXISTS db_mint;
CREATE DATABASE db_mint;
USE db_mint;
CREATE TABLE empresa (
id INT AUTO_INCREMENT PRIMARY KEY,
razao_social VARCHAR(200) NOT NULL,
cnpj CHAR(14) NOT NULL,
CONSTRAINT uk_cnpj UNIQUE (cnpj)
);
CREATE TABLE usuario (
id INT AUTO_INCREMENT PRIMARY KEY,
nome VARCHAR(40) NOT NULL,
email VARCHAR(100) NOT NULL UNIQUE,
senha VARCHAR(255) NOT NULL,
cargo VARCHAR(20) NOT NULL DEFAULT 'Gestor',
fk_empresa INT NOT NULL,
CONSTRAINT fk_usuario_empresa FOREIGN KEY (fk_empresa)
REFERENCES empresa(id) ON DELETE CASCADE
);
CREATE TABLE endereco (
id INT AUTO_INCREMENT PRIMARY KEY,
cep CHAR(8) NOT NULL,
logradouro VARCHAR(100) NOT NULL,
numero INT NOT NULL,
complemento VARCHAR(100),
estado CHAR(2) NOT NULL,
municipio VARCHAR(50) NOT NULL
);
CREATE TABLE hospital (
id INT AUTO_INCREMENT PRIMARY KEY,
nome VARCHAR(45),
fk_endereco INT NOT NULL,
data_cadastro DATE DEFAULT (CURRENT_DATE),
CONSTRAINT fk_hospital_endereco FOREIGN KEY (fk_endereco)
REFERENCES endereco(id)
);
CREATE TABLE equipamento (
id INT AUTO_INCREMENT PRIMARY KEY,
fk_empresa INT NOT NULL,
mac_address VARCHAR(17) NOT NULL UNIQUE,
status_conexao VARCHAR(20) DEFAULT 'Offline',
fk_hospital INT NOT NULL,
CONSTRAINT fk_equipamento_empresa FOREIGN KEY (fk_empresa)
REFERENCES empresa(id),
CONSTRAINT fk_equipamento_hospital FOREIGN KEY (fk_hospital)
REFERENCES hospital(id)
);
CREATE TABLE componente_monitorado (
id INT AUTO_INCREMENT PRIMARY KEY,
nome VARCHAR(200) NOT NULL,
tipo_valor VARCHAR(200) NOT NULL,
biblioteca VARCHAR(200) NOT NULL,
comando VARCHAR(500) NOT NULL,
identificador VARCHAR(100) NOT NULL UNIQUE
);
CREATE TABLE equip_comp (
id INT AUTO_INCREMENT PRIMARY KEY,
fk_equipamento INT NOT NULL,
fk_componente INT NOT NULL,
situacao VARCHAR(100) DEFAULT 'ativo',
limite_min DECIMAL(10,2),
limite_max DECIMAL(10,2) NOT NULL,
CONSTRAINT fk_equip_comp_equipamento FOREIGN KEY (fk_equipamento)
REFERENCES equipamento(id),
CONSTRAINT fk_equip_comp_componente FOREIGN KEY (fk_componente)
REFERENCES componente_monitorado(id),
CONSTRAINT uk_equipamento_componente UNIQUE (fk_equipamento, fk_componente)
);
CREATE TABLE sla_contrato (
id INT AUTO_INCREMENT PRIMARY KEY,
fk_empresa INT NOT NULL,
fk_hospital INT NOT NULL,
valor_contrato DECIMAL(12,2) NOT NULL,
data_inicio DATE NOT NULL,
data_fim DATE NOT NULL,
FOREIGN KEY (fk_empresa) REFERENCES empresa(id),
FOREIGN KEY (fk_hospital) REFERENCES hospital(id)
);
CREATE TABLE sla_regra (
id INT AUTO_INCREMENT PRIMARY KEY,
fk_contrato INT NOT NULL,
tipo VARCHAR(50) NOT NULL,
limite DECIMAL(10,2) NOT NULL,
unidade VARCHAR(20) NOT NULL,
multa_quebra DECIMAL(10,2) NOT NULL,
multa_hora DECIMAL(10,2) DEFAULT 0,
FOREIGN KEY (fk_contrato) REFERENCES sla_contrato(id)
);
INSERT INTO empresa (razao_social, cnpj) VALUES
('VMI Médica', '00000000000001');
INSERT INTO usuario (nome, email, senha, cargo, fk_empresa) VALUES
('Helena Costa', 'helena.gestor@empresa.com', 'Gest@1234', 'Gestor', 1),
('Luiza Macedo', 'luiza.tec@gmail.com', 'Tec@1234', 'Técnico', 1);
INSERT INTO endereco
(cep, logradouro, numero, complemento, estado, municipio) VALUES
('01001000', 'Praça da Sé', 100, 'Bloco A', 'SP', 'São Paulo'),
('01304001', 'Rua Augusta', 500, 'Centro', 'SP', 'São Paulo'),
('50010060', 'Rua do Hospício', 120, 'Boa Vista', 'PE', 'Recife'),
('69050010', 'Av. Djalma Batista', 800, 'Chapada', 'AM', 'Manaus');

INSERT INTO hospital (nome, fk_endereco) VALUES
('Hospital Santa Marcelina', 1),
('Hospital São Donato', 2),
('Hospital Barão de Lucena', 3),
('Hospital Regional Norte', 4);
INSERT INTO componente_monitorado
(nome, tipo_valor, biblioteca, comando, identificador) VALUES
('CPU usada', '%', 'psutil',
'lambda: psutil.cpu_percent()',
'cpu_usada_pct'),
('CPU frequencia', 'GHz', 'psutil',
'lambda: round(psutil.cpu_freq().current / 1000, 2)',
'frequencia_cpu_ghz'),
('Processos CPU', 'processos', 'psutil',
'lambda: len(psutil.pids())',
'processos_cpu'),
('RAM usada', '%', 'psutil',
'lambda: psutil.virtual_memory().percent',
'memoria_usada_pct'),
('Disco usado', '%', 'psutil',
'lambda: psutil.disk_usage("/").percent',
'disco_usado_pct'),
('Bytes recebidos', 'bytes', 'psutil',
'lambda: psutil.net_io_counters().bytes_recv',
'bytes_recebidos'),
('Bytes enviados', 'bytes', 'psutil',
'lambda: psutil.net_io_counters().bytes_sent',
'bytes_enviados'),
('Erros saida', 'erros', 'psutil',
'lambda: psutil.net_io_counters().errout',
'erros_saida'),
('Erros entrada', 'erros', 'psutil',
'lambda: psutil.net_io_counters().errin',
'erros_entrada'),
('Pacotes descartados', 'pacotes', 'psutil',
'lambda: psutil.net_io_counters().dropin + psutil.net_io_counters().dropout',
'pacotes_descartados'),
('Quantidade de nucleos', 'nucleos', 'psutil',
'lambda: psutil.cpu_count()',
'quantidade_nucleos'),
('Memoria total', 'GB', 'psutil',
'lambda: round(psutil.virtual_memory().total / 10243, 2)',
'memoria_total_gb'),
('Memoria disponivel', 'GB', 'psutil',
'lambda: round(psutil.virtual_memory().available / 10243, 2)',
'memoria_disponivel_gb'),
('Disco total', 'GB', 'psutil',
'lambda: round(psutil.disk_usage("/").total / 10243, 2)',
'disco_total_gb'),
('Disco utilizado', 'GB', 'psutil',
'lambda: round(psutil.disk_usage("/").used / 10243, 2)',
'disco_usado_gb'),
('Disco disponivel', 'GB', 'psutil',
'lambda: round(psutil.disk_usage("/").free / 10243, 2)',
'disco_disponivel_gb'),
('Uptime', 'segundos', 'psutil',
'lambda: round(time.time() - psutil.boot_time(), 2)',
'uptime');

-- Equipamentos com os MACs reais que aparecem nos chamados do Jira
-- A ordem dos inserts define os IDs: 1=São Donato, 2=Barão de Lucena, 3=Regional Norte
INSERT INTO equipamento (fk_empresa, mac_address, status_conexao, fk_hospital) VALUES
(1, 'E0:D5:5D:1C:F8:E5', 'Online', 2),
(1, '5C:62:8B:D9:69:02', 'Online', 3),
(1, 'EC:91:61:8C:2F:07', 'Online', 4);

INSERT INTO equip_comp
(fk_equipamento, fk_componente, limite_min, limite_max, situacao) VALUES
(1, 1, 0, 85.50, 'ativo'),
(1, 4, 0, 85.00, 'ativo'),
(1, 5, 0, 90.00, 'ativo'),
(1, 3, 0, 300, 'ativo');

SELECT cm.identificador, cm.comando
FROM componente_monitorado cm
JOIN equip_comp ec ON cm.id = ec.fk_componente
JOIN equipamento eq ON ec.fk_equipamento = eq.id
WHERE LOWER(eq.mac_address) = 'e0:d5:5d:1c:f8:e5'
AND ec.situacao = 'ativo'
AND eq.fk_empresa = 1;
-- Componentes do Barão de Lucena (equipamento 2) e do Regional Norte (equipamento 3)
INSERT INTO equip_comp (fk_equipamento, fk_componente, limite_min, limite_max, situacao) VALUES
(2, 1, 0, 85.50, 'ativo'), (2, 4, 0, 85.00, 'ativo'), (2, 5, 0, 90.00, 'ativo'),
(3, 1, 0, 85.50, 'ativo'), (3, 4, 0, 85.00, 'ativo');

INSERT INTO sla_contrato (fk_empresa, fk_hospital, valor_contrato, data_inicio, data_fim) VALUES
(1, 1, 150000.00, '2026-01-01', '2026-12-31'),
(1, 2, 220000.00, '2026-01-01', '2026-12-31'),
(1, 3, 180000.00, '2026-01-01', '2026-12-31'),
(1, 4, 120000.00, '2026-01-01', '2026-12-31');

INSERT INTO sla_regra (fk_contrato, tipo, limite, unidade, multa_quebra, multa_hora) VALUES
(1, 'MTTR', 90, 'min', 500.00, 100.00),
(2, 'MTTR', 90, 'min', 500.00, 100.00),
(3, 'MTTR', 90, 'min', 500.00, 100.00),
(4, 'MTTR', 90, 'min', 500.00, 100.00),
(1, 'LIMITE_ALERTAS', 10, 'alertas/mês', 0, 0),
(2, 'LIMITE_ALERTAS', 10, 'alertas/mês', 0, 0),
(3, 'LIMITE_ALERTAS', 10, 'alertas/mês', 0, 0),
(4, 'LIMITE_ALERTAS', 10, 'alertas/mês', 0, 0);
