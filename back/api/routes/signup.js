const express = require('express');
const router = express.Router();

const mysqlConnection = require('../connection/connection');

router.post('/', (req, res) => {
  console.log('Rota /signup acionada');

  const formData = req.body;

  console.log('req.body', req.body);

  console.log(formData);

  mysqlConnection.query('INSERT INTO usuarios (nome, data_nascimento, email, senha, tipo_usuario, escolaridade) VALUES (?, ?, ?, ?, ?, ?)',
    [formData.name, formData.birthDate, formData.email, formData.password, formData.userType, formData.educationLevel],
    (err, result) => {
      if (err) {
        console.log('Erro ao salvar os dados:', err);
        res.status(500).json({ error: 'Erro ao salvar os dados no banco de dados.' });
      } else {
        console.log('Dados salvos com sucesso!');
        res.status(200).json({ message: 'Dados salvos com sucesso!' });
      }
    });
});




module.exports = router;