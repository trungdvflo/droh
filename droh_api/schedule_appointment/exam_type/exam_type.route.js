var express = require('express');
var Helper = require('../../helper/helper');
var router = express.Router();
var scheduleConst = require('../schedule.const');
var ExamTypeController = require('./exam_type.controller')

router.get('/',ExamTypeController.List);

module.exports = router;