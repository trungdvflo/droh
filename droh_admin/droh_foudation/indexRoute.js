var express = require('express');
var accountRoute = require('./account/account.route');
var eventRoute = require('./event/event.route');
var historyRoute = require('./history/history.route');
var scheduleRoute = require('./schedule_donate/schedule_donate.route')
var router = express.Router();

var TokenSecuriy = require('../helper/token_security')

router.use(function timeLog(req, res, next) {
    TokenSecuriy.CheckTokenRequest(req,res,next);
});
router.use('/events',eventRoute);
router.use('/accounts',accountRoute);
router.use('/histories',historyRoute);
router.use('/schedules_donate',scheduleRoute)
module.exports = router;