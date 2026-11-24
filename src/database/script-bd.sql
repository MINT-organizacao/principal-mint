CREATE DATABASE IF NOT EXISTS db_mint;
USE db_mint;

CREATE TABLE IF NOT EXISTS empresa (
    id INT AUTO_INCREMENT PRIMARY KEY,
    razao_social VARCHAR(200) NOT NULL,
    cnpj CHAR(14) NOT NULL,
    CONSTRAINT uk_cnpj UNIQUE (cnpj)
);

CREATE TABLE IF NOT EXISTS usuario (
    id INT AUTO_INCREMENT PRIMARY KEY,
    nome VARCHAR(40) NOT NULL,
    email VARCHAR(100) NOT NULL UNIQUE,
    senha VARCHAR(255) NOT NULL,
    cargo VARCHAR(20) NOT NULL DEFAULT 'Gestor',
    fk_empresa INT NOT NULL,
    CONSTRAINT fk_usuario_empresa
        FOREIGN KEY (fk_empresa)
        REFERENCES empresa(id)
        ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS endereco (
    id INT AUTO_INCREMENT PRIMARY KEY,
    cep CHAR(8) NOT NULL,
    logradouro VARCHAR(100) NOT NULL,
    numero INT NOT NULL,
    complemento VARCHAR(100),
    estado CHAR(2) NOT NULL,
    municipio VARCHAR(50) NOT NULL
);

CREATE TABLE IF NOT EXISTS hospital (
    id INT AUTO_INCREMENT PRIMARY KEY,
    nome VARCHAR(45),
    fk_endereco INT NOT NULL,
    data_cadastro DATE DEFAULT (CURRENT_DATE),
    CONSTRAINT fk_hospital_endereco
        FOREIGN KEY (fk_endereco)
        REFERENCES endereco(id)
);

CREATE TABLE IF NOT EXISTS equipamento (
    id INT AUTO_INCREMENT PRIMARY KEY,
    fk_empresa INT NOT NULL,
    mac_address VARCHAR(17) NOT NULL UNIQUE,
    status_conexao VARCHAR(20) DEFAULT 'Offline',

    fk_hospital INT NOT NULL,
    CONSTRAINT fk_equipamento_empresa
        FOREIGN KEY (fk_empresa)
        REFERENCES empresa(id),
    CONSTRAINT fk_equipamento_hospital
        FOREIGN KEY (fk_hospital)
        REFERENCES hospital(id)
);

CREATE TABLE IF NOT EXISTS componente_monitorado (
    id INT AUTO_INCREMENT PRIMARY KEY,
    nome VARCHAR(200) NOT NULL,
    tipo_valor VARCHAR(200) NOT NULL,
    biblioteca VARCHAR(200) NOT NULL,
    comando VARCHAR(500) NOT NULL,
    identificador VARCHAR(100) NOT NULL UNIQUE
);

CREATE TABLE IF NOT EXISTS equip_comp (
    id INT AUTO_INCREMENT PRIMARY KEY,
    fk_equipamento INT NOT NULL,
    fk_componente INT NOT NULL,
    
    limite_min DECIMAL(10,2),
    limite_max DECIMAL(10,2) NOT NULL,
    situacao VARCHAR(100) DEFAULT 'ativo',
    CONSTRAINT fk_equip_comp_equipamento
        FOREIGN KEY (fk_equipamento)
        REFERENCES equipamento(id),
    CONSTRAINT fk_equip_comp_componente
        FOREIGN KEY (fk_componente)
        REFERENCES componente_monitorado(id),
    CONSTRAINT uk_equipamento_componente
        UNIQUE (fk_equipamento, fk_componente)
);

INSERT INTO empresa (razao_social, cnpj)
VALUES
('VMI Médica', '00000000000001');

INSERT INTO usuario (nome, email, senha, cargo, fk_empresa)
VALUES
('Helena Costa', 'helena.gestor@empresa.com', 'Gest@1234', 'Gestor', 1),
('Luiza Macedo', 'luiza.tec@gmail.com', 'Tec@1234', 'Técnico', 1);

INSERT INTO endereco (
    cep, logradouro, numero, complemento, estado, municipio
)
VALUES
('01001000', 'Praça da Sé', 100, 'Bloco A', 'SP', 'São Paulo');

INSERT INTO hospital (nome, fk_endereco)
VALUES
('Hospital Santa Marcelina', 1);

INSERT INTO equipamento (
    fk_empresa, mac_address, status_conexao, situacao, fk_hospital
)
VALUES
(1, 'EC:91:61:8C:2F:07', 'Online', 'Normal', 1);

INSERT INTO componente_monitorado (nome, tipo_valor) VALUES
('CPU usada', '%'),
('CPU frequencia', 'GHz'),
('Processos CPU', 'processos'),
('RAM usada', '%'),
('Disco usado', '%'),
('Bytes recebidos', 'bytes'),
('Bytes enviados', 'bytes'),
('Erros saida', 'erros'),
('Erros entrada', 'erros'),
('Pacotes descartados', 'pacotes');
