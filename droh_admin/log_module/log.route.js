var express = require("express");
var router = express.Router();
var Helper = require("../helper/helper");
var Error = require("../helper/error");
var logCtrl = require('./log.controller')


router.get('/',logCtrl.List)

module.exports = router;