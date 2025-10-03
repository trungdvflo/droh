const SpecialityRoute = require('express').Router();
const {SpecialityCtrl } = require('../controllers');

SpecialityRoute.get('/', SpecialityCtrl.LIST);

module.exports = SpecialityRoute;
