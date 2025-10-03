var express = require('express');
var router = express.Router();
var HealthDeclarationController = require('./health_declaration.controller');
var Helper = require('../helper/helper');
var Error = require('../helper/error');


// router.use(function timeLog(req, res, next) {
//   TokenSecuriy.CheckTokenRequest(req, res, next);
// });

router.get('/', function(req, res, next) {
    HealthDeclarationController.List(req, res);
});

module.exports = router
