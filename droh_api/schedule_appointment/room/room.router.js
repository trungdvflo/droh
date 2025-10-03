var express = require('express');
var Helper = require('../../helper/helper');
var router = express.Router();
var scheduleConst = require('../schedule.const');
var RoomController = require('./room.controller');

router.get('/',RoomController.LIST);

module.exports = router;