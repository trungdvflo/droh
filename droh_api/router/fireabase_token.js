/**
 * Created by Admin on 3/24/2017.
 */
try {
  var express = require('express');
  var router = express.Router();
  var FirebaseTokenController = require('../controllers/firebase_token');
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

  router.post('/testNotification', function(req, res) {
    FirebaseTokenController.TestNotification(req, res);
  });

  router.use(function timeLog(req, res, next) {
    TokenSecuriy.CheckTokenRequest(req, res, next);
  });

  router.route('/push-notification').post(function(req, res, next) {
    var body = Helper.RequestFormatBody(req);
    if (!body.result) {
      Helper.ResponseFormat(res, false);
      Error.GetError('001', 'Request invalid format');
      return;
    }

    FirebaseTokenController.SendNotification(req, res);
  });

  router.route('/phone/:phone').get(FirebaseTokenController.FindByPhone);

  router.post(
    '/create-device-id',
    (req, res, next) => {
      var body = Helper.RequestFormatBody(req);
      if (body.result === false) {
        return Helper.ResponseFormat(res, false, {}, Error.GetError('001', 'Request invalid format'));
      }
      next();
    },
    FirebaseTokenController.CreateWithDeviceIDPromise
  );

  /*
   * Request Recall or Chat From Doctor
   */
  router.route('/requestCallback').post(function(req, res, next) {
    var body = Helper.RequestFormatBody(req);
    if (!body.result) {
      Helper.ResponseFormat(res, false, {}, Error.GetError('001', 'Request invalid format'));
      return;
    }

    FirebaseTokenController.NotificationRequestCallOrChat(req, res);
  });

  router
    .route('/')
    .get(FirebaseTokenController.GetAll)
    .post(function(req, res, next) {
      Helper.ConsoleLog('hello');
      var body = Helper.RequestFormatBody(req);
      if (!body.result) {
        Helper.ResponseFormat(res, false);
        Error.GetError('001', 'Request invalid format');
        return;
      }

      FirebaseTokenController.Create(req, res);
    })
    .put()
    .delete();

  router
    .route('/:id')
    .get()
    .post()
    .put(function(req, res, nexr) {
      var body = Helper.RequestFormatBody(req);
      if (!body.result) {
        Helper.ResponseFormat(res, false);
        Error.GetError('001', 'Request invalid format');
        return;
      }

      FirebaseTokenController.UpdateByID(req, res);
    })
    .delete(function(req, res, next) {
      var body = Helper.RequestFormatBody(req);
      if (!body.result) {
        Helper.ResponseFormat(res, false);
        Error.GetError('001', 'Request invalid format');
        return;
      }

      FirebaseTokenController.DeleteByID(req, res);
    });
} catch (ex) {
  Helper.ConsoleLog(ex);
}

module.exports = router;
