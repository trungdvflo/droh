var express = require("express");
var router = express.Router();
var TokenSecurity = require("../../helper/token_security");
var TokenHos = require("../security/token");
var ScheduleAppointmentController = require("./schedule_appointment.controller");
var ScheduleConst = require('../schedule.const');

// router.put("/code/:code", async (req, res, next) => {
//   return ScheduleAppointmentController.UpdateById(req, res, next);
// });

router.use(function (req, res, next) {
//   var token = req.headers.his_token || req.query.his_token || "";
//   if (token && token.trim() != "")
//     TokenSecurity.HisTokenCheck(token, function (result) {
//           console.log("Token check ", result)
//           if (!result || !result.status) {
//               return successHandler(res, false, 400, {}, { name : 'InvalidToken' , status : 400 , message : "Token Invalid" });
//           }

//           req.source = ScheduleConst.SourceKeys['hong_duc'].key;
//           next()
//     })

  
  next()
});

router.get('/:code',ScheduleAppointmentController.HisGetDetail)
router.put('/:code',ScheduleAppointmentController.UpdateById)
module.exports = router;