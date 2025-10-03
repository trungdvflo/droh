const Router = require('express').Router();
const { emrClasses } = require('./helpers');
const { ResponseFormat, exceptionHandler } = require('../../../helper/helper');
const { GetList, GetDetail } = require('./controller');

Router.get('/class_types', (req, res, next) => ResponseFormat(res, true, emrClasses));
Router.get('/list_by_id/:patientId', GetList);
Router.get('/detail/:patientId', GetDetail);

module.exports = Router;
