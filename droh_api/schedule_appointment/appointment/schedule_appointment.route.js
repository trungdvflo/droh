var express = require("express");
var router = express.Router();
var TokenSecurity = require("../../helper/token_security");
var TokenHos = require("../security/token");
var ScheduleAppointmentController = require("./schedule_appointment.controller");
var ScheduleConst = require("../schedule.const");
var Helper = require("../../helper/helper");

router.get("/token", async function(req, res) {
  console.log("token ---");
  var query = req.query;
  switch (query.source) {
    case "ung_buou":
      var user = ScheduleConst.Users.filter(
        user => user.key == req.query.source
      );
      var secret = ScheduleConst.Secret[req.query.source];
      console.log(secret, user);
      var data = { user: user[0].user, password: user[0].password };
      // var token = TokenHos.GenTokenJWT(secret,data , {});
      var token = await TokenHos.GenTokenForOther(req.query.source);
      break;
  }

  res.send({ token: token });
});

router.get("/check-token", async function(req, res) {
  console.log("token ---");
  var query = req.query;
  switch (query.source) {
    case "ung_buou":
      var user = ScheduleConst.Users.filter(
        user => user.key == req.query.source
      );
      var secret = ScheduleConst.Secret[req.query.source];
      console.log(secret, user);
      var payload = await TokenHos.VerifyJWT(secret, query.token);
      res.send({ payload: payload });
      break;
  }
});

router.put("/code/:code", async function(req, res, next) {
  try {
    console.log("Token check");
    var token = req.headers.his_token || req.query.his_token || "";
    if (token && token.trim() != "") {
      TokenSecurity.HisTokenCheck(token, function(result) {
        if (!result || !result.status) {
          return Helper.successHandler(
            res,
            false,
            400,
            {},
            { name: "InvalidToken", status: 400, message: "Token Invalid" }
          );
        }

        req.source = ScheduleConst.SourceKeys["hong_duc"].key;
        ScheduleAppointmentController.UpdateById(req, res, next);
      });
    } else {
      TokenHos.VerifyReq(req, res)
        .then(result => {
          console.log("result ==", result);
          if (result)
            return ScheduleAppointmentController.UpdateById(req, res, next);
          else
            return Helper.successHandler(
              res,
              false,
              400,
              {},
              { name: "InvalidToken", status: 400, message: "Token Invalid" }
            );
        })
        .catch(err => {
          console.error(err);
          next(err);
        });
    }
  } catch (err) {
    console.error(err);
    console.log("====> something went wrong !", err.message);
  }
});

router.get('/ung_buou',function(req,res,next){
  var oh_token = req.headers.oh_token || req.query.oh_token;
  var hos_token = req.headers.hos_token || req.query.hos_token;
  if (hos_token && hos_token.trim() != "") {
    TokenHos.VerifyReq(req, res).then(result => {
      if (result)
        return ScheduleAppointmentController.GetListUngBuou(req,res,next);
      else
        return Helper.successHandler(res, false, 400, {}, { name: 'InvalidToken', status: 400, message: "Token Invalid" });
    }).catch(err => {
      console.error(err);
      next(err);
    });
  } else {
    TokenSecurity.VerifyToken(oh_token, function (err, result) {
      if (err)
        return Helper.successHandler(res, false, 400, {}, { name: 'InvalidToken', status: 400, message: "Token Invalid" });

      return ScheduleAppointmentController.GetListUngBuou(req,res,next);
    });
  }
})

router.get('/ung_buou/:code', function(req,res,next){
  var oh_token = req.headers.oh_token || req.query.oh_token;
  var hos_token = req.headers.hos_token || req.query.hos_token;
  if (hos_token && hos_token.trim() != "") {
    TokenHos.VerifyReq(req, res).then(result => {
      if (result)
        return ScheduleAppointmentController.GetUngBuou(req,res,next);
      else
        return Helper.successHandler(res, false, 400, {}, { name: 'InvalidToken', status: 400, message: "Token Invalid" });
    }).catch(err => {
      console.error(err);
      next(err);
    });
  } else {
    TokenSecurity.VerifyToken(oh_token, function (err, result) {
      if (err)
        return Helper.successHandler(res, false, 400, {}, { name: 'InvalidToken', status: 400, message: "Token Invalid" });

      return ScheduleAppointmentController.GetUngBuou(req,res,next);
    });
  }
} )
router.put('/ung_buou/:code',function(req,res,next){
  var oh_token = req.headers.oh_token || req.query.oh_token;
  var hos_token = req.headers.hos_token || req.query.hos_token;
  if (hos_token && hos_token.trim() != "") {
    TokenHos.VerifyReq(req, res).then(result => {
      if (result)
        return ScheduleAppointmentController.UpdateUBInfo(req,res,next);
      else
        return Helper.successHandler(res, false, 400, {}, { name: 'InvalidToken', status: 400, message: "Token Invalid" });
    }).catch(err => {
      console.error(err);
      next(err);
    });
  } else {
    TokenSecurity.VerifyToken(oh_token, function (err, result) {
      if (err)
        return Helper.successHandler(res, false, 400, {}, { name: 'InvalidToken', status: 400, message: "Token Invalid" });

      return ScheduleAppointmentController.UpdateUBInfo(req,res,next);
    });
  }
},)

// router.put("/code/:code", async (req, res, next) => {
//   return ScheduleAppointmentController.UpdateById(req, res, next);
// });

router.use(function(req, res, next) {
  var token = req.headers.his_token || req.query.his_token || "";
  if (token && token.trim() != "")
    TokenSecurity.HisTokenCheck(token, function(result) {
      console.log("Token check ", result);
      if (!result || !result.status) {
        return successHandler(
          res,
          false,
          400,
          {},
          { name: "InvalidToken", status: 400, message: "Token Invalid" }
        );
      }

      req.source = ScheduleConst.SourceKeys["hong_duc"].key;
      next();
    });
  else {
    TokenSecurity.CheckTokenRequest(req, res, next);
  }

  //next()
});
router
  .route("/check-register")
  .get(ScheduleAppointmentController.CheckRegister);
router
  .route("/check-insurrance")
  .get(ScheduleAppointmentController.CheckInsurrance);
router
  .route("/")
  .get(ScheduleAppointmentController.List)
  .post(ScheduleAppointmentController.Create);

router.get("/code/:code", ScheduleAppointmentController.Detail);
router.put("/:id/register-again", ScheduleAppointmentController.RegisterAgain);
router.put("/:id/cancel-status", function(req, res, next) {
  var token = req.headers.his_token || req.query.his_token || "";
  if (token && token.trim() != "") {
    return TokenSecurity.HisTokenCheck(token, function(result) {
      if (!result || !result.status) {
        return Helper.successHandler(
          res,
          false,
          400,
          {},
          { name: "InvalidToken", status: 400, message: "Token Invalid" }
        );
      }

      req.source = ScheduleConst.SourceKeys["hong_duc"].key;
      ScheduleAppointmentController.Cancel_Appoint(req, res, next);
    });
  } else {
    return ScheduleAppointmentController.Cancel_Appoint(req, res, next);
    // TokenHos.VerifyReq(req, res).then(result => {
    //   if (result)
    //     return ScheduleAppointmentController.Cancel_Appoint(req,res,next)
    //   else
    //     return Helper.successHandler(res, false, 400, {}, { name: 'InvalidToken', status: 400, message: "Token Invalid" });
    // }).catch(err => {
    //   console.error(err);
    //   next(err);
    // });
  }
});

router.get('/check-before',ScheduleAppointmentController.CheckKhoaNoi4)

router.post('/:id/noti',ScheduleAppointmentController.SendNotiForAppt)

router
  .route("/:id")
  .get(ScheduleAppointmentController.Detail)
  .put(ScheduleAppointmentController.UpdateById);
module.exports = router;
