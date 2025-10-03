let express = require('express');
let router = express.Router();
let AutoPayCrtl = require('./auto_pay.ctrl')


router.post('/payment',AutoPayCrtl.Payment)
module.exports = router