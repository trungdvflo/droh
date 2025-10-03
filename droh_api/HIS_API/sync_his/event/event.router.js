const express = require("express");
var router = express.Router();
var TokenSercurity = require("../../../helper/token_security");
var EventController = require('../event//event.controller')

router.route('/')
.post(EventController.Create)

module.exports = router;