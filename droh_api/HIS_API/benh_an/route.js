const Router = require('express').Router();
const NgoaiTruRoute = require('./ngoai_tru/route');

Router.use('/ngoai_tru', NgoaiTruRoute);

module.exports = Router;
