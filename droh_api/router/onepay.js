var express = require("express");
var router = express.Router();
const {checkTokenMiddleware} = require("../helper/token_security");
var { SuccessCash } = require("../controllers/onepay");

router.use(checkTokenMiddleware);

router.get("/",  SuccessCash);
module.exports = router;
