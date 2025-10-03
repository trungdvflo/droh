var express = require('express');
var router = express.Router();
var TokenSecuriy = require('../helper/token_security');
var WithdrawController = require('../controllers/acct_withdraw');
router.use(function timeLog(req, res, next) {
    TokenSecuriy.CheckTokenRequest(req,res,next);
});

router.get('/get-by-phone',WithdrawController.GetByPhone)
router.get('/:id',WithdrawController.Detail)
router.put('/:id',WithdrawController.Update)
router.post('/exchange-cash-in-source',WithdrawController.ExchangeCashInSource)
module.exports = router;