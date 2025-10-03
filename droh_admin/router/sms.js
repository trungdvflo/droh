var express = require('express');
var router = express.Router();
var TokenSecuriy = require('../helper/token_security');
var SMSController = require('../controllers/sms');
router.use(function timeLog(req, res, next) {
    TokenSecuriy.CheckTokenRequest(req,res,next);
});

router.post('/send-sms',SMSController.SendSms)

router.get('/report',SMSController.Report)

module.exports = router;