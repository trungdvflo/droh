var express = require('express');
var examAreaController = require('./exam_area.controller');
var router = express.Router();

router.get('/',examAreaController.LIST);
module.exports = router;