/**
 * Created by Admin on 3/29/2017.
 */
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
    .file({file: appRoot + '/config/config.json'});

var tokenCheck = false;
if(nconf.get("token_check")){
    if (nconf.get("token_check") == 1){
        tokenCheck = true;
    }
};

router.use(function timeLog(req, res, next) {
    TokenSecuriy.CheckTokenRequest(req,res,next);
});

router.route("/findInvType").get(InvoiceController.FindByInvType);

router.post("/debit-noi4",InvoiceController.Debit)
router.post("/debit",InvoiceController.Debit)

router.get("/list",InvoiceController.List);
router.get("/users/:userid",InvoiceController.FindByUserId);



router.post('/refund/:id',InvoiceController.REFUND_INVOICE);
router.route("/updateMany")
    .post(InvoiceController.UpdateManyById)
router.get("/code/:code",InvoiceController.FindByCode)
router.route("/:id")
.get(InvoiceController.FindById)
.put(InvoiceController.UpdateById)

//Return/transfer money to customer
router.post('/debit/update-returneds',InvoiceController.InvoicesDebitReturned);

module.exports = router;