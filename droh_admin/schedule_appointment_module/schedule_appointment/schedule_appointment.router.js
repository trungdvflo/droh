var express = require('express');
var router = express.Router();
var TokenSecuriy = require('../../helper/token_security');
var ScheduleAppointmentController = require('./schedule_appointment.controller');
router.use(function timeLog(req, res, next) {
    TokenSecuriy.CheckTokenRequest(req,res,next);
});

router.get('/check-register',ScheduleAppointmentController.CheckRegister);

router.get('/check-insurrance',ScheduleAppointmentController.CheckInsurance);
router.get('/report',ScheduleAppointmentController.Report)
router.get('/',ScheduleAppointmentController.List)
router.post('/',ScheduleAppointmentController.Create);
router.get('/:id',ScheduleAppointmentController.Detail)
router.put('/:id',ScheduleAppointmentController.Update)

module.exports = router
