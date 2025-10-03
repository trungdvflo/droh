var express = require('express');
var Helper = require('../../helper/helper');
var router = express.Router();
var scheduleConst = require('../schedule.const')
var timeController = require('../block_time/block_time.controller');

router.get('/',timeController.LIST_TIME)

module.exports = router;