try {
  const express = require("express");
  const router = express.Router();
  const paraclinicalCtrl = require("./paraclinical.controller");
  const TokenHos = require("../security/token");
  const TokenSecuriy = require('../../helper/token_security')
  const Helper = require('../../helper/helper')

  router.post("/", async function (req, res, next) {
    // req.source = req.query.source || req.headers.source;
    var oh_token = req.headers.oh_token || req.query.oh_token;
    var hos_token = req.headers.hos_token || req.query.hos_token;
    if (hos_token && hos_token.trim() != "") {
      TokenHos.VerifyReq(req, res).then(result => {
        if (result)
          return paraclinicalCtrl.Create(req, res, next);
        else
          return Helper.successHandler(res, false, 400, {}, { name: 'InvalidToken', status: 400, message: "Token Invalid" });
      }).catch(err => {
        console.error(err);
        next(err);
      });
    } else {
      TokenSecuriy.VerifyToken(oh_token, function (err, result) {
        if (err)
          return Helper.successHandler(res, false, 400, {}, { name: 'InvalidToken', status: 400, message: "Token Invalid" });

        return paraclinicalCtrl.Create(req, res, next);
      });
    }

    //return paraclinicalCtrl.Create(req, res, next);
  })
  module.exports = router;
} catch (ex) {
  console.error(ex);
}
