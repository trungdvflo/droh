var express = require('express');
var Helper = require('../../helper/helper');
var router = express.Router();
var scheduleConst = require('../schedule.const');
var DoctorController = require('../doctor/doctor.controller');

router.get('/',DoctorController.LIST)

module.exports = router;