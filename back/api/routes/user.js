const express = require('express');
const router = express.Router();

const mysqlConnection = require('../connection/connection');

const jwt = require('jsonwebtoken');

router.get('/', (req, res) => {
  mysqlConnection.query('SELECT * FROM usuarios', (err, rows, fields) => {
    if (!err) {
      res.json(rows);
    } else {
      console.log(err);
      res.status(500).json({ error: 'Erro ao consultar usuários' });
    }
  });
});

router.post('/login', (req, res) => {
  const { email, senha } = req.body;
  mysqlConnection.query(
    'SELECT email, senha FROM usuarios WHERE email = ? AND senha = ?',
    [email, senha],
    (err, rows, fields) => {
      if (!err) {
        if (rows.length > 0) {
          const token = jwt.sign({ email: rows[0].email }, 'chavesecreta');
          res.json({ token });
        } else {
          res.status(401).json({ error: 'Email ou senha inválidos' });
        }
      } else {
        console.log(err);
        res.status(500).json({ error: 'Erro ao realizar a autenticação' });
      }
    }
  );
});

router.post('/test', verifyToken, (req, res) => {
  console.log(req.data);
  res.json('Teste');
});

function verifyToken(req, res, next) {
  if (!req.headers.authorization) {
    return res.status(401).json({ error: 'Não autorizado' });
  }

  const token = req.headers.authorization.substr(7);

  if (token !== '') {
    try {
      const tokenverify = jwt.verify(token, 'chavesecreta');
      req.data = tokenverify;
      next();
    } catch (error) {
      console.error('Erro ao verificar o token:', error);
      res.status(401).json({ error: 'Token inválido' });
    }
  } else {
    res.status(401).json({ error: 'Token vazio' });
  }
}

module.exports = router;
