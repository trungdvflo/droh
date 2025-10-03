const Router = require('express').Router();
const { GetPromoByCode } = require('./controller');

Router.get('/:promotionCode', GetPromoByCode);

module.exports = Router;
