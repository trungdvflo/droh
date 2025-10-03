/**
 * Created by Admin on 3/15/2017.
 */
try {
    var express = require('express');
    var router = express.Router();
    var UserController = require('../controllers/user');
    var BenhAnController = require('../controllers/benh_an_dt');
    var Helper = require('../helper/helper')
    var Error = require('../helper/error');

    var TokenSecuriy = require('../helper/token_security')
// config file
    var nconf = require('nconf');
    nconf.argv()
        .env()
        .file({file: appRoot + '/config/config.json'});

    var tokenCheck = false;
    if (nconf.get("token_check")) {
        if (nconf.get("token_check") == 1) {
            tokenCheck = true;
        }
    };

    router.post('/search', UserController.search);
    router.post('/get-group', UserController.getGroup);

    router.get('/benh-an-dt', BenhAnController.GetList);
    router.get('/list-request-badt', BenhAnController.GetListRequest);
    router.put('/benh-an-dt/:id', function(req, res, next){ 
      TokenSecuriy.CheckTokenRequest(req, res, function(){
          BenhAnController.UpdateByID(req, res, next);
      });
    });

    router.post('/login/patient', function (req, res, next) {
        Helper.ConsoleLog(req.body);
        var body = Helper.RequestFormatBody(req);
        Helper.ConsoleLog(body);
        if (!body.result) {
            Helper.ResponseFormat(res, false, {}, Error.GetError("001"));
            return;
        }

        body.one_health_msg.type = 3;
        UserController.CheckLogin(req, res)
    });

    router.post('/login/doctor', function (req, res, next) {
        Helper.ConsoleLog("Doctor Login");
        Helper.ConsoleLog(req.body);
        var body = Helper.RequestFormatBody(req);
        if (!body.result) {
            Helper.ResponseFormat(res, false, {}, Error.GetError("001"));
            return;
        }

        body.one_health_msg.type = 2;
        UserController.CheckLogin(req, res)
    });


    router.post('/login', function (req, res, next) {
        Helper.ConsoleLog(req.body);
        var body = Helper.RequestFormatBody(req);
        Helper.ConsoleLog(body);
        if (!body.result) {
            Helper.ResponseFormat(res, false, {}, Error.GetError("001"));
            return;
        }

        if (!req.query.webAdmin) {
            Helper.ResponseFormat(res, false, {}, Error.GetError("001"));
            return;
        }

        UserController.CheckLogin(req, res)
    });

    router.use(function timeLog(req, res, next) {
        TokenSecuriy.CheckTokenRequest(req,res,next);
    });

    router.route("/device-id")
        .post(function (req, res, next) {
            Helper.ConsoleLog(req.body);
            var body = Helper.RequestFormatBody(req);
            Helper.ConsoleLog(body);
            if (!body.result) {
                Helper.ResponseFormat(res, false, {}, Error.GetError("001"));
                return;
            }

            UserController.UpdateDeviceID(req, res)
        })

    router.post("/check-device-id", function (req, res, next) {
        Helper.ConsoleLog(req.body);
        var body = Helper.RequestFormatBody(req);
        Helper.ConsoleLog(body);
        if (!body.result) {
            Helper.ResponseFormat(res, false, {}, Error.GetError("001"));
            return;
        }

        UserController.CheckDeviceID(req, res)
    })

    router.get("/device-id/:id", UserController.GetDeviceIDByID);

    router.get("/find",UserController.FindUser);
    router.post("/find-rate", function (req, res, next) {
        Helper.ConsoleLog(req.body);
        var body = Helper.RequestFormatBody(req);
        Helper.ConsoleLog(body);
        if (!body.result) {
            Helper.ResponseFormat(res, false, {}, Error.GetError("001"));
            return;
        }

        UserController.GetDoctorByRate(req, res);
    })

    router.post("/his", function (req, res, next) {
        Helper.ConsoleLog(req.body);
        var body = Helper.RequestFormatBody(req);
        Helper.ConsoleLog(body);
        if (!body.result) {
            Helper.ResponseFormat(res, false, {}, Error.GetError("001"));
            return;
        }

        UserController.SaveHisPatientInfo(req, res);
    })

    router.post("/find-option", function (req, res, next) {
        Helper.ConsoleLog(req.body);
        var body = Helper.RequestFormatBody(req);
        Helper.ConsoleLog(body);
        if (!body.result) {
            Helper.ResponseFormat(res, false, {}, Error.GetError("001"));
            return;
        }

        UserController.GetAllByOption(req, res);
    })

    router.route("/password/:id")
        .get()
        /*.post(function (req,res,next) {
  var express = require('express');
  var router = express.Router();
  var UserController = require('../controllers/user');
  var BenhAnController = require('../controllers/benh_an_dt');
  var Helper = require('../helper/helper');
  var Error = require('../helper/error');

  var TokenSecuriy = require('../helper/token_security');
  // config file
  var nconf = require('nconf');
  nconf
    .argv()
    .env()
    .file({ file: appRoot + '/config/config.json' });

  var tokenCheck = false;
  if (nconf.get('token_check')) {
    if (nconf.get('token_check') == 1) {
      tokenCheck = true;
    }
  }

  router.post('/search', UserController.search);
  router.post('/get-group', UserController.getGroup);

  router.get('/benh-an-dt', BenhAnController.GetList);
  router.get('/list-request-badt', BenhAnController.GetListRequest);
  router.put('/benh-an-dt/:id', function(req, res, next){ 
    TokenSecuriy.CheckTokenRequest(req, res, function(){
        BenhAnController.UpdateByID(req, res, next);
    });
  });

  router.post('/login/patient', function(req, res, next) {
    Helper.ConsoleLog(req.body);
    var body = Helper.RequestFormatBody(req);
    Helper.ConsoleLog(body);
    if (!body.result) {
      Helper.ResponseFormat(res, false, {}, Error.GetError('001'));
      return;
    }

    body.one_health_msg.type = 3;
    UserController.CheckLogin(req, res);
  });

  router.post('/login/doctor', function(req, res, next) {
    Helper.ConsoleLog('Doctor Login');
    Helper.ConsoleLog(req.body);
    var body = Helper.RequestFormatBody(req);
    if (!body.result) {
      Helper.ResponseFormat(res, false, {}, Error.GetError('001'));
      return;
    }

    body.one_health_msg.type = 2;
    UserController.CheckLogin(req, res);
  });

  router.post('/login', function(req, res, next) {
    Helper.ConsoleLog(req.body);
    var body = Helper.RequestFormatBody(req);
    Helper.ConsoleLog(body);
    if (!body.result) {
      Helper.ResponseFormat(res, false, {}, Error.GetError('001'));
      return;
    }

    if (!req.query.webAdmin) {
      Helper.ResponseFormat(res, false, {}, Error.GetError('001'));
      return;
    }

    UserController.CheckLogin(req, res);
  });

  router.use(function timeLog(req, res, next) {
    TokenSecuriy.CheckTokenRequest(req, res, next);
  });

  router.route('/device-id').post(function(req, res, next) {
    Helper.ConsoleLog(req.body);
    var body = Helper.RequestFormatBody(req);
    Helper.ConsoleLog(body);
    if (!body.result) {
      Helper.ResponseFormat(res, false, {}, Error.GetError('001'));
      return;
    }

    UserController.UpdateDeviceID(req, res);
  });

  router.post('/check-device-id', function(req, res, next) {
    Helper.ConsoleLog(req.body);
    var body = Helper.RequestFormatBody(req);
    Helper.ConsoleLog(body);
    if (!body.result) {
      Helper.ResponseFormat(res, false, {}, Error.GetError('001'));
      return;
    }

    UserController.CheckDeviceID(req, res);
  });

  router.get('/device-id/:id', UserController.GetDeviceIDByID);

  router.get('/find', UserController.FindUser);
  router.post('/find-rate', function(req, res, next) {
    Helper.ConsoleLog(req.body);
    var body = Helper.RequestFormatBody(req);
    Helper.ConsoleLog(body);
    if (!body.result) {
      Helper.ResponseFormat(res, false, {}, Error.GetError('001'));
      return;
    }

    UserController.GetDoctorByRate(req, res);
  });

  router.post('/his', function(req, res, next) {
    Helper.ConsoleLog(req.body);
    var body = Helper.RequestFormatBody(req);
    Helper.ConsoleLog(body);
    if (!body.result) {
      Helper.ResponseFormat(res, false, {}, Error.GetError('001'));
      return;
    }

    UserController.SaveHisPatientInfo(req, res);
  });

  router.post('/find-option', function(req, res, next) {
    Helper.ConsoleLog(req.body);
    var body = Helper.RequestFormatBody(req);
    Helper.ConsoleLog(body);
    if (!body.result) {
      Helper.ResponseFormat(res, false, {}, Error.GetError('001'));
      return;
    }

    UserController.GetAllByOption(req, res);
  });

  router
    .route('/password/:id')
    .get()
    /*.post(function (req,res,next) {
         Helper.ConsoleLog(req.body);
         var body = Helper.RequestFormatBody(req);
         Helper.ConsoleLog(body);
         if (!body.result){
         Helper.ResponseFormat(res,false);
         Error.GetError("001","Request invalid format");
         return;
         }
         UserController.CreatePasswordByID(req,res);
         })*/
    .put(function(req, res, next) {
      Helper.ConsoleLog(req.body);
      var body = Helper.RequestFormatBody(req);
      Helper.ConsoleLog(body);
      if (!body.result) {
        Helper.ResponseFormat(res, false, {}, Error.GetError('001'));
        return;
      }
      UserController.ChangePasswordByID(req, res);
    })
    .delete();

  // for patient
  router.route('/patient/reset-password').put(function(req, res, next) {
    var body = Helper.RequestFormatBody(req);
    if (!body.result) {
      Helper.ResponseFormat(res, false, {}, Error.GetError('001'));
      return;
    }

    body.one_health_msg.type = 3;
    UserController.ResetPasswordWithOPT(req, res);
  });

  router.route('/patient').post(function(req, res, next) {
    var body = Helper.RequestFormatBody(req);
    if (!body.result) {
      Helper.ResponseFormat(res, false, {}, Error.GetError('001'));
      return;
    }

    UserController.CreatePatientWithPinID(req, res);
    // UserController.Create(req,res);
  });
  router
    .route('/phones/:phone')
    .get(UserController.CheckExsit)
    .put(UserController.UpdateByPhone);

  // for doctor

  router.route('/doctor/reset-password').put(function(req, res, next) {
    var body = Helper.RequestFormatBody(req);
    if (!body.result) {
      Helper.ResponseFormat(res, false, {}, Error.GetError('001'));
      return;
    }

    body.one_health_msg.type = 2;
    UserController.ResetPasswordWithOPT(req, res);
  });

  router
    .route('/doctor')
    .get(UserController.GetAllDoctor)
    .post(function(req, res, next) {
      var body = Helper.RequestFormatBody(req);
      if (!body.result) {
        Helper.ResponseFormat(res, false, {}, Error.GetError('001'));
        return;
      }

      //req.body.one_health_msg.type = 2;
      //req.body.one_health_msg.status = 1;// wait for admin confirm
      //UserController.CreateDoctorStatusWating(req,res);

      UserController.CreateDoctorWithPassword(req, res);
    });
  router.put('/doctor/profile', function(req, res, next) {
    var body = Helper.RequestFormatBody(req);
    if (!body.result) {
      Helper.ResponseFormat(res, false, {}, Error.GetError('001'));
      return;
    }

    UserController.UpdateInfoDoctor(req, res);
  });
  // for staff
  router.route('/staff/access-doctor/:id').put(function(req, res, next) {
    var body = Helper.RequestFormatBody(req);
    if (!body.result) {
      Helper.ResponseFormat(res, false, {}, Error.GetError('001'));
      return;
    }

    UserController.ChangeStatusUserDoctor(req, res);
  });

  router.route('/staff').post(function(req, res, next) {
    var body = Helper.RequestFormatBody(req);
    if (!body.result) {
      Helper.ResponseFormat(res, false, {}, Error.GetError('001'));
      return;
    }
    req.query.type = 4;
    UserController.Create(req, res);
  });

  router.route('/shipper').post(function(req, res, next) {
    var body = Helper.RequestFormatBody(req);
    if (!body.result) {
      Helper.ResponseFormat(res, false, {}, Error.GetError('001'));
      return;
    }
    req.query.type = 5;
    UserController.CreateShipper(req, res);
  });
  router.put('/shipper/reg-locus/:id', function(req, res, next) {
    var body = Helper.RequestFormatBody(req);
    if (!body.result) {
      Helper.ResponseFormat(res, false, {}, Error.GetError('001'));
      return;
    }

    UserController.RegLocusShipper(req, res);
  });

  router.post('/find-speciality', function(req, res, next) {
    Helper.ConsoleLog(req.body);
    var body = Helper.RequestFormatBody(req);
    Helper.ConsoleLog(body);
    if (!body.result) {
      Helper.ResponseFormat(res, false, {}, Error.GetError('001'));
      return;
    }

    UserController.FindDoctorBySpeciality(req, res);
  });

  router.route('/page').get(UserController.GetPageCount);

  router.route('/page-count').post(function(req, res, next) {
    var body = Helper.RequestFormatBody(req);
    if (!body.result) {
      Helper.ResponseFormat(res, false, {}, Error.GetError('001'));
      return;
    }

    UserController.GetPageCountByOption(req, res);
  });

  router.route('/reset-password').put(function(req, res, next) {
    var body = Helper.RequestFormatBody(req);
    if (!body.result) {
      Helper.ResponseFormat(res, false, {}, Error.GetError('001'));
      return;
    }

    UserController.ResetPasswordWithOPT(req, res);
  });
  /*
   * Count user
   */
  router.route('/count').get(UserController.CountUser);

  router.route('/count-patient').get(UserController.countPatient);

  router.route('/count-doctor').get(UserController.countDoctor);

  /*
   * Report user
   */
  router.route('/report/list/paging').get(UserController.CountPageUserByDateRange);

  router.route('/report/list/excel').get(UserController.ReportExcelUserByDateRange);

  router.route('/report/list').get(UserController.ReportListUserByDateRange);

  router.route('/report').get(UserController.ReportUserByDateRange);

  router.route('/find_by_username/:username').get(UserController.FindByUserName);
  /*
   * Stat user
   */
  router.route('/stat').get(UserController.StatUserByDayMonthYear);

  /*
   * simple function user
   */
  router.post('/no_password', UserController.CreateUserNoPassword);

  router.post('/exchange_voucher', function(req, res, next) {
    UserController.AddSerivce(req, res, next);
  });

  router
    .route('/')
    .get(UserController.GetAll)
    .post(function(req, res, next) {
      var body = Helper.RequestFormatBody(req);
      if (!body.result) {
        Helper.ResponseFormat(res, false, {}, Error.GetError('001'));
        return;
      }
      UserController.Create(req, res);
      // UserController.Create(req,res);
    })
    .put()
    .delete();

  router
    .route('/:id')
    .get(UserController.FindOneByID)
    .post()
    .put((req, res, next) => {
      var body = Helper.RequestFormatBody(req);
      if (!body.result) return Helper.ResponseFormat(res, false, {}, Error.GetError('001'));
      UserController.UpdateByID(req, res);
    })
    .delete((req, res, next) => {
      var body = Helper.RequestFormatBody(req);
      Helper.ConsoleLog(body);
      if (!body.result) return Helper.ResponseFormat(res, false, {}, Error.GetError('001'));
      UserController.DeleteByID(req, res);
    });
} catch (ex) {
  console.log(ex);
}

module.exports = router;
