var express = require('express');
var accountController = require('./account.controller');
var router = express.Router();
router.get('/',accountController.List)
router.get('/:id',accountController.Detail);
router.put('/deposit',accountController.Deposit);
router.put('/:id/deposit',accountController.Deposit);
module.exports = router;