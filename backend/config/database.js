const mysql = require('mysql2/promise');
require('dotenv').config();

const dbConfig = {
    host: process.env.DB_HOST || 'localhost',
    user: process.env.DB_USER || 'root',
    password: process.env.DB_PASSWORD || '',
    database: process.env.DB_NAME || 'sistema_militar',
    charset: process.env.DB_CHARSET || 'utf8mb4'
};

let connection;

async function connectDB() {
    try {
        connection = await mysql.createConnection(dbConfig);
        console.log('✅ Conectado ao MySQL');
        
        // Criar tabelas se não existirem
        await createTables();
        return connection;
    } catch (error) {
        console.error('❌ Erro ao conectar MySQL:', error);
        console.error('Configuração:', dbConfig);
        process.exit(1);
    }
}

async function createTables() {
    const tables = [
        `CREATE TABLE IF NOT EXISTS usuarios (
            id INT PRIMARY KEY AUTO_INCREMENT,
            username VARCHAR(50) UNIQUE NOT NULL,
            password_hash VARCHAR(255) NOT NULL,
            nivel_acesso ENUM('administrador', 'supervisor', 'operador') NOT NULL,
            ultimo_login DATETIME NULL,
            status ENUM('ativo', 'inativo') DEFAULT 'ativo'
        )`,
        `CREATE TABLE IF NOT EXISTS militares (
            id INT PRIMARY KEY AUTO_INCREMENT,
            nome_completo VARCHAR(255) NOT NULL,
            identificacao_militar VARCHAR(50) UNIQUE NOT NULL,
            patente VARCHAR(50) NOT NULL,
            unidade VARCHAR(100) NOT NULL,
            foto_url VARCHAR(255) NULL,
            qr_code_data VARCHAR(255) UNIQUE NOT NULL,
            data_cadastro DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
            status ENUM('ativo', 'inativo') DEFAULT 'ativo'
        )`,
        `CREATE TABLE IF NOT EXISTS registros (
            id INT PRIMARY KEY AUTO_INCREMENT,
            militar_id INT NOT NULL,
            tipo_movimento ENUM('entrada', 'saida') NOT NULL,
            data_hora DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
            operador_id INT NOT NULL,
            dispositivo_utilizado VARCHAR(100) NOT NULL,
            localizacao VARCHAR(255) NULL,
            FOREIGN KEY (militar_id) REFERENCES militares(id),
            FOREIGN KEY (operador_id) REFERENCES usuarios(id)
        )`,
        `INSERT IGNORE INTO usuarios (username, password_hash, nivel_acesso) 
         VALUES ('admin', 'password', 'administrador')`
    ];

    try {
        for (const sql of tables) {
            await connection.execute(sql);
        }
        console.log('✅ Tabelas criadas/verificadas');
    } catch (error) {
        console.error('❌ Erro ao criar tabelas:', error.message);
        throw error;
    }
}

function getConnection() {
    if (!connection) {
        throw new Error('Banco de dados não conectado. Execute connectDB() primeiro.');
    }
    return connection;
}

module.exports = { connectDB, getConnection };