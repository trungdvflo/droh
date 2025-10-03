var express = require('express');
var router = express.Router();
var TokenSecuriy = require('../../helper/token_security');
var BlockTimeController = require('./block_time.controller');
router.use(function timeLog(req, res, next) {
    TokenSecuriy.CheckTokenRequest(req,res,next);
});

router.get('/',BlockTimeController.List);

module.exports = router
