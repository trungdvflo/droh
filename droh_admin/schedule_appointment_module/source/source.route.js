var express = require('express');
var router = express.Router();
var TokenSecuriy = require('../../helper/token_security');
var SourceController = require('./source.controller');
router.use(function timeLog(req, res, next) {
    TokenSecuriy.CheckTokenRequest(req,res,next);
});

router.get('/',SourceController.List)

module.exports = router
