/**
 * Created by Admin on 3/14/2017.
 */
// Helper
try {
  var cluster = require("cluster");
  var workers = process.env.WORKERS || require("os").cpus().length;

  if (cluster.isMaster) {
    //Helper.ConsoleLog('start cluster with %s workers', workers);
    if (workers > 3) workers = workers - 3;
    for (var i = 0; i < workers; ++i) {
      var worker = cluster.fork().process;
      console.log("server %s started.", worker.pid);
    }

    cluster.on("exit", function(worker) {
      console.log("server %s died. restart...", worker.process.pid);
      cluster.fork();
    });
  } else {
    var workerID = cluster.worker.id;
    if (workerID == 1) {
      global.isMaster = true;
    } else {
      global.isMaster = false;
    }
    process.env.NODE_TLS_REJECT_UNAUTHORIZED = "0";
    var path = require("path");
    global.appRoot = path.resolve(__dirname);
    global.notification_message = {};
    global.cash_info = {};
    global.list_online = [];
    global.pac_server = {};
    global.his_server = {};
    var TokenSecuriy = require("./helper/token_security");
    var fs = require("fs");
    try {
      if (!fs.existsSync(appRoot + "/logs")) {
        fs.mkdirSync(appRoot + "/logs");
      }
    } catch (ex) {
      console.log(ex);
    }
    // config file
    var nconf = require("nconf");
    nconf
      .argv()
      .env()
      .file({
        file: appRoot + "/config/config.json"
      });
    var Helper = require("./helper/helper");
    // var logger = require("./helper/logger");
    var Soap = require("./helper/soap");
    var express = require("express");
    var app = express();
    var router = express.Router();
    var option = {};
    try {
      var https = {
        key: "./key/_.onehealth.vn.key",
        cert: "./key/onehealthvn.crt",
        ca_bundle: "./key/_.onehealth.vn-bundle.crt"
      };

      if (nconf.get("https_setup")) {
        https = nconf.get("https_setup");
      }
      options = {
        key: fs.readFileSync(https.key),
        cert: fs.readFileSync(https.cert),
        ca: [
          fs.readFileSync(https.ca_bundle) // PEM format
        ]
      };
    } catch (ex) {
      Helper.ConsoleLog(ex);
    }

    var startHttps = false;
    if (nconf.get("check_https")) {
      if (nconf.get("check_https") == 1) {
        startHttps = true;
      }
    }
    if (startHttps) {
      console.log("Server running https");
      var server = require("https").createServer(options, app);
    } else {
      var server = require("http").createServer(app);
    }
    var bodyParser = require("body-parser");

    //Morgan Log
    var morgan = require("morgan");
    // express session
    // var cookieSession = require("cookie-session");
    var session = require("express-session");
    // var FileStore = require("session-file-store")(session);
    // cookie parser
    var cookieParser = require("cookie-parser");

    // access file
    //var fs = require('fs');

    /*nconf.save(function (err) {
         fs.readFile('config/config.json', function (err, data) {
         console.dir(JSON.parse(data.toString()))
         });
         });*/
    var serverConf = nconf.get("server");
    if (serverConf) {
      server.listen(process.env.PORT || serverConf.port);
    } else {
      server.listen(process.env.PORT || 3000);
    }
    var tokenCheck = false;
    if (nconf.get("token_check")) {
      if (nconf.get("token_check") == 1) {
        tokenCheck = true;
      }
    }

    var mongoose = require("mongoose");
    Helper.ConsoleLog("Server running !!!");
    //config app
    //app.use(morgan('dev'));
    var config = "debug";
    if (nconf.get("deloy")) {
      var deloy = nconf.get("deloy");
      if (deloy.type) {
        config = deloy.type;
      }
    }
    app.set("etag", false);

    // set Req body
    app.use(
      bodyParser.json({
        limit: "50mb",
        extended: true
      })
    );
    app.use(
      bodyParser.urlencoded({
        limit: "50mb",
        extended: true
      })
    );
    //app.use(bodyParser.json());
    app.use(bodyParser());
    app.use((req, res, next) => {
      //console.log("request");
      next();
    });
    app.use(cookieParser());
    /*app.use(cookieSession({
         name: 'session',
         keys: ['onehealth_key'],
         // Cookie Options
         maxAge:   60 * 1000 // 1p hours
         }));*/
    var MemoryStore = session.MemoryStore;
    // app.use(session({
    //     name: 'session',
    //     secret: "1234567890QWERTY",
    //     resave: true,
    //     //store: new FileStore(),
    //     saveUninitialized: true,
    //     expire: 86400
    // }));

    // khai bao thu muc CSS, View tren sv
    app.use("/helper/css", express.static(__dirname + "/helper/css"));
    app.use("/helper/js", express.static(__dirname + "/helper/js"));
    // app.use('/views', express.static(__dirname + '/views'));
    //app.use(express.static(path.join(__dirname, 'views')));
    app.use("/bower_components", express.static(__dirname + "/bower_components"));
    app.use("/assets", express.static(__dirname + "/assets"));
    app.use("/images", express.static(__dirname + "/images"));
    app.use("/client", express.static(__dirname + "/client"));
    app.use("/views", express.static(__dirname + "/client/views"));
    //app.use('/favicon.ico', express.static(__dirname + '/favicon.ico'));
    app.use("/header", express.static(__dirname + "/client/views/layout/header.html"));
    app.use("/footer", express.static(__dirname + "/client/views/layout/footer.html"));
    app.use("/leftMenu", express.static(__dirname + "/client/views/layout/leftMenu.html"));
    app.use("/file", express.static(__dirname + "/out_export"));
    //app.use(morgan("dev", { "stream": logger.stream }));
    var stream = require("./helper/log");
    app.use(
      morgan("dev", {
        stream: stream
      })
    );
    if (config == "debug") {
      app.use(morgan("dev"));
    }
    //var acl = require('./service/acl');
    var common = require("./service/common");

    app.get("/logout", function(req, res) {
      // if(req.session){
      //     req.session.destroy();
      // }
      Helper.ResponseFormat(res, true, {}, "");
    });

    // Print Excel not check permission
    var ExcelUtil = require("./helper/export_helper");
    app.post("/excel", function(req, res, next) {
      ExcelUtil.writeExcel(req.body.one_health_msg);
    });

    app.use(function(req, res, next) {
      res.setHeader("Access-Control-Allow-Origin", "*");
      res.setHeader("Access-Control-Allow-Methods", "GET, POST, OPTIONS, PUT, PATCH, DELETE");
      res.setHeader("Access-Control-Allow-Headers", "X-Requested-With,content-type");
      res.setHeader("Access-Control-Allow-Credentials", true);
      var user = req.cookies.user || "";
      if (req.body && !req.body.one_health_msg) {
        req.body["one_health_msg"] = JSON.parse(JSON.stringify(req.body));
      }
      if (user == "" || req.url == "/") return next();
        common.checkMiddleware(req, res, function(allowNext) {
          allowNext ? next() : Helper.ResponseFormat(res, false, {}, Error.GetError("U025"));
        });

      // next();
    });
    //var session_user;
    /// Connect to mongoDB

    const Cors = require("cors");
    app.use(Cors());

    var database = nconf.get("database");
    if (database) {
      var options = {
        // useMongoClient: true,
        useNewUrlParser: true
      };
      if (database.user && database.password) {
        mongoose.connect(
          "mongodb://" +
            database.user +
            ":" +
            database.password +
            "@" +
            database.host +
            ":" +
            database.port +
            "/" +
            database.database_name,
          options
        );
      } else {
        mongoose.connect("mongodb://" + database.host + ":" + database.port + "/" + database.database_name, options);
      }
    }

    // Map route to App
    //
    var Error = require("./helper/error");
    var session = null;

    app.get("/test", function(req, res) {
      res.send("test pm");
    });

    app.get('/images/dice_game/:name',function(req,res,next){
      var params = req.params;
      var path = `/Users/administrator/Desktop/droh_admin/images/${params.name}`
      res.set('Content-Type', 'image/png');
      let stream = fs.createReadStream(path)
      stream.pipe(res)
    })

    //mongoose.connect("mongodb://localhost/OneHealthDemo");
    // Mongoo connection
    var db = mongoose.connection;
    db.on("error", console.error.bind(console, "connection error:"));
    db.once("open", function() {
      Helper.ConsoleLog("connect to database success!!!");
      var Config = require("./models/config");
      Config.FindOne(function(err, result) {
        if (err) {
          Helper.ConsoleLog("Load config from database error");
          return;
        }

        if (result.length == 0) {
          Helper.ConsoleLog("Please set up config for app.");
        }

        notification_message = result[0].notification_message;
        cash_info = result[0].cash_info;
        Helper.ConsoleLog(result[0].pac_server);
        pac_server = result[0].pac_server;
        his_server = result[0].his_server;
        //  Helper.ConsoleLog(result);
      });
    });
    // Route
    var ErrorcodeRoute = require("./router/errorcode");
    var VersionRoute = require("./router/version");
    var AclRoute = require("./router/acl");
    var UserRoute = require("./router/user");
    var VerifyRoute = require("./router/verify");
    var DepartmentRoute = require("./router/department");
    var SpecialityRoute = require("./router/speciality");
    var QuestionAnswerRoute = require("./router/question_answer");
    var FirebaseTokenRoute = require("./router/fireabase_token");
    var ImageRoute = require("./router/image");
    var AccountRoute = require("./router/account");
    var PaymentHisRoute = require("./router/payment_his");
    var TransactionRoute = require("./router/transaction");
    var RoomRoute = require("./router/room_list");
    var DrugRoute = require("./router/drug");
    var PrescriptionRoute = require("./router/prescription");
    var UnitRoute = require("./router/unit");
    var ServiceRoute = require("./router/service");
    var ParaclinicalRoute = require("./router/paraclinical");
    var LikeHisRoute = require("./router/like_his");
    var CallHisRoute = require("./router/call_history");
    var ChatHisRoute = require("./router/chat_history");
    var RateRoute = require("./router/rate");
    var NapasRoute = require("./router/napas");
    var FeedbackRoute = require("./router/feedback");
    var RoleRoute = require("./router/role");
    var GroupUserRoute = require("./router/group_user");
    var PromotionCodeRoute = require("./router/promotion_code");
    var SymptomRoute = require("./router/symptom");
    var MedicalRecordRoute = require("./router/medical_record");
    var DoctorTitleRoute = require("./router/doctor_title");
    var ConfigRoute = require("./router/config");
    var CompanyInfoRoute = require("./router/company_info");
    var OnlineDetect = require("./router/online_detect");
    var MessengerRoute = require("./router/messenger");
    var IcdRoute = require("./router/icd_code");
    var ProvinceRoute = require("./router/province");
    var DistrictRoute = require("./router/district");
    var WardRoute = require("./router/ward");
    var DeliveryInfoRoute = require("./router/delivery_info");
    var OnePayPaymentRoute = require("./router/1pay_payment");
    var PermissionRoute = require("./router/permission");
    var TopupRoute = require("./router/topup");
    var OHCardRoute = require("./router/oh_card");
    var NewRoute = require("./router/new");
    var galleryRoute = require("./router/gallery");
    var profileRoute = require("./router/profile");
    var seriesExamRoute = require("./router/series_exam");
    var accountingRouter = require("./router/accounting");
    var hisFindRouter = require("./router/HIS_find/search_patient");
    const hisUserRouter = require("./router/his_user");
    var ScheduleModule = require("./schedule_appointment_module/indexRoute");
    const luckeyMoneyRoute = require("./client/views/lucky-money/api.router");
    const VideoCallScheduleRoute = require('./router/video_call_schedule')
    try {
      var HealthServiceRoute = require("./router/health_service");
    } catch (ex) {
      console.log(ex);
    }

    var GroupHealthServiceRoute = require("./router/group_health_service");
    var OrderRoute = require("./router/order");
    var ScheduleRoute = require("./router/schedule");
    var AppointmentRoute = require("./router/appointment");
    const DrugStoreRoute = require("./router/drugstore");
    const AcctWithdrawRoute = require("./router/acct_withdraw");

    // Map route to App
    app.use("/errorcode", ErrorcodeRoute);
    app.use("/version", VersionRoute);
    app.use("/acl", AclRoute);
    app.use("/users", UserRoute);
    app.use("/verify", VerifyRoute);
    app.use("/departments", DepartmentRoute);
    app.use("/specialities", SpecialityRoute);
    app.use("/question-answer", QuestionAnswerRoute);
    app.use("/firebase-token", FirebaseTokenRoute);
    app.use("/images", ImageRoute);
    app.use("/accounts", AccountRoute);
    app.use("/payment-his", PaymentHisRoute);
    app.use("/transactions", TransactionRoute);
    app.use("/rooms", RoomRoute);
    app.use("/drugs", DrugRoute);
    app.use("/prescriptions", PrescriptionRoute);
    app.use("/units", UnitRoute);
    app.use("/services", ServiceRoute);
    app.use("/paraclinical", ParaclinicalRoute);
    app.use("/like", LikeHisRoute);
    app.use("/call-history", CallHisRoute);
    app.use("/chat", ChatHisRoute);
    app.use("/rate", RateRoute);
    app.use("/napas", NapasRoute);
    app.use("/feedbacks", FeedbackRoute);
    app.use("/roles", RoleRoute);
    app.use("/groups", GroupUserRoute);
    app.use("/promotions", PromotionCodeRoute);
    app.use("/symptoms", SymptomRoute);
    app.use("/medical-records", MedicalRecordRoute);
    app.use("/doctor-titles", DoctorTitleRoute);
    app.use("/config", ConfigRoute);
    app.use("/company", CompanyInfoRoute);
    app.use("/online", OnlineDetect);
    app.use("/messenger", MessengerRoute);
    app.use("/icd", IcdRoute);
    app.use("/provinces", ProvinceRoute);
    app.use("/wards", WardRoute);
    app.use("/districts", DistrictRoute);
    app.use("/deliveryInfo", DeliveryInfoRoute);
    app.use("/1pay", OnePayPaymentRoute);
    app.use("/permissions", PermissionRoute);
    app.use("/topup", TopupRoute);
    app.use("/oh-card", OHCardRoute);
    app.use("/schedules", ScheduleRoute);
    app.use("/appointments", AppointmentRoute);
    app.use("/healthService", HealthServiceRoute);
    app.use("/groupHealthService", GroupHealthServiceRoute);
    app.use("/order", OrderRoute);
    app.use("/news", NewRoute);
    app.use("/gallery", galleryRoute);
    app.use("/invoices", require("./router/invoice"));
    app.use("/profiles", profileRoute);
    app.use("/series_exam", seriesExamRoute);
    app.use("/other_hos", ScheduleModule);
    app.use("/lucky-money", luckeyMoneyRoute);
    app.use("/drugstore", DrugStoreRoute);
    app.use("/his-user", hisUserRouter);
    app.use("/his-user", hisUserRouter);
    app.use("/accounting", accountingRouter);
    app.use("/his",hisFindRouter);
    app.use("/acct-withdraw",AcctWithdrawRoute);
    app.use("/video_call_schedule", VideoCallScheduleRoute);
    var Error = require("./helper/error");
    var session = null;

    app.get("/test-1pay", function(req, res) {});
    app.get("/test-code", function(req, res) {
      res.sendFile(__dirname + "/views/testcode.html");
    });

    // Route
    var ErrorcodeRoute = require("./router/errorcode");
    var VersionRoute = require("./router/version");
    // var AclRoute = require("./router/acl");
    var UserRoute = require("./router/user");
    var VerifyRoute = require("./router/verify");
    var DepartmentRoute = require("./router/department");
    var SpecialityRoute = require("./router/speciality");
    var QuestionAnswerRoute = require("./router/question_answer");
    var FirebaseTokenRoute = require("./router/fireabase_token");
    var ImageRoute = require("./router/image");
    var AccountRoute = require("./router/account");
    var PaymentHisRoute = require("./router/payment_his");
    var TransactionRoute = require("./router/transaction");
    var RoomRoute = require("./router/room_list");
    var DrugRoute = require("./router/drug");
    var UnitRoute = require("./router/unit");
    var ServiceRoute = require("./router/service");
    var ParaclinicalRoute = require("./router/paraclinical");
    var LikeHisRoute = require("./router/like_his");
    var CallHisRoute = require("./router/call_history");
    var ChatHisRoute = require("./router/chat_history");
    var RateRoute = require("./router/rate");
    var NapasRoute = require("./router/napas");
    var FeedbackRoute = require("./router/feedback");
    var RoleRoute = require("./router/role");
    var GroupUserRoute = require("./router/group_user");
    var PromotionCodeRoute = require("./router/promotion_code");
    var SymptomRoute = require("./router/symptom");
    var MedicalRecordRoute = require("./router/medical_record");
    var DoctorTitleRoute = require("./router/doctor_title");
    var ConfigRoute = require("./router/config");
    var CompanyInfoRoute = require("./router/company_info");
    var OnlineDetect = require("./router/online_detect");
    var MessengerRoute = require("./router/messenger");
    var IcdRoute = require("./router/icd_code");
    var ProvinceRoute = require("./router/province");
    var DistrictRoute = require("./router/district");
    var WardRoute = require("./router/ward");
    var DeliveryInfoRoute = require("./router/delivery_info");
    var OnePayPaymentRoute = require("./router/1pay_payment");
    var PermissionRoute = require("./router/permission");
    var TopupRoute = require("./router/topup");
    var OHCardRoute = require("./router/oh_card");
    var NewRoute = require("./router/new");
    var galleryRoute = require("./router/gallery");
    //Import Excel
    var ExcelRoute = require("./router/excel.router.js");
    var ReportRoute = require("./router/report.router.js");
    var TakeBloodRoute = require("./router/takeblood");
    var DiceGameRoute = require("./dice_game/router/index");

    try {
      var HealthServiceRoute = require("./router/health_service");
    } catch (ex) {
      console.log(ex);
    }

    var GroupHealthServiceRoute = require("./router/group_health_service");
    var ScheduleRoute = require("./router/schedule");
    var AppointmentRoute = require("./router/appointment");
    const BanThuocQuaToaRoute = require("./router/ban_thuoc_qua_toa");

    // Map route to App
    app.use("/errorcode", ErrorcodeRoute);
    app.use("/version", VersionRoute);
    // app.use("/acl", AclRoute);
    app.use("/users", UserRoute);
    app.use("/verify", VerifyRoute);
    app.use("/departments", DepartmentRoute);
    app.use("/specialities", SpecialityRoute);
    app.use("/question-answer", QuestionAnswerRoute);
    app.use("/firebase-token", FirebaseTokenRoute);
    app.use("/images", ImageRoute);
    app.use("/accounts", AccountRoute);
    app.use("/payment-his", PaymentHisRoute);
    app.use("/transactions", TransactionRoute);
    app.use("/rooms", RoomRoute);
    app.use("/drugs", DrugRoute);
    app.use("/units", UnitRoute);
    app.use("/services", ServiceRoute);
    app.use("/paraclinical", ParaclinicalRoute);
    app.use("/like", LikeHisRoute);
    app.use("/call-history", CallHisRoute);
    app.use("/chat", ChatHisRoute);
    app.use("/rate", RateRoute);
    app.use("/napas", NapasRoute);
    app.use("/feedbacks", FeedbackRoute);
    app.use("/roles", RoleRoute);
    app.use("/groups", GroupUserRoute);
    app.use("/promotions", PromotionCodeRoute);
    app.use("/symptoms", SymptomRoute);
    app.use("/medical-records", MedicalRecordRoute);
    app.use("/doctor-titles", DoctorTitleRoute);
    app.use("/config", ConfigRoute);
    app.use("/company", CompanyInfoRoute);
    app.use("/online", OnlineDetect);
    app.use("/messenger", MessengerRoute);
    app.use("/icd", IcdRoute);
    app.use("/provinces", ProvinceRoute);
    app.use("/wards", WardRoute);
    app.use("/districts", DistrictRoute);
    app.use("/deliveryInfo", DeliveryInfoRoute);
    app.use("/1pay", OnePayPaymentRoute);
    app.use("/permissions", PermissionRoute);
    app.use("/topup", TopupRoute);
    app.use("/oh-card", OHCardRoute);
    app.use("/schedules", ScheduleRoute);
    app.use("/appointments", AppointmentRoute);
    app.use("/healthService", HealthServiceRoute);
    app.use("/groupHealthService", GroupHealthServiceRoute);
    app.use("/news", NewRoute);
    app.use("/gallery", galleryRoute);
    app.use("/invoices", require("./router/invoice"));
    app.use("/oh_foundation", require("./droh_foudation/indexRoute"));
    app.use("/sms", require("./router/sms"));
    app.use("/import", ExcelRoute);
    app.use("/report", ReportRoute);
    app.use("/ban-thuoc-qua-toa", BanThuocQuaToaRoute);
    app.use("/takeblood", TakeBloodRoute);
    app.use("/dice-game", DiceGameRoute);
    app.use("/log",require('./log_module/log.route'));
    app.use("/auto-pay", require('./auto_pay/auto_pay.route'))

    var Error = require("./helper/error");
    var session = null;

    app.get("/test-1pay", function(req, res) {});
    app.get("/test-code", function(req, res) {
      res.sendFile(__dirname + "/views/testcode.html");
    });
    app.get("/", function(req, res) {
      //res.sendFile(__dirname + "/Views/Login.html");
      res.sendFile(__dirname + "/client/views/index.html");
      Helper.ConsoleLog(new Date(Date.now()));
      Helper.ConsoleLog(new Date());
      var currentDate = new Date();
      // Clear old session
      if ((req, session)) {
        if (req.session.user) {
          req.session.user = null;
        }

        if (req.session.permissions) {
          req.session.permissions = null;
        }
      }
      //  Soap.testSoap();
    });

    app.post("/", function(req, res) {
      //res.sendFile(__dirname + "/Views/Login.html");
      res.sendFile(__dirname + "/client/views/index.html");
      Helper.ConsoleLog(new Date(Date.now()));
      Helper.ConsoleLog(new Date());
      var currentDate = new Date();
      req.session.destroy();
      //  Soap.testSoap();
    });

    app.get("/login", function(req, res) {
      res.sendFile(__dirname + "/client/views/login/login.html");
    });

    app.get("/header", function(req, res) {
      res.sendFile(__dirname + "/client/views/layout/header.html");
    });
    app.get("/footer", function(req, res) {
      res.sendFile(__dirname + "/client/views/layout/footer.html");
    });

    app.get("/leftMenu", function(req, res) {
      res.sendFile(__dirname + "/client/views/layout/leftMenu.html");
    });

    app.get("/queryOnePayContent", function(req, res) {
      res.sendFile(__dirname + "/client/views/manage_system/checkout_payment/onepay.html");
    });

    app.get("/queryEpayContent", function(req, res) {
      res.sendFile(__dirname + "/client/views/manage_system/checkout_payment/epay.html");
    });

    app.get("/queryAlePayContent", function(req, res) {
      res.sendFile(__dirname + "/client/views/manage_system/checkout_payment/alepay.html");
    });

    app.get('/searchVoucherInfo', function(req, res) {
      res.sendFile(__dirname + '/client/views/search_voucher/voucher_part.html');
    });

    app.get('/searchPromotionInfo', function(req, res) {
      res.sendFile(__dirname + '/client/views/search_voucher/promotion_part.html');
    });

    app.get("/paging", function(req, res) {
      res.sendFile(__dirname + "/client/views/layout/paging.html");
    });

    app.get("/SignUpCheckPin", function(req, res) {
      res.sendFile(__dirname + "/views/SignUpCheckPin.html");
    });

    app.get("/testpay", function(req, res) {
      res.sendFile(__dirname + "/views/testGooglePay.html");
    });

    app.get("/excel/:filename", function(req, res) {
      var filename = req.params.filename;
      if (filename) {
        res.sendFile(__dirname + "/out_export/" + filename);
      }
    });

    app.post("/createPreviewHtml", function(req, res) {
      if (req.body) {
        if (req.body.content) {
          var data =
            "<html><head>" +
            '<meta name="viewport" content="width=device-width, initial-scale=1">' +
            '<link rel="stylesheet" href="bower_components/bootstrap/dist/css/bootstrap.css" type="text/css" />' +
            '<script src="bower_components/jquery/dist/jquery.js"></script>' +
            '<script src="bower_components/bootstrap/dist/js/bootstrap.js"></script>' +
            '<script src="bower_components/angular/angular.js"></script>' +
            '</head><body class="container">' +
            req.body.content +
            "</body>" +
            '<script> window.onload = onLoadPage();function onLoadPage(){var list = document.getElementsByTagName("img");if( list && list.length > 0){for(var i =0; i < list.length;i++){list[i].className  = "img-responsive";}}}</script> </html>';
          fs.writeFileSync(appRoot + "/views/previewHtml.html", data, "utf8");
          res.send(true);
        } else {
          res.send(false);
        }
      } else {
        res.send(false);
      }
    });

    app.get("/previewHtml", function(req, res) {
      res.sendFile(appRoot + "/views/previewHtml.html");
    });

    var Validator = require("./helper/validator");

    app.post("/", function(req, res) {
      var phone = req.body.phone;
      var result = false;
      result = Validator.isEmpty(phone);
      res.send(result);
    });

    app.get("/SignUp", function(req, res) {
      res.sendFile(__dirname + "views/SignUp.html");
    });

    app.get("/MenuMain", function(req, res) {
      res.sendFile(__dirname + "/views/MenuMain.html");
    });

    var Helper = require("./helper/helper");
    var ErrorModel = require("./models/errorcode");
    try {
      Helper.CheckFolderImage();
      ErrorModel.writeFile();
    } catch (ex) {
      console.log(ex);
    }

    var Error = require("./helper/error");

    /*app.post("/push-notification",function (req,res) {
                 var body = Helper.RequestFormatBody(req);
                 Helper.ConsoleLog(body);
                 if (!body.result){
                 Helper.ResponseFormat(res,false,{},Error.GetError("001","Request invalid format"));
                 return;
                 }
        
                 })*/
    //catch
    app.use(function(req, res) {
      res.sendStatus(404);
    });
  }


  process.on("uncaughtException", function(err) {
    Helper.ConsoleLog("Server have error exception.");
    console.error(err);
    //cluster.fork();
  });
} catch (e) {
  console.error(e);
}
module.exports = app;
