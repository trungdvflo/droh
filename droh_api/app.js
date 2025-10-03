/**
 * Created by Admin on 3/14/2017.
 */

// Helper
try {
  var cluster = require('cluster');
  var workers = require('os').cpus().length * 2;
  var path = require('path');

  global.notification_message = {};
  global.versions = [];
  global.cash_info = {};
  global.list_online = [];
  global.pac_server = {};
  global.his_server = {};
  global.drfitness = {};
  global.internalToken = '';
  global.appRoot = path.resolve(__dirname);
  process.env.NODE_TLS_REJECT_UNAUTHORIZED = '0';

  var schedule = require('./promotion_module/schedule');
  var dev = true;
  if (cluster.isMaster) {
    //Helper.ConsoleLog('start cluster with %s workers', workers);
    if (dev) workers = 1;
    var s = 0;
    //    if (workers > 3) s = workers - 3;

    for (var i = 0; i < workers; ++i) {
      var worker = cluster.fork().process;
      console.log('server %s started.', worker.pid);
      if (i == s) {
        schedule.ChangeExpire();
        schedule.NotiBeforeExpire();
      }
    }

    cluster.on('exit', function (worker) {
      console.log('server %s died. restart...', worker.process.pid);
      cluster.fork();
    });
  } else {
    var workerID = cluster.worker.id;
    if (workerID == 1 || dev) {
      global.isMaster = true;
    } else {
      global.isMaster = false;
    }
    if (dev) {
      schedule.ChangeExpire();
      schedule.NotiBeforeExpire();
    }
    /*global.notification_message = {};
        global.versions = []
        global.cash_info = {};
        global.list_online = [];
        global.pac_server = {};
        global.his_server = {};
        global.drfitness = {}
        global.internalToken = "";*/
    var TokenSecuriy = require('./helper/token_security');
    var fs = require('fs');
    // Check Logs file
    var Error = require('./helper/error');
    try {
      if (!fs.existsSync(appRoot + '/logs')) {
        fs.mkdirSync(appRoot + '/logs');
      }
    } catch (ex) {
      console.log(ex);
    }

    var storagePres = path.join(__dirname, './prescription/storage');
    if (!fs.existsSync(storagePres)) {
      fs.mkdirSync(storagePres);
    }

    // config file
    var nconf = require('nconf');
    nconf
      .argv()
      .env()
      .file({
        file: appRoot + '/config/config.json'
      });
    var Helper = require('./helper/helper');
    var Soap = require('./helper/soap');
    var express = require('express');
    var timeout = require('connect-timeout')
    var cors = require('cors');
    var app = express();
    const swaggerUI = require('swagger-ui-express');
    const YAML = require('yamljs');
    const swaggerDocument = YAML.load(path.join(__dirname, '/swag-doc/swagger.yaml'));
    var addRequestId = require('express-request-id')();
    app.use(addRequestId);
    app.use(timeout('90s'));

    app.use(function (req, res, next) {
      req.headers.id = req.id
      next();
    })
    // app.use((req, res, next) => {
    //   setTimeout(() => res.end(), 1000);
    //   next();
    // });
    var option = {};
    try {
      var https = {
        key: './key/_.onehealth.vn.key',
        cert: './key/onehealthvn.crt',
        ca_bundle: './key/_.onehealth.vn-bundle.crt'
      };

      if (nconf.get('https_setup')) {
        https = nconf.get('https_setup');
      }
      options = {
        key: fs.readFileSync(https.key),
        cert: fs.readFileSync(https.cert),
        ca: [
          fs.readFileSync(https.ca_bundle) // PEM format
        ]
      };
    } catch (ex) {
      console.log(ex);
    }

    var startHttps = false;
    if (nconf.get('check_https')) {
      if (nconf.get('check_https') == 1) {
        startHttps = true;
      }
    }
    if (startHttps) {
      console.log('Server running https');
      var server = require('https').createServer(options, app);
    } else {
      var server = require('http').createServer(app);
    }
    var bodyParser = require('body-parser');

    // express session
    var cookieSession = require('cookie-session');
    var session = require('express-session');
    // cookie parser
    var cookieParser = require('cookie-parser');
    // cors
    var cors = require('cors');
    const compression = require('compression');

    // access file
    //var fs = require('fs');

    /*nconf.save(function (err) {
         fs.readFile('config/config.json', function (err, data) {
         console.dir(JSON.parse(data.toString()))
         });
         });*/
    var serverConf = nconf.get('server');
    const { redisClient } = require('./helper/redis_connect');
    if (serverConf) {
      server.listen(process.env.PORT || serverConf.port, () => {
        console.log(`Server is starting on port ${process.env.PORT}`);
        redisClient.flushdb();
      });
    } else {
      server.listen(process.env.PORT || 3000, () => {
        console.log(`Server is starting on port ${process.env.PORT}`);
        redisClient.flushdb();
      });
    }
    var tokenCheck = false;
    if (nconf.get('token_check')) {
      if (nconf.get('token_check') == 1) {
        tokenCheck = true;
      }
    }

    var mongoose = require('mongoose');
    Helper.ConsoleLog('Server running !!!');
    //
    try {
      Helper.CheckFolder();
    } catch (ex) {
      console.log(ex);
    }
    //config app
    const morgan = require('morgan');
    const LogV3 = require('./helper/log_v3')

    var config = 'debug';
    if (nconf.get('deloy')) {
      var deloy = nconf.get('deloy');
      if (deloy.type) {
        config = deloy.type;
      }
    }

    // app.use(function(req, res, next) {
    //   //console.log("req log == ",req);
    //   //req.setEncoding('utf8');
    //   next();
    // });

    app.use(compression());
    app.use(cors());
    app.set('etag', false);
    // Log request info 


    // var request = require('request');
    // app.get('/timeout',function(req,res){
    //   console.log("request begin")
    //   var requestError = request({
    //     url : 'http://localhost:9000/timeout',
    //     method : 'GET',
    //     timeout : 30000
    //   },function (error, response, body) {
    //     console.log(error, response, body);
    //     res.send(error);
    //   })
    //   .on('error', function(err) {
    //     console.log("error there")
    //     console.log(err)
    //     //res.send(true)
    //   })
    // })
    app.use('/api-docs', swaggerUI.serve, swaggerUI.setup(swaggerDocument, { explorer: false }));

    // set Req body
    //app.use(bodyParser())
    app.use(function (req, res, next) {
      var params = req.params || {};
      var header = req.headers || {};
      //console.log("params == ", JSON.stringify(params));
      //console.log("headers == ", JSON.stringify(header));
      next();
    });

    app.get('/replace-user', async function (req, res, next) {
      var userModel = require('./models/user');
      var users = await userModel.Model.find(
        {},
        {
          _id: 1,
          username: 1,
          username2: -1
        }
      );
      users.forEach(user => {
        user.username2 = user.username;
        console.log('user.username2  ', user.username2);
        userModel.Model.update(
          {
            _id: user._id
          },
          {
            $set: {
              username2: user.username2
            }
          }
        ).then(success => console.log(success));
      });
      res.send(true);
    });

    app.get('/conver-number', async function (req, res, next) {
      var listPhone = require('./convert_phone_number');
      var userModel = require('./models/user');
      var users = await userModel.Model.find(
        {},
        {
          _id: 1,
          username: 1,
          username2: 1
        }
      );
      users.forEach(user => {
        for (var i = 0; i < listPhone.length; i++) {
          console.log('user.username2 ==', user.username2);
          console.log(
            'user.username2.indexOf(listPhone[i].old) ',
            user.username2.indexOf(listPhone[i].old),
            listPhone[i].old,
            user.username2
          );
          if (user.username2.indexOf(listPhone[i].old) == 0) {
            user.username2 = user.username2.replace(listPhone[i].old, listPhone[i].new_number);
            userModel.Model.update(
              {
                _id: user._id
              },
              {
                $set: {
                  username2: user.username2
                }
              }
            ).then(result => console.log(result));
          }
        }
      });
      res.send(listPhone);
    });
    // app.use(bodyParser.text())
    //app.use(bodyParser.raw());
    //app.use(bodyParser.raw());
    //app.use(bodyParser.text({ type: 'text/plain' }))

    // app.use(function (req, res, next) {
    //     console.log("req.body text == ", JSON.stringify(req.body));
    //     next();
    // })

    // app.use(bodyParser.raw())
    // app.use(function (req, res, next) {
    //     console.log("req.body raw == ", JSON.stringify(req.body));
    //     next();
    // })
    // app.use(bodyParser.json());
    // app.use(function (req, res, next) {
    //     console.log("req.body json == ", JSON.stringify(req.body));
    //     next();
    // })
    //app.use(bodyParser.text({ type: 'text/plain' }))
    app.use(
      bodyParser.json({
        limit: '50mb',
        extended: true
      })
    );
    app.use(
      bodyParser.urlencoded({
        limit: '50mb',
        extended: true
      })
    );
    // app.use(
    //   bodyParser.json({
    //     limit: '50mb',
    //     extended: true
    //   })
    // );

    app.use(function (err, req, res, next) {
      // ⚙️ our function to catch errors from body-parser
      if (err instanceof SyntaxError && err.status === 400 && 'body' in err) {
        // do your own thing here 👍
        res.status(200).send({
          result: 'false',
          one_health_msg: {},
          status: 200,
          error: {
            code: 'InvalidFormat',
            message: 'Invalid format.'
          }
        });
      } else next();
    });
    //app.use(bodyParser.text({defaultCharset: 'utf-8'}));

    //app.use(bodyParser());

    app.use(cookieParser());
    // app.use(cors());
    /*app.use(cookieSession({
         name: 'session',
         keys: ['onehealth_key'],
         // Cookie Options
         maxAge:   60 * 1000 // 1p hours
         }));*/
    // var MemoryStore = session.MemoryStore;
    /* app.use(session({
             name: 'app.sid',
             secret: "1234567890QWERTY",
             resave: true,
             store: new MemoryStore(),
             saveUninitialized: true,
             cookie: {
                 maxAge: 60000// 1 min
             }
         }));*/
    // khai bao thu muc CSS, View tren sv
    //require('./helper/log_v2');
    // app.get("/test-timeout", function (req, res, next) {

    // })

    // app.get("/test-req-timeout",function(req,res,next){
    //   Helper.RequestPromise({
    //     url : 'http://localhost:3000/test-timeout',
    //     method : "GET",
    //     timeout : 10000
    //   })
    // })
    app.use(morgan(function (tokens, req, res) {
      if (tokens.url(req, res).indexOf('/video-call-schedule/jobs') >= 0) {
        return undefined;
      }
      let format = `
        REQUEST_ID : ${req.headers.id},
        METHOD : ${tokens.method(req, res)},
        URL : ${ tokens.url(req, res)},
        STATUS : ${tokens.status(req, res)},
        CONTENT-LENGHT : ${tokens.res(req, res, 'content-length')},
        RESPONSE-TIME : ${tokens['response-time'](req, res)} ms,
        HEADER : ${ JSON.stringify(req.headers)},
        BODY : ${ (req.body && typeof req.body == 'object' && req.body != null) ? JSON.stringify(req.body) : {}}
      `
      return format;
    }, { stream: LogV3.stream }));


    if (process.env.ENV === 'production') {
      // const stream = require('./helper/log_v3');
      // app.use(
      //   morgan('dev', {
      //     stream: stream
      //   })
      // );

    } else {
      // app.use(morgan('dev'));
    }

    app.use('/helper/css', express.static(__dirname + '/helper/css'));
    app.use('/helper/js', express.static(__dirname + '/helper/js'));
    // app.use('/views', express.static(__dirname + '/views'));
    //app.use(express.static(path.join(__dirname, 'views')));
    app.use('/bower_components', express.static(__dirname + '/bower_components'));
    app.use('/assets', express.static(__dirname + '/assets'));
    app.use('/client', express.static(__dirname + '/client'));
    app.use('/views', express.static(__dirname + '/client/views'));
    app.use('/hos_resource', express.static(__dirname + '/schedule_appointment/resource'));
    app.get('/medifast-intro', (req, res) => {
      res.sendFile(__dirname + '/medifast.html')
    })

    app.get("/medifast", (req, res) => {
      let mediConst = require('./medifast.const');
      res.send({
        result : true,
        one_health_msg: {
          active: mediConst.active,
          list_service: mediConst.list_service
        }
      })
    })

    var API_DRKHOA = require('./HIS_API/index.drkhoa');

    app.use('/drkhoa_api', API_DRKHOA);
    // intro DROH
    app.get('/intro', function (req, res) {
      res.sendFile(__dirname + '/intro/intro.html');
    });
    app.use(function (req, res, next) {
      //Helper.ConsoleLog("session user: %s", req.session.user);
      //Helper.ConsoleLog("session action: %s", req.session.action);
      //Helper.ConsoleLog("session expires: ", req.session.cookie._expires);
      //if (req.session.cookie._expires) {
      //   var currentDate = new Date();
      //   if (currentDate > req.session.cookie._expires) {
      //        Helper.ConsoleLog("session is expired !!!");
      //   }
      // }
      //if(req.session.user){
      //delete all headers related to cache
      //req.headers['if-none-match'] = '';
      ///req.headers['if-modified-since'] = '';
      //Helper.ConsoleLog("current time")
      //Helper.ConsoleLog(new Date());

      res.setHeader('Access-Control-Allow-Origin', '*');
      res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS, PUT, PATCH, DELETE');
      res.setHeader('Access-Control-Allow-Headers', '*');
      res.setHeader('Access-Control-Allow-Credentials', true);
      // res.setHeader('Content-Type', 'application/json');
      var header = req.headers;
      if (versions && (header.platform == 'android' || header.platform == 'ios')) {
        if (header.app_code) {
          if (!header.app_version || !header.platform || !header.type) {
            Helper.ResponseFormat(
              res,
              false,
              {},
              Helper.ResponseFormat(res, false, {}, Error.GetError('E002', 'Version not found.'))
            );
            return;
          }

          var currentVersion = null;
          for (var i = 0; i < versions.length; i++) {
            var version = versions[i];
            if (
              header.app_code == version.app_code &&
              header.type == version.type &&
              header.platform == version.platform
            ) {
              currentVersion = version;
              break;
            }
          }

          if (!currentVersion) {
            Helper.ResponseFormat(
              res,
              false,
              {},
              Helper.ResponseFormat(res, false, {}, Error.GetError('E002', 'Version not found.'))
            );
            return;
          }

          res.version = currentVersion;
        }
      }
      next();
      /* }else{
             res.redirect("/");
             }*/
    });

    var session_user;

    /// Connect to mongoDB
    var database = nconf.get('database');
    if (database) {
      var options = {
        // useMongoClient: true,
        // connectTimeoutMS: 500000,
        // socketTimeoutMS: 100,
        keepAlive: true,
        reconnectTries: 30000,
        autoReconnect: true
      };
      if (database.user && database.password) {
        mongoose.connect(
          'mongodb://' +
          database.user +
          ':' +
          database.password +
          '@' +
          database.host +
          ':' +
          database.port +
          '/' +
          database.database_name,
          options
        );
      } else {
        mongoose.connect('mongodb://' + database.host + ':' + database.port + '/' + database.database_name, options);
      }
    } else {
      mongoose.connect('mongodb://localhost/OneHealthDemo', {
        // useMongoClient: true
      });
    }

    //mongoose.connect("mongodb://localhost/OneHealthDemo");
    var db = mongoose.connection;
    db.on('error', function (err) {
      console.error(err);
    });

    db.on('reconnected', function (err) {
      console.log('Reconnected database success !!!');
    });

    db.once('open', function () {
      Helper.ConsoleLog('connect to database success!!!');
      var Config = require('./models/config');
      Config.FindOne(function (err, result) {
        if (err) {
          Helper.ConsoleLog('Load config from database error');
          return;
        }

        if (result.length == 0) {
          Helper.ConsoleLog('Please set up config for app.');
        }

        notification_message = result[0].notification_message;
        cash_info = result[0].cash_info;
        versions = result[0].versions;
        Helper.ConsoleLog(result[0].pac_server);
        pac_server = result[0].pac_server;
        his_server = result[0].his_server;

        drfitness = result[0].drfitness;
        Helper.ConsoleLog(drfitness);

        //  Helper.ConsoleLog(result);
      });
    });

    // Define global object property
    Object.defineProperty(Array.prototype, 'groupTicket', {
      enumerable: false,
      value: function (key) {
        let map = {};
        this.map(e => ({
          k: key(e),
          d: e
        })).forEach(e => {
          map[e.k] = map[e.k] || [];
          //delete(e.d.ticket_id);
          map[e.k].push(e.d);
        });
        return Object.keys(map).map(k => ({
          ticket_id: k,
          total_price: map[k].reduce(function (a, b) {
            return b['paid'] !== 1 ? a + b['normal_price'] * b['quantity'] : a;
          }, 0),
          ticket_items: map[k].filter(item => item && item.paid !== 1)
        }));
      }
    });

    // Route
    var UserRoute = require('./router/user');
    var VerifyRoute = require('./router/verify');
    var DepartmentRoute = require('./router/department');
    var SpecialityRoute = require('./router/speciality');
    var QuestionAnswerRoute = require('./router/question_answer');
    var FirebaseTokenRoute = require('./router/fireabase_token');
    var ImageRoute = require('./router/image');
    var AccountRoute = require('./router/account');
    var PaymentHisRoute = require('./router/payment_his');
    var TransactionRoute = require('./router/transaction');
    var RoomRoute = require('./router/room_list');
    var DrugRoute = require('./router/drug');
    var PrescriptionRoute = require('./router/prescription');
    var UnitRoute = require('./router/unit');
    var ServiceRoute = require('./router/service');
    var ParaclinicalRoute = require('./router/paraclinical');
    var LikeHisRoute = require('./router/like_his');
    var CallHisRoute = require('./router/call_history');
    var RateRoute = require('./router/rate');
    var NapasRoute = require('./router/napas');
    var FeedbackRoute = require('./router/feedback');
    var RoleRoute = require('./router/role');
    var GroupUserRoute = require('./router/group_user');
    var PromotionCodeRoute = require('./router/promotion_code');
    var SymptomRoute = require('./router/symptom');
    var MedicalRecordRoute = require('./router/medical_record');
    var DoctorTitleRoute = require('./router/doctor_title');
    var ConfigRoute = require('./router/config');
    var CompanyInfoRoute = require('./router/company_info');
    var OnlineDetect = require('./router/online_detect');
    var MessengerRoute = require('./router/messenger');
    var IcdRoute = require('./router/icd_code');
    var ProvinceRoute = require('./router/province');
    var DistrictRoute = require('./router/district');
    var WardRoute = require('./router/ward');
    var DeliveryInfoRoute = require('./router/delivery_info');
    var OnePayPaymentRoute = require('./router/1pay_payment');
    var OHCardRoute = require('./router/oh_card');
    var ScheduleRoute = require('./router/schedule');
    var AppointmentRoute = require('./router/appointment');
    var HealthServiceRoute = require('./router/health_service');
    var GroupHealthServiceRoute = require('./router/group_health_service');
    var OrderRoute = require('./router/order');
    var TermsOfServiceRoute = require('./router/terms_of_service');
    var promotionApi = require('./promotion_module/indexRoutes');
    var InvoiceRoute = require('./router/invoice');
    //user groups
    var PublicUserGroups = require('./groups_user/index');
    // Schedule appointment
    var moduleScheduleAppointment = require('./schedule_appointment/indexRoute');
    const PrescriptionModule = require('./prescription/router/index');
    const AdvertisementRoute = require('./apis/advertisement/route');
    //Take Blood
    const ModuleTakeBloodRoute = require('./takeblood/indexRoute');
    const SendSMSWhenCreateOrder = require('./send-sms/route');
    const API_HIS = require('./HIS_API/index');
    const AutoPayServiceRoute = require('./THU_HO_APIs/auto_pay_service/routes')
    const OnePayRoute = require('./router/onepay')
    // const RetriveEpayDataRoute = require("./apis/epay/route");

    // document
    if (process.env.ENV !== 'production') {
      const swaggerUI = require('swagger-ui-express');
      const YAML = require('yamljs');
      const swaggerDocument = YAML.load(path.join(__dirname, '/swag-doc/swagger.yaml'));
      app.use('/api-docs', swaggerUI.serve, swaggerUI.setup(swaggerDocument, { explorer: false }));
    }
    const VideoCallSchedule = require('./video_call_schedule')

    // app.use((req, res, next) => {
    //   console.log('---- clientData: ', JSON.stringify(req.body, null, 2));
    //   next();
    // });
    // Map route to App
    app.use('/auto-pay-service-config', AutoPayServiceRoute);
    app.use('/order-notify', SendSMSWhenCreateOrder);
    app.use('/his_api', API_HIS);
    app.use('/users', UserRoute);
    app.use('/verify', VerifyRoute);
    app.use('/departments', DepartmentRoute);
    app.use('/specialities', SpecialityRoute);
    app.use('/question-answer', QuestionAnswerRoute);
    app.use('/firebase-token', FirebaseTokenRoute);
    app.use('/images', ImageRoute);
    app.use('/accounts', AccountRoute);
    app.use('/payment-his', PaymentHisRoute);
    app.use('/transactions', TransactionRoute);
    app.use('/rooms', RoomRoute);
    app.use('/drugs', DrugRoute);
    app.use('/prescriptions', PrescriptionRoute);
    app.use('/units', UnitRoute);
    app.use('/services', ServiceRoute);
    app.use('/paraclinical', ParaclinicalRoute);
    app.use('/like', LikeHisRoute);
    app.use('/call-history', CallHisRoute);
    app.use('/rate', RateRoute);
    app.use('/napas', NapasRoute);
    app.use('/feedbacks', FeedbackRoute);
    app.use('/roles', RoleRoute);
    app.use('/groups', GroupUserRoute);
    app.use('/promotions', PromotionCodeRoute);
    app.use('/symptoms', SymptomRoute);
    app.use('/medical-records', MedicalRecordRoute);
    app.use('/doctor-titles', DoctorTitleRoute);
    app.use('/config', ConfigRoute);
    app.use('/company', CompanyInfoRoute);
    app.use('/online', OnlineDetect);
    app.use('/messenger', MessengerRoute);
    app.use('/icd', IcdRoute);
    app.use('/provinces', ProvinceRoute);
    app.use('/wards', WardRoute);
    app.use('/districts', DistrictRoute);
    app.use('/deliveryInfo', DeliveryInfoRoute);
    app.use('/1pay', OnePayPaymentRoute);
    app.use('/oh-card', OHCardRoute);
    app.use('/schedules', ScheduleRoute);
    app.use('/appointments', AppointmentRoute);
    app.use('/healthService', HealthServiceRoute);
    app.use('/groupHealthService', GroupHealthServiceRoute);
    app.use('/order', OrderRoute);
    app.use('/ai-service', require('./router/ai_service'));
    app.use(
      '/api',
      (req, res, next) => {
        console.log('ahihaiahiaih');
        next();
      },
      [promotionApi, PublicUserGroups, PrescriptionModule]
    );
    app.use('/invoices', InvoiceRoute);
    app.use('/profiles', require('./router/profile'));
    app.use('/epay', require('./router/epay_payment'));
    app.use('/nganluong', require('./router/nganluong'));
    app.use('/onepay', OnePayRoute);
    app.use('/qc', AdvertisementRoute);
    // app.use("/retrive-epay-data", RetriveEpayDataRoute);

    app.use('/terms', TermsOfServiceRoute);
    app.use('/oh_foundation', require('./droh_foudation/indexRoute'));
    app.use('/other_hos/', moduleScheduleAppointment);
    app.use('/lucky-money', require('./lixitet/route'));
    app.use('/take_blood', ModuleTakeBloodRoute);
    app.use('/sample', require('./router/template_question'));
    app.use('/pac_api', require('./pac_api/pac.route'));
    app.use('/video-call-schedule', VideoCallSchedule.Route)
    app.use('/pay_web',require('./HIS_API/index.droh'))
    // ------ URBOX ------
    const UrBoxRoute = require('./urbox/route');
    app.use('/urbox', UrBoxRoute);
    app.use('/health_declaration',require('./health_declaration/health_declaration.route'))
   

    const { UpdateUrboxDaily } = require('./urbox/auto_update');
    // UpdateUrboxDaily.start();
    // ------ URBOX ------

    // API DOCS
    app.use(express.static(__dirname + '/apidoc/'));
    app.use('/apidoc', (req, res, next) => {
      res.sendFile(path.resolve(__dirname + '/apidoc/index.html'));
    });

    if (dev || cluster.worker.id == 1) {
      require('./droh_foudation/crontab');
    }

    var SMSService = require('./service/sms');
    var ErrUtil = require('./error_code');
    var SMSController = require('./controllers/sms')
    app.get('/get-sms', SMSController.LIST)
    app.post('/send-sms', async function (req, res) {
      try {
        // // Authen here
        var secret = 'eaa20f546e1b7854c92e5a5733dd7f8c';
        var token = req.headers.sms_token || '';
        // var token = await TokenSecuriy.JWTGenToken(secret,{ source : 'sms' });
        var isSuccess = await TokenSecuriy.JWTVerify(token, secret);
        var data = req.body.one_health_msg ? req.body.one_health_msg : {};
        // var data = {
        //   phones : [],
        //   content : "STAt"
        // }

        if (!isSuccess) {
          return Helper.successHandler(res, true, 500, {}, ErrUtil.GetERR('InvalidFormat', 'vi', 'Token Invalid'));
        }

        if (!data.phones) {
          return Helper.successHandler(res, true, 500, {}, ErrUtil.GetERR('InvalidFormat', 'vi'));
        }

        console.log('query.phones ', data.phones);

        var phones = data.phones;
        var result = [];
        if (phones && phones.length > 0)
          for (let i = 0; i < phones.length; i++) {
            let phone = phones[i];
            var resultSMS = await SMSService.SendSMS(phone, data.content, { send: true });
            result.push({
              // error: resultSMS,
              phone: phone
            });
          }

        Helper.successHandler(res, true, 200, result);
      } catch (ex) {
        console.error(ex);
        Helper.successHandler(res, false, 500, {}, ErrUtil.GetERR('ProblemData', 'vi'));
      }
    });
    // app.use('/apis', PublicUserGroups);

    //
    app.get('/api/auth', (req, res, next) => {
      res.send(req.user);
    });

    var Error = require('./helper/error');
    var session = null;

    app.get('/test-1pay', function (req, res) {
      /*Sevice_1pay.CardCharging({ type : "mobifone" , pin : "594040024773", serial : "35971000000474"},function (err,result) {
                if(err){
                    res.send(err);
                    return;
                }
     
                res.send(result);
            })*/
    });

    // Auto update profile
    var UserModel = require('./models/user');
    app.get('/gen-keyword', function (req, res) {
      UserModel.Model.find({
        first_name: {
          $ne: ''
        }
      }).then(function (result) {
        result.forEach(function (item) {
          console.log('item id', item._id);
          if (item.first_name) {
            try {
              UserModel.Model.findOneAndUpdate(
                {
                  _id: item._id
                },
                {
                  $set: {
                    first_name: item.first_name
                  }
                }
              )
                .then(function (result) {
                  console.log('result ', result);
                })
                .catch(function (err) {
                  console.log('error ', err);
                });
              /*UserModel.Model.find({}).exec(function(data){
    
    
                                for(var user in data){
                                    user.save();
                                    if(user);
                                    break
                                }
    
                            })*/
            } catch (ex) {
              console.log(ex);
            }
          }
        });
      });

      res.send(true);
    });

    var crypto = require('crypto');
    app.post('/test-token', function (req, res) {
      var tokenServer = '';
      var current = Helper.GetCurrentDate();
      if (req.body.key) {
        var key = req.body.key;
        var strHash = req.body.request_key + current.getTime().toString();
        tokenServer = crypto
          .createHmac('sha256', key)
          .update(strHash)
          .digest('hex');
      }

      res.send({
        token: tokenServer,
        time: current.getTime()
      });
    });

    app.get('/currentTime', function (req, res) {
      var currentTime = Helper.GetCurrentDate();
      res.send(currentTime);
    });

    app.get('/web', function (req, res) {
      res.sendFile(__dirname + '/client/views/index_health_service.html');
    });

    app.get('/test-code', function (req, res) {
      res.sendFile(__dirname + '/views/testcode.html');
    });
    app.get('/', function (req, res) {
      //res.sendFile(__dirname + "/Views/Login.html");
      res.sendFile(__dirname + '/client/views/index.html');
      Helper.ConsoleLog(new Date(Date.now()));
      Helper.ConsoleLog(new Date());
      var currentDate = new Date();
      //  Soap.testSoap();
    });

    app.post('/', function (req, res) {
      //res.sendFile(__dirname + "/Views/Login.html");
      res.sendFile(__dirname + '/client/views/index.html');
      Helper.ConsoleLog(new Date(Date.now()));
      Helper.ConsoleLog(new Date());
      var currentDate = new Date();
      //  Soap.testSoap();
    });

    app.get('/login', function (req, res) {
      req.session.action = 'login';
      req.session.destroy();
      res.sendFile(__dirname + '/client/views/login/login.html');
    });

    app.get('/header', function (req, res) {
      res.sendFile(__dirname + '/client/views/layout/header.html');
    });
    app.get('/footer', function (req, res) {
      res.sendFile(__dirname + '/client/views/layout/footer.html');
    });

    app.get('/leftMenu', function (req, res) {
      res.sendFile(__dirname + '/client/views/layout/leftMenu.html');
    });

    app.get('/SignUpCheckPin', function (req, res) {
      res.sendFile(__dirname + '/views/SignUpCheckPin.html');
    });

    app.get('/testpay', function (req, res) {
      res.sendFile(__dirname + '/views/testGooglePay.html');
    });

    var Validator = require('./helper/validator');

    app.post('/', function (req, res) {
      var phone = req.body.phone;
      var result = false;
      result = Validator.isEmpty(phone);
      res.send(result);
    });

    app.get('/SignUp', function (req, res) {
      res.sendFile(__dirname + 'views/SignUp.html');
    });

    app.get('/MenuMain', function (req, res) {
      res.sendFile(__dirname + '/views/MenuMain.html');
    });

    TokenSecuriy.RefeshInternalKey();
    setInterval(function () {
      TokenSecuriy.RefeshInternalKey();
    }, 1000 * 60 * 30);
    app.get('/internal-token', function (req, res, next) {
      //console.log("request" , req);
      //console.log("headers ",req.headers);
      var authorization = req.headers.authorization;
      var base64Decode = '';
      var authInfo = [];
      if (authorization) {
        authorization = authorization.replace('Basic', '').trim();
        base64Decode = new Buffer(authorization, 'base64').toString('utf8');
        authInfo = base64Decode.split(':');
      }

      /*res.header = {
                "Cache-Control": "no-cache, no-store, must-revalidate",
                'content-type': 'application/json'
            }*/

      res.header({
        'Cache-Control': 'private, no-cache, no-store, must-revalidate, proxy-revalidate, max-age=0',
        Pragma: 'no-cache',
        'Surrogate-Control': 'no-store',
        Expires: 0
      });

      if (authInfo.length > 1) {
        if (authInfo[0].toString().toLowerCase() == 'dev' && authInfo[1].toString().toLowerCase() == '123456') {
          res.send({
            error: null,
            result: 'true',
            one_health_msg: {
              token: internalToken
            }
          });
        }
      } else {
        res
          .send({
            error: 'Authentication fail !!!',
            result: 'false',
            one_health_msg: {}
          })
          .status(500);
      }
    });

    app.get('/testtest', function (req, res) {
      res.send(true);
    });

    var PromotionModel = require('./models/promotion_code');
    var accountModel = require('./models/account');
    app.get('/change-point', function (req, res) {
      // Script change credit to point
      /*console.log("change-point");
            PromotionModel.Model.aggregate([
                {
                    $match: { status: 1, users: { $ne: null } }
                },
                {
                    $project: {
                        userInputCount: { $size: "$users" },
                        status: 1,
                        credit: 1,
                        users: 1
                    }
                },
                {
                    $match: { userInputCount: { $gt: 0 } }
                },
                {
                    $lookup: {
                        from: "users",
                        localField: "users",
                        foreignField: "_id",
                        as: "users"
                    }
                },
                {
                    $unwind: { path: "$users" }
                },
                {
                    $lookup: {
                        from: "accounts",
                        localField: "users._id",
                        foreignField: "user",
                        as: "account"
                    }
                },
                {
                    $unwind: {
                        path: "$account",
                        preserveNullAndEmptyArrays: true
                    }
                },
                {
                    $project: {
                        user: "$users._id",
                        credit: "$credit",
                        accountId: "$account._id",
                        balance: "$account.balance",
                        point: "$account.point"
                    }
                },
                {
                    $group: {
                        _id: "$user",
                        totalCredit: { $sum: "$credit" },
                        balance: { $last: "$balance" },
                        accountId: { $last: "$accountId" }
                    }
                }
            ], function (err, result) {
                if (err) {
                    console.log(err);
                    return;
                }
    
                console.log("Have result ");
                if (result.length > 0) {
                    result.forEach(function (item) {
                        var value = item.balance - item.totalCredit;
                        if (value < 0) {
                            accountModel.Model.update({
                                _id: item.accountId, 
                                isChangePoint : { $ne : true }
                            }, { $set: { 
                                balance: 0, 
                                point : item.balance,
                                creditBeforeChangePoint : item.balance,
                                timeChangeCreditToPoint : new Date(),
                                isChangePoint : true
                            } }, function (err, result) {
                                if (err) {
                                    console.log(err);
                                    return;
                                }
    
                                console.log(result);
                            })
                        } else {
                            accountModel.Model.update({
                                _id: item.accountId,
                                isChangePoint : { $ne : true }
                            }, { $set: { 
                                balance: value,
                                point: item.totalCredit,
                                creditBeforeChangePoint : item.balance,
                                timeChangeCreditToPoint : new Date(),
                                isChangePoint : true
                            } }, function (err, result) {
                                if (err) {
                                    console.log(err);
                                    return;
                                }
    
                                console.log(result);
                            })
                        }
                    })
    
    
                }
            })*/

      res.send(true);
    });

    app.get('/change-vnd', function (req, res) {
      /*accountModel.Model.find({}).then(function(result){
                result.forEach(function(item){
                    accountModel.Model.update({_id : item._id, isChangeVND : {
                            $ne : true
                        } 
                    },
                    {
                        $set : {
                            balance : item.balance * 1000,
                            creditBeforeChangeVND : item.balance,
                            timeChangeCreditToVND : new Date(),
                            isChangeVND : true
                        }
                    }).then(function(result){
                        console.log(result);
                    })
                })
            })*/

      res.send(true);
    });

    var PaymentHisModel = require('./models/payment_his');
    app.get('/change-payment', function (req, res) {
      /*PaymentHisModel.Model.find({ modified_time : { $lte : new Date("2018-03-03T17:00:00.000Z")}}).then(function(result){
                if(result){
                    result.forEach(function(item){
                        PaymentHisModel.Model.update({
                             _id : item._id,
                             updateScript : { $eq : null }
                        },
                        {
                             $set : {
                                balance_before : item.balance_before * 1000,
                                value : item.value*1000,
                                balance_after : item.balance_after*1000,
                                updateScript : {
                                    before : item.balance_before,
                                    after : item.balance_after,
                                    value : item.value,
                                    timeUpdate : new Date()
                                }
                             }
                        }).then(function(result){
                            console.log(result);
                        })
                    })
                }
            })
            */

      res.send(true);
    });

    var Helper = require('./helper/helper');
    var TokenSecuriy = require('./helper/token_security');
    const { setExpiredSchedules } = require('./THU_HO_APIs/auto_pay_service/cron_jobs');
    setExpiredSchedules.start();

    /*app.post("/push-notification",function (req,res) {
         var body = Helper.RequestFormatBody(req);
         Helper.ConsoleLog(body);
         if (!body.result){
         Helper.ResponseFormat(res,false,{},Error.GetError("001","Request invalid format"));
         return;
         }
     
         })*/
    //catch
    var ReferenceCodeService = require('./service/reference_code');
    app.get('/token/drfitness', function (req, res) {
      ReferenceCodeService.GetTokenDrFitness(function (err, result) {
        if (err) {
          res.send(err);
          return;
        }

        res.send(result);
      });
    });

    app.get('/ref/:code', function (req, res) {
      var param = req.params;

      ReferenceCodeService.GetByRefCode(param.code, function (err, result) {
        if (err) {
          res.send(err);
          return;
        }

        res.send(result);
      });
    });

    var GoogleMap = require('./helper/google-map');
    app.get('/location', function (req, res) {
      GoogleMap.ChangeLatLntToDistrict(21.039548, 105.827733, function (err, result) {
        if (err) {
          res.send(err);
          return;
        }

        res.send(result);
      });
    });

    app.use(function (err, req, res, next) {
      console.error(err.code)
      console.error("Something broke!")
      if (err.code == "ETIMEDOUT") {
        LogV3.error(`  
        ETIMEDOUT  
        REQUEST_ID : ${req.headers.id},
        METHOD : ${req.method},
        URL : ${ req.url},`, { error_code: err.code }
        )

        Helper.successHandler(res, false, 500, ErrUtil.GetERR("RequestTimeout"))
      }

    })


    var syncScript = require('./sync');

    // Reload Config Per 5min
    var ConfigModel = require('./models/config');

    // Auto check promotion code for fitness
    //require("./promotion_module/fitness/crontabs");

    setInterval(function () {
      try {
        ConfigModel.FindOne(function (err, result) {
          if (err) {
            console.log('error ', err);
            return;
          }

          if (result.length > 0) {
            var congfig = result[0];
            // console.log("version ", config.version);
            cash_info = congfig.cash_info;
            notification_message = congfig.notification_message;
            versions = congfig.versions;
            pac_server = congfig.pac_server;
            his_server = congfig.his_server;
            //console.log(versions);
          }
        });
      } catch (ex) {
        console.log('error ', ex);
      }
    }, 1000 * 60 * 5);
  }

  process.on('unhandledRejection', (reason, promise) => {
    console.error('Unhandled Rejection at:', promise, 'reason:', reason);
    // Application specific logging, throwing an error, or other logic here
  });

  process.on('uncaughtException', function (err) {
    console.error(new Date().toUTCString() + ' uncaughtException:', err.message);
    console.error(err.stack);
    process.exit(1);
  });
} catch (ex) {
  console.log(ex);
}

module.exports = app;
