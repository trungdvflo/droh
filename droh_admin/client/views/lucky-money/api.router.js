const express = require("express");
const router = express.Router();
const luckeyMoneyCtrl = require("./api.controller");
// const TokenSecuriy = require("../helper/token_security");
// config file
// const nconf = require("nconf");
// nconf
//   .argv()
//   .env()
//   .file({ file: appRoot + "/config/config.json" });

// let tokenCheck = false;
// if (nconf.get("token_check")) {
//   if (nconf.get("token_check") == 1) {
//     tokenCheck = true;
//   }
// }

router.get("/list", luckeyMoneyCtrl.GetList);

module.exports = router;
