/**
 * Created by Admin on 3/15/2017.
 */
try {
  var express = require("express");
  var router = express.Router();
  var UserController = require("../controllers/user");
  var Helper = require("../helper/helper");
  var CustomError = require("../helper/error");

  var TokenSecuriy = require("../helper/token_security");
  // config file
  var nconf = require("nconf");
  nconf
    .argv()
    .env()
    .file({ file: appRoot + "/config/config.json" });

  var tokenCheck = false;
  if (nconf.get("token_check")) {
    if (nconf.get("token_check") == 1) {
      tokenCheck = true;
    }
  }

  router.get("/check-exist", UserController.CheckExistUserPromise);

  router.post(
    "/login/patient",
    (req, res, next) => {
      Helper.ConsoleLog(req.body);
      var body = Helper.RequestFormatBody(req);
      Helper.ConsoleLog(body);
      if (!body.result) {
        return Helper.ResponseFormat(
          res,
          false,
          {},
          CustomError.GetError("001", "Request invalid format")
        );
      }
      if (
        typeof body.one_health_msg.type === "number" &&
        [1, 3].includes(body.one_health_msg.type) === false
      ) {
        return Helper.exceptionHandler(
          res,
          new Error("Tài khoản này không thể đăng nhập trên app người dùng !")
        );
      }
      req.validTypes = [1, 3];
      next();
    },
    UserController.CheckLoginPromise
  );

  router.post(
    "/login/doctor",
    (req, res, next) => {
      Helper.ConsoleLog(req.body);
      var body = Helper.RequestFormatBody(req);
      Helper.ConsoleLog(body);
      if (!body.result) {
        return Helper.ResponseFormat(
          res,
          false,
          {},
          CustomError.GetError("001", "Request invalid format")
        );
      }
      if (
        typeof body.one_health_msg.type === "number" &&
        [2].includes(body.one_health_msg.type) === false
      ) {
        return Helper.exceptionHandler(
          res,
          new Error("Tài khoản này không thể đăng nhập trên app bác sĩ !")
        );
      }
      req.validTypes = [2];
      next();
    },
    UserController.CheckLoginPromise
  );

  router.post(
    "/login",
    (req, res, next) => {
      Helper.ConsoleLog(req.body);
      var body = Helper.RequestFormatBody(req);
      Helper.ConsoleLog(body);
      if (!body.result) {
        return Helper.ResponseFormat(
          res,
          false,
          {},
          CustomError.GetError("001", "Request invalid format")
        );
      }
      if (!req.query.webAdmin) {
        return Helper.ResponseFormat(
          res,
          false,
          {},
          CustomError.GetError("001", "Request invalid format")
        );
      }
      next();
    },
    UserController.CheckLogin
  );
  /*
   * His post in mobile system
   */
  router.post("/his", function(req, res, next) {
    Helper.ConsoleLog(req.body);
    var body = Helper.RequestFormatBody(req);
    Helper.ConsoleLog(body);
    if (!body.result) {
      Helper.ResponseFormat(
        res,
        false,
        {},
        CustomError.GetError("001", "Request invalid format")
      );
      return;
    }

    UserController.SaveHisPatientInfo(req, res);
  });

  // for patient
  router.route("/patient/reset-password").put((req, res, next) => {
    let body = Helper.RequestFormatBody(req);
    if (!body.result) {
      return Helper.ResponseFormat(
        res,
        false,
        {},
        CustomError.GetError("001", "Request invalid format")
      );
    }
    if (
      typeof body.one_health_msg.type === "number" &&
      [1, 3].includes(body.one_health_msg.type) === false
    ) {
      return Helper.exceptionHandler(res, new Error("User type is invalid !"));
    }
    req.validTypes = [1, 3];
    next();
  }, UserController.ResetPasswordWithOPTPromise);

  // for doctor

  router.route("/doctor/reset-password").put((req, res, next) => {
    let body = Helper.RequestFormatBody(req);
    if (!body.result) {
      return Helper.ResponseFormat(
        res,
        false,
        {},
        CustomError.GetError("001", "Request invalid format")
      );
    }
    if (
      typeof body.one_health_msg.type === "number" &&
      [2].includes(body.one_health_msg.type) === false
    ) {
      return Helper.exceptionHandler(res, new Error("User type is invalid !"));
    }
    req.validTypes = [2];
    next();
  }, UserController.ResetPasswordWithOPTPromise);

  router.use(function timeLog(req, res, next) {
    TokenSecuriy.CheckTokenRequest(req, res, next);
  });

  router.route("/device-id").post((req, res, next) => {
    Helper.ConsoleLog(req.body);
    var body = Helper.RequestFormatBody(req);
    Helper.ConsoleLog(body);
    if (!body.result) {
      return Helper.ResponseFormat(
        res,
        false,
        {},
        CustomError.GetError("001", "Request invalid format")
      );
    }
    next();
  }, UserController.UpdateDeviceIDPromise);

  router.post("/check-device-id", function(req, res, next) {
    Helper.ConsoleLog(req.body);
    var body = Helper.RequestFormatBody(req);
    Helper.ConsoleLog(body);
    if (!body.result) {
      return Helper.ResponseFormat(
        res,
        false,
        {},
        CustomError.GetError("001", "Request invalid format")
      );
    }

    // Helper.ResponseFormat(res,true,{})
    console.log("check-device-id req.body", req.body);
    return UserController.CheckDeviceID(req, res);
  });

  router.get("/device-id/:id", UserController.GetDeviceIDByID);

  router.post("/find-rate", function(req, res, next) {
    Helper.ConsoleLog(req.body);
    var body = Helper.RequestFormatBody(req);
    Helper.ConsoleLog(body);
    if (!body.result) {
      Helper.ResponseFormat(
        res,
        false,
        {},
        CustomError.GetError("001", "Request invalid format")
      );
      return;
    }

    UserController.GetDoctorByRate(req, res);
  });

  router.post("/find-option", function(req, res, next) {
    Helper.ConsoleLog(req.body);
    var body = Helper.RequestFormatBody(req);
    Helper.ConsoleLog(body);
    if (!body.result) {
      Helper.ResponseFormat(
        res,
        false,
        {},
        CustomError.GetError("001", "Request invalid format")
      );
      return;
    }

    UserController.GetAllByOption(req, res);
  });

  router
    .route("/password/:id")
    .get()
    .put(function(req, res, next) {
      Helper.ConsoleLog(req.body);
      var body = Helper.RequestFormatBody(req);
      Helper.ConsoleLog(body);
      if (!body.result) {
        Helper.ResponseFormat(
          res,
          false,
          {},
          CustomError.GetError("001", "Request invalid format")
        );
        return;
      }
      UserController.ChangePasswordByID(req, res);
    })
    .delete();

  router.route("/patient").post(async function(req, res, next) {
    var body = Helper.RequestFormatBody(req);
    if (!body.result) {
      Helper.ResponseFormat(
        res,
        false,
        {},
        CustomError.GetError("001", "Request invalid format")
      );
      return;
    }
    // UserController.CreatePatientWithPinID(req, res);
    return await UserController.CreatePatientWithPinIDV2(req, res);
    // UserController.Create(req,res);
  });

  router
    .route("/doctor")
    .get(UserController.GetAllDoctor)
    .post(function(req, res, next) {
      var body = Helper.RequestFormatBody(req);
      if (!body.result) {
        Helper.ResponseFormat(
          res,
          false,
          {},
          CustomError.GetError("001", "Request invalid format")
        );
        return;
      }

      //req.body.one_health_msg.type = 2;
      //req.body.one_health_msg.status = 1;// wait for admin confirm
      //UserController.CreateDoctorStatusWating(req,res);

      UserController.CreateDoctorWithPassword(req, res);
    });
  router.put("/doctor/profile", function(req, res, next) {
    var body = Helper.RequestFormatBody(req);
    if (!body.result) {
      Helper.ResponseFormat(
        res,
        false,
        {},
        CustomError.GetError("001", "Request invalid format")
      );
      return;
    }

    UserController.UpdateInfoDoctor(req, res);
  });
  // for staff
  router.route("/staff/access-doctor/:id").put(function(req, res, next) {
    var body = Helper.RequestFormatBody(req);
    if (!body.result) {
      Helper.ResponseFormat(
        res,
        false,
        {},
        CustomError.GetError("001", "Request invalid format")
      );
      return;
    }

    UserController.ChangeStatusUserDoctor(req, res);
  });

  router.route("/staff").post(function(req, res, next) {
    var body = Helper.RequestFormatBody(req);
    if (!body.result) {
      Helper.ResponseFormat(
        res,
        false,
        {},
        CustomError.GetError("001", "Request invalid format")
      );
      return;
    }
    req.query.type = 4;
    UserController.Create(req, res);
  });

  router.post("/find-speciality", function(req, res, next) {
    Helper.ConsoleLog(req.body);
    var body = Helper.RequestFormatBody(req);
    Helper.ConsoleLog(body);
    if (!body.result) {
      Helper.ResponseFormat(
        res,
        false,
        {},
        CustomError.GetError("001", "Request invalid format")
      );
      return;
    }

    UserController.FindDoctorBySpeciality(req, res);
  });

  router.route("/page-count").post(function(req, res, next) {
    var body = Helper.RequestFormatBody(req);
    if (!body.result) {
      Helper.ResponseFormat(
        res,
        false,
        {},
        CustomError.GetError("001", "Request invalid format")
      );
      return;
    }

    UserController.GetPageCountByOption(req, res);
  });

  router.route("/reset-password").put(function(req, res, next) {
    var body = Helper.RequestFormatBody(req);
    if (!body.result) {
      Helper.ResponseFormat(
        res,
        false,
        {},
        CustomError.GetError("001", "Request invalid format")
      );
      return;
    }

    UserController.ResetPasswordWithOPT(req, res);
  });
  router.route("/logout").put(function(req, res) {
    var body = Helper.RequestFormatBody(req);
    if (!body.result) {
      Helper.ResponseFormat(
        res,
        false,
        {},
        CustomError.GetError("001", "Request invalid format")
      );
      return;
    }

    UserController.Logout(req, res);
  });

  router.route("/stat").get(UserController.StatUserByDayMonthYear);
  router
    .route("/")
    .get(UserController.GetAll)
    .post(function(req, res, next) {
      var body = Helper.RequestFormatBody(req);
      if (!body.result) {
        Helper.ResponseFormat(
          res,
          false,
          {},
          CustomError.GetError("001", "Request invalid format")
        );
        return;
      }
      UserController.Create(req, res);
      // UserController.Create(req,res);
    })
    .put()
    .delete();
  router.get("/username/:username", UserController.GetProfileByUsername);

  router.route("/:id/ChangeIdel").put(function(req, res, next) {
    var body = Helper.RequestFormatBody(req);
    if (!body.result) {
      Helper.ResponseFormat(
        res,
        false,
        {},
        CustomError.GetError("001", "Request invalid format")
      );
      return;
    }

    UserController.ChangeIdel(req, res);
  });

  router.route("/:id/config").get(UserController.GetConfig);
  router.route("/:id/location").put(function(req, res) {
    var body = Helper.RequestFormatBody(req);
    if (!body.result) {
      Helper.ResponseFormat(
        res,
        false,
        {},
        CustomError.GetError("001", "Request invalid format")
      );
      return;
    }

    UserController.UpdateLocationByID(req, res);
  });

  router
    .route("/:id")
    .get(UserController.FindOneByID)
    .post()
    .put(function(req, res, next) {
      var body = Helper.RequestFormatBody(req);
      if (!body.result) {
        Helper.ResponseFormat(
          res,
          false,
          {},
          CustomError.GetError("001", "Request invalid format")
        );
        return;
      }

      UserController.UpdateByID(req, res);
    })
    .delete(function(req, res, next) {
      var body = Helper.RequestFormatBody(req);
      Helper.ConsoleLog(body);
      if (!body.result) {
        Helper.ResponseFormat(
          res,
          false,
          {},
          CustomError.GetError("001", "Request invalid format")
        );
        return;
      }

      UserController.DeleteByID(req, res);
    });
} catch (ex) {
  console.log(ex);
}

module.exports = router;
