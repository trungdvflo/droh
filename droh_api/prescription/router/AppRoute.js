const AppRoute = require('express').Router();
const { GetDrugList } = require('../controllers/AppController');

AppRoute.route('/drug').get(GetDrugList);

module.exports = AppRoute;
