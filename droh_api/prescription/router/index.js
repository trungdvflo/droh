const express = require('express');
const Router = express.Router();
var TokenSecuriy = require('../../helper/token_security');
// const PrescriptionRoute = require("./PrescriptionRoute");
const PrescriptionRoute = require('./PrescriptionRoutev2');
const DrugStoreRoute = require('./DrugStoreRoute');
const AppRoute = require('./AppRoute');
Router.use(function timeLog(req, res, next) {
  TokenSecuriy.CheckTokenRequest(req, res, next);
});

Router.use('/prescription', PrescriptionRoute);
Router.use('/drug_stores', DrugStoreRoute);
Router.use('/app-api', AppRoute);

module.exports = Router;
