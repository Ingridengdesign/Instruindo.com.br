    const express = require('express');
    const app = express();
    const bodyParser = require('body-parser');
    const cors = require('cors');
    app.use(bodyParser.json());
    app.use(bodyParser.urlencoded({ extended: true }));
    app.use(cors());


    // routes
    const userRoute = require('./api/routes/user');
    const signupRoute = require('./api/routes/signup');

    app.use('/user', userRoute);
    app.use('/signup', signupRoute);

    module.exports = app;