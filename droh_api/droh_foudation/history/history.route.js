var express = require('express');
var hisController = require('./history.controller');
var router = express.Router();
router.get('/',hisController.List);
router.get('/report',hisController.ReportDetail);
router.get('/:id',hisController.Detail);

module.exports =  router;