const Router = require('express').Router();
const  Controller = require('./controller');

Router.route("/search")
        .get(Controller.SearchCode);

Router.route("/get-price")
        .get(Controller.GetPrice);

Router.route("/list-available")
        .get(Controller.ListPromotionExchange);
module.exports = Router;
