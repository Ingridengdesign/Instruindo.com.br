const express = require('express');
const app = express();


const port = 3000; // Defina a porta que deseja utilizar

app.listen(port, () => {
  console.log(`Servidor rodando na porta ${port}`);
});


app.post('/login', (req, res) => {
    const { username, password } = req.body;
  
    // Aqui você pode adicionar a lógica de autenticação
    // Exemplo simples: verificar se o usuário e a senha correspondem a um usuário válido
    if (username === 'admin' && password === 'password') {
      // Autenticação bem-sucedida
      res.status(200).json({ message: 'Autenticação bem-sucedida' });
    } else {
      // Credenciais inválidas
      res.status(401).json({ message: 'Credenciais inválidas' });
    }
  });

  
//conexão banco de dados

const mysql = require('mysql');

// Configuração da conexão
const connection = mysql.createConnection({
  host: '127.0.0.1',
  port: 3306,      // Host do MySQL
  user: 'etec',           // Usuário do MySQL
  password: 'etec',   // Senha do MySQL
  database: 'instruindo'    // Nome do banco de dados
});

// Conectar ao banco de dados
connection.connect((err) => {
  if (err) {
    console.error('Erro ao conectar ao banco de dados:', err);
  } else {
    console.log('Conexão estabelecida com sucesso ao banco de dados MySQL');
  }
});
