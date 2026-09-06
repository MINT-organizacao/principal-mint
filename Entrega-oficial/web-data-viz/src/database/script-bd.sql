CREATE DATABASE mintBD;
USE mintBD;

CREATE TABLE empresa(
	id INT PRIMARY KEY AUTO_INCREMENT,
    razao_social VARCHAR(200),
    codigo_ativacao VARCHAR(50),
	fk_matriz INT,
    CONSTRAINT chk_fk_matriz FOREIGN KEY (fk_matriz) REFERENCES empresa(id)
);

CREATE TABLE telefone(
	id INT PRIMARY KEY AUTO_INCREMENT,
    telefone CHAR(11),
    fk_empresa INT,
    CONSTRAINT chk_fk_empresa_tl FOREIGN KEY (fk_empresa) REFERENCES empresa(id)
);

CREATE TABLE endereco(
	id INT PRIMARY KEY AUTO_INCREMENT,
    fk_empresa INT,
    cep CHAR(8),
    logradouro VARCHAR(100),
    numero INT,
    complemento VARCHAR(100),
    estado CHAR(2),
    municipio VARCHAR(50),
    CONSTRAINT chk_fk_empresa_end FOREIGN KEY (fk_empresa) REFERENCES empresa(id)
);


CREATE TABLE usuario(
    id INT PRIMARY KEY AUTO_INCREMENT,
    nome VARCHAR(40),
    email VARCHAR(40),
    senha VARCHAR(255), 
    papel_usuario VARCHAR(20),
    fk_empresa INT,
    CONSTRAINT chk_fk_empresa_us FOREIGN KEY (fk_empresa) REFERENCES empresa(id)
);

CREATE TABLE equipamento(
    id INT PRIMARY KEY AUTO_INCREMENT,
    fk_empresa INT,
    mac_address VARCHAR(17) UNIQUE NOT NULL,
    nome_equipamento VARCHAR(100) NOT NULL,
    CONSTRAINT chk_fk_empresa_maq FOREIGN KEY (fk_empresa) REFERENCES empresa(id) ON DELETE CASCADE 
);

CREATE TABLE componente_monitorado(
	id INT PRIMARY KEY AUTO_INCREMENT,
	nome_comp VARCHAR(200),
    tipo_valor VARCHAR(200),
    parametro_lib VARCHAR(100)
);

CREATE TABLE equip_comp(
	id INT PRIMARY KEY AUTO_INCREMENT,
    fk_equipamento INT,
    fk_componente INT,
    limite_maximo DECIMAL(10,2),
    situacao VARCHAR(100) default 'ativo',
    
    CONSTRAINT chk_fk_equipamento_ec FOREIGN KEY (fk_equipamento) REFERENCES equipamento(id) ON DELETE CASCADE,
    CONSTRAINT chk_fk_componente_ec FOREIGN KEY (fk_componente) REFERENCES componente_monitorado(id) ON DELETE CASCADE,
    CONSTRAINT chk_situacao_ec CHECK (situacao in ('ativo','inativo'))
);


-- 1. Empresas (Matriz e Filial)
INSERT INTO empresa (razao_social, codigo_ativacao, fk_matriz) VALUES 
('Tech Solutions Matriz LTDA', 'ACT-123456', NULL),
('Tech Solutions Filial SP LTDA', 'ACT-789012', 1);

-- 2. Telefones
INSERT INTO telefone (telefone, fk_empresa) VALUES 
('11987654321', 1),
('11912345678', 2);

-- 3. Endereços
INSERT INTO endereco (fk_empresa, cep, logradouro, numero, complemento, estado, municipio) VALUES 
(1, '01001000', 'Praça da Sé', 100, 'Bloco A', 'SP', 'São Paulo'),
(2, '02002000', 'Avenida Paulista', 1500, 'Conjunto 42', 'SP', 'São Paulo');

-- 4. Usuários
INSERT INTO usuario (nome, email, senha, papel_usuario, fk_empresa) VALUES 
('Ancelmo', 'ancelmo@gmail.com', 'urubu100', 'admin', 1),
('Victor', 'victor@gmail.com', 'urubu100', 'operador', 2);

-- 5. Equipamentos
INSERT INTO equipamento (fk_empresa, mac_address, nome_equipamento) VALUES 
(1, '00:1A:43:12:3A:B)', 'Xray01'),
(1, '00:1W:43:12:3A:B)', 'Xray02'),
(1, '00:1V:43:12:3A:B)', 'Xray03'),
(2, '00:1S:43:12:3A:B)', 'Xray04');

-- 6. Componentes Monitorados
INSERT INTO componente_monitorado (nome_comp, tipo_valor, parametro_lib) VALUES 
('CPU', 'porcentagem', 'cpu_usage'),
('RAM', 'porcentagem', 'ram_usage'),
('Disco', 'Gigabyte', 'temp_celsius');

-- 7. Associação Equipamento x Componente (equip_comp)
INSERT INTO equip_comp (fk_equipamento, fk_componente, limite_maximo, situacao) VALUES 
(1, 1, 85.50, 'ativo'),
(1, 2, 85.50, 'ativo'),
(2, 1, 85.50, 'inativo'),
(2, 2, 85.50, 'inativo'),
(3, 1, 85.50, 'ativo'),
(4, 1, 85.50, 'ativo');
    
DELIMITER $$

CREATE TRIGGER insert_equipamento
AFTER INSERT 
ON mintBD.equipamento FOR EACH ROW
BEGIN
    INSERT INTO equip_comp (fk_equipamento, fk_componente, limite_maximo, situacao)
    SELECT NEW.id, c.id, NULL, 'inativo' FROM componente_monitorado c;
END$$

DELIMITER ;


CREATE USER user_crud IDENTIFIED BY 'Sptech#2026';
GRANT INSERT, SELECT, UPDATE, DELETE ON mintDB.* TO user_crud;  
FLUSH PRIVILEGES;


