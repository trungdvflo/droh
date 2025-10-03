var express = require('express');
var Helper = require('../../helper/helper');
var router = express.Router();
var scheduleConst = require('../schedule.const');
var ShiftController = require('./shift.controller');


router.get('/',ShiftController.List);
module.exports = router;