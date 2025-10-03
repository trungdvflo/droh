var express = require('express');
var eventController = require('./event.controller');
var router = express.Router();
router.get('/',eventController.List);
router.post('/',eventController.Create);
router.get('/:id',eventController.Detail);
router.put('/:id',eventController.Update)
router.delete('/:id',eventController.Delete)

module.exports =  router;