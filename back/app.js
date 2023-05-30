const express = require('express');
const app = express();
const bodyParser = require('body-parser');
const cors = require('cors');
app.use(bodyParser.json());
app.use(bodyParser.urlencoded({ extended: true }));
app.use(cors());


// routes
const userRoute = require('./api/routes/user');
app.use('/user', userRoute);

module.exports = app;