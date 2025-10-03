var express = require('express');
var router = express.Router();
var ScheduleAppointmentRoute = require('./schedule_appointment/schedule_appointment.router');
var ExamTypeRoute = require('./exam_type/exam_type.router');
var ExamAreaRoute = require('./exam_area/exam_area.route');
var SourceRoute = require('./source/source.route');
var TimeRoute = require('./block_time/block_time.route');
var DoctorRoute = require('./doctor/doctor.route')
router.use('/schedule_appointments',ScheduleAppointmentRoute);
router.use('/exam_types',ExamTypeRoute);
router.use('/exam_areas',ExamAreaRoute);
router.use('/sources',SourceRoute);
router.use('/times',TimeRoute);
router.use('/doctors',DoctorRoute);
module.exports = router
