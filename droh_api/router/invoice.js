var express = require('express');
var router = express.Router();
var InvoiceController = require('../controllers/invoice');
var Helper = require('../helper/helper');
var Error = require('../helper/error');

var TokenSecuriy = require('../helper/token_security')
// config file
var nconf = require('nconf');
nconf.argv()
    .env()
    .file({ file: appRoot + '/config/config.json' });

var tokenCheck = false;
if (nconf.get("token_check")) {
    if (nconf.get("token_check") == 1) {
        tokenCheck = true;
    }
};

router.use(function timeLog(req, res, next) {
    TokenSecuriy.CheckTokenRequest(req,res,next);
    console.log("hello")
    //next();
});

router.get("/list", InvoiceController.List);
router.get("/callHistory/:callid",InvoiceController.GetByCallHis)
router.get("/checkCallChat",InvoiceController.CheckCallChat);
router.get("/users/:userid", InvoiceController.FindByUserId);
router.get("/:id", InvoiceController.FindById);
router.patch("/check", InvoiceController.CHECK_INVOICE)


module.exports = router;