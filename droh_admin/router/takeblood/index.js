'use strict'
const express             = require('express');
const router              = express.Router();
const Helper              = require('../../helper/helper');
const Error               = require('../../helper/error');
const TakeBloodOrderRoute = require("./order.route");
const BatchRoute          = require("./batch.route");
const TourRoute           = require("./tour.route");
const PlanRoute           = require("./plan.route");
const ShipperRoute        = require("./shipper.route");
const SettingRoute        = require("./setting.route");
const HomebaseRoute       = require("./homebase.route");
const TeamRoute           = require("./team.route");
const VehicleRoute        = require("./vehicle.route");
const CallbackRoute       = require("./callback.route");
const LogDebug            = require('../../helper/log_debug');

router.use(function(req, res, next) {
    // Check token here
    console.log("=============== REQUEST =================");
    LogDebug.info(req.method);
    LogDebug.info(req.originalUrl);
    LogDebug.info(req.headers);
    LogDebug.info(req.params);
    LogDebug.info(req.body);
    console.log("=============== END REQUEST =================");
    next();
});

router.use('/order', TakeBloodOrderRoute);
router.use('/batch', BatchRoute);
router.use('/tour',  TourRoute);
router.use('/plan',  PlanRoute);
router.use('/shipper', ShipperRoute);
router.use('/setting', SettingRoute);
router.use('/homebase', HomebaseRoute);
router.use('/team', TeamRoute);
router.use('/vehicle', VehicleRoute);
router.use('/callback', CallbackRoute);
module.exports = router;