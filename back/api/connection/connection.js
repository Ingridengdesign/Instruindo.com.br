const mysql = require('mysql');

// Configuração da conexão
const mysqlConnection = mysql.createConnection({
    host: '127.0.0.1',
    port: 3306,      
    user: 'etec',           
    password: 'etec',
    database: 'instruindo' 
});

// Conectar ao banco de dados
mysqlConnection.connect((err) => {
    if (err) {
        console.error('Erro ao conectar ao banco de dados:', err);
    } else {
        console.log('Conexão estabelecida com sucesso ao banco de dados MySQL');
    }
});

module.exports = mysqlConnection;
