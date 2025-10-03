try {
  var express = require("express");
  var router = express.Router();
  var appointment = require("./appointment");
  var examAreaRoute = require("./exam_area");
  var scheduleConst = require("./schedule.const");
  var SourceRoute = require("./source/source.route");
  const paraclinicalRoute = require("./paraclinical/paraclinical.route");
  const hisScheduleAppointment = require("./appointment/schedule_appointment.his.route");
  const TimeRoute = require('./block_time/block_time.route');
  const doctorRoute = require('./doctor/doctor.route');
  const ExamType = require('./exam_type/exam_type.route');
  const PaymentRoute = require('./payment/payment.router');
  const InsuranceRoute = require('./insurance/insurance.route');
  const ApptRoomRoute = require('./room/room.router');
  const ShiftRoute= require('./shift/shift.router')
  const SpecialityRoute = require('./speciality/speciality.route')
  router.use(function(req, res, next) {
    // Check token here
    next();
  });

  router.use('/his/schedule_appointments',hisScheduleAppointment)
  router.use("/schedule_appointments", appointment.Route);
  router.use("/exam_areas", examAreaRoute.Route);
  router.use("/sources", SourceRoute);
  router.use("/paraclinical", paraclinicalRoute);
  router.use("/times", TimeRoute)
  router.use("/doctors",doctorRoute);
  router.use("/exam_types",ExamType);
  router.use("/payments",PaymentRoute);
  router.use("/insurance",InsuranceRoute);
  router.use('/rooms',ApptRoomRoute);
  router.use('/shifts',ShiftRoute);
  router.use('/specialities',SpecialityRoute)
  module.exports = router;
} catch (ex) {
  console.error(ex);
}
