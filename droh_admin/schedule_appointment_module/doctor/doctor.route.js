var express = require('express');
var router = express.Router();
var TokenSecuriy = require('../../helper/token_security');
var DoctorController = require('./doctor.controller');
router.use(function timeLog(req, res, next) {
    TokenSecuriy.CheckTokenRequest(req,res,next);
});

router.get('/',DoctorController.LIST);

module.exports = router
