const express        = require("express");
const router         = express.Router();
const TokenSecurity  = require("../helper/token_security");
const OrderModule    = require("./order");
const LocusModule    = require("./locus");
const CustomerModule = require("./customer");
const ShipperModule  = require("./shipper");
const TimesModule    = require("./block_time");
const ServiceModule  = require("./service");
const LogDebug       = require('../helper/log_debug');

router.use(function(req, res, next) {
    // Check token here
    console.log("=============== REQUEST =================");
    LogDebug.info(req.method);
    LogDebug.info(req.originalUrl);
    LogDebug.info(req.headers);
    LogDebug.info(req.params);
    LogDebug.info(req.body);
    console.log("=============== END REQUEST =================");
    TokenSecurity.CheckTokenRequest(req, res, next);
    //next();
});

router.use('/order', OrderModule.Route);
router.use('/locus', LocusModule.Route);
router.use('/take_blood/locus', LocusModule.Route);
router.use('/times', TimesModule.Route);
router.use('/service', ServiceModule.Route);

module.exports = router;

