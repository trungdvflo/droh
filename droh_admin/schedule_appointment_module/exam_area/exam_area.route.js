var express = require('express');
var router = express.Router();
var TokenSecuriy = require('../../helper/token_security');
var ExamRouteController = require('./exam_area.controller');
router.use(function timeLog(req, res, next) {
    TokenSecuriy.CheckTokenRequest(req,res,next);
});

router.get('/',ExamRouteController.List);

module.exports = router
