var express = require('express');
var router = express.Router();
var scheduleController = require('./schedule_donate.controller')
router.get('/',scheduleController.List)
router.post('/',scheduleController.Create)
router.get('/:id',scheduleController.Detail);
router.put('/:id',scheduleController.UpdateById);
router.delete('/:id',scheduleController.DeleteById);
module.exports = router;