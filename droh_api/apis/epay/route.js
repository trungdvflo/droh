const Router = require("express").Router();
const TokenSecuriy = require("../../helper/token_security");
const EpayController = require("./controller");

Router.use(function(req, res, next) {
  TokenSecuriy.CheckTokenRequest(req, res, next);
});

Router.get("/trans-by-user/:username", EpayController.getTransByUser);
Router.post("/detail", EpayController.getTransDetail);

module.exports = Router;
