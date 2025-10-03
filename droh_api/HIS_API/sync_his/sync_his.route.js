const express            = require("express");
const router             = express.Router();
const TokenSecurity      = require("../../helper/token_security");
const ParaclinicalModule = require("./paraclinical");
const UserModule         = require("./user");
const PrescriptionModule = require("./prescription");
const InvoiceModule      = require("./invoice");
const LogDebug           = require('../../helper/log_debug');
router.use(function(req, res, next) {
    // Check token here
    LogDebug.info("=============== REQUEST =================");    
    var log_debug = {
        method: req.method,
        originalUrl: req.originalUrl,
        headers: req.headers,
        params: req.params,
        query: req.query,
        body: req.body
    }
    LogDebug.info(log_debug);
    LogDebug.info("=============== END REQUEST =================");

    var originalUrlUpperCase = req.originalUrl.toString().toUpperCase();

    var publicUrl1 = "/HIS_API/SYNC_HIS/PARACLINICAL/PAC/REPORT/";
    var publicUrl2 = "/HIS_API/SYNC_HIS/PARACLINICAL/PAC/URL/";
    if(originalUrlUpperCase.includes(publicUrl1) || originalUrlUpperCase.includes(publicUrl2)){ 
        return next()
    }

    TokenSecurity.CheckTokenRequest(req, res, next);
    //next();
});

router.use('/paraclinical', ParaclinicalModule.Route);
router.use('/user', UserModule.Route);
router.use('/prescription', PrescriptionModule.Route);
router.use('/invoice', InvoiceModule.Route);

module.exports = router;

