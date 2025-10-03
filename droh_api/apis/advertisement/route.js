const Router = require("express").Router();
const TokenSecuriy = require("../../helper/token_security");
const AdvertiseCtrl = require("./controller");
const { cacheForAllUser } = require("../../helper/redis_connect");

Router.use(function(req, res, next) {
  TokenSecuriy.CheckTokenRequest(req, res, next);
});

// Router.get("/list", cacheForAllUser, AdvertiseCtrl.GetList);
// Router.get("/detail/:id", cacheForAllUser, AdvertiseCtrl.Detail);
// Router.get("/configed-data", cacheForAllUser, AdvertiseCtrl.getConfigedData);
Router.get("/list", AdvertiseCtrl.GetList);
Router.get("/detail/:id", AdvertiseCtrl.Detail);
Router.get("/configed-data", AdvertiseCtrl.getConfigedData);
Router.put("/configed-data", AdvertiseCtrl.updateConfigedData);
Router.put("/:id", AdvertiseCtrl.UpdateOne);
Router.post("/", AdvertiseCtrl.AddNew);
Router.delete("/:id", AdvertiseCtrl.DeleteOne);

module.exports = Router;
