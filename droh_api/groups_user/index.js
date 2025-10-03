const express = require('express');
const GroupRoute = require('./group/groupRoute');

const Router = express.Router();



Router.use('/user', GroupRoute);




module.exports = Router