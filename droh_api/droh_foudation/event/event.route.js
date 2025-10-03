var express = require('express');
var eventController = require('./event.controller');
var router = express.Router();
router.get('/',eventController.List);
router.get('/:id',eventController.Detail);
module.exports =  router;