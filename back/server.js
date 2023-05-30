const http = require('http');
const app = require('./app');

const port = 3000; 

const server = http.createServer(app);

server.listen(port, () => {
    console.log(`Servidor rodando na porta ${port}`);
});




// const jwt = require('jsonwebtoken');

// // Função para gerar um token JWT
// function generateToken(userId) {
//   const payload = {
//     userId: userId
//   };

//   const options = {
//     expiresIn: '1h' 
//   };

//   const secretKey = 'chaveteste'; 

//   return jwt.sign(payload, secretKey, options);
// }


// function verifyToken(token) {
//   const secretKey = 'chaveteste';

//   try {
//     const decoded = jwt.verify(token, secretKey);
//     return decoded;
//   } catch (error) {
//     console.error('Erro ao verificar o token:', error);
//     return null;
//   }
// }







// app.post('/login', (req, res) => {
//     const { email, senha } = req.body;
  
//     // Consulta para verificar se as credenciais correspondem a um usuário no banco de dados
//     const query = 'SELECT * FROM usuario WHERE email = ? AND senha = ?';
//     connection.query(query, [email, senha], (err, results) => {
//       if (err) {
//         console.error('Erro ao executar a consulta:', err);
//         res.status(500).json({ message: 'Erro ao realizar a autenticação' });
//       } else {
//         if (results.length > 0) {
//           const userId = results[0].id;
  
//           // Autenticação bem-sucedida, gera o token JWT
//           const token = generateToken(userId);
  
//           // Retorna o token JWT como resposta
//           res.status(200).json({ token: token });
//         } else {
//           // Credenciais inválidas
//           res.status(401).json({ message: 'Credenciais inválidas' });
//         }
//       }
//     });
//   });
  
  

 



  