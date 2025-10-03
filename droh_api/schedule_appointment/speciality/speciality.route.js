var express = require('express');
var Helper = require('../../helper/helper');
var router = express.Router();
var scheduleConst = require('../schedule.const');
var SpecialityController = require('./speciality.controller');

router.get('/',SpecialityController.List);

module.exports = router;