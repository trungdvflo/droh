var express = require('express');
var router = express.Router();
var TokenSecuriy = require('../../helper/token_security');
var ExamTypesController = require('./exam_type.controller')
router.use(function timeLog(req, res, next) {
    TokenSecuriy.CheckTokenRequest(req,res,next);
});

router.get('/',ExamTypesController.List)

module.exports = router
