/**
 * Created by Admin on 4/23/2017.
 */
/**
 * Created by Admin on 3/20/2017.
 */
try {
  var express = require('express');
  var router = express.Router();
  var PrescriptionController = require('../controllers/prescription');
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

  router.route('/order/:code').get(function(req, res, next) {
    var token = req.headers.token === undefined ? '' : req.headers.token;
    var system = req.headers.system;
    if (system && system.toString().toLowerCase() == 'his') {
      TokenSecuriy.HisTokenCheck(token, function(result) {
        if (!result) {
          Helper.ResponseFormat(res, false, {}, Error.GetError('007', 'Token invalid or expire'));
          return;
        }

        if (result.status == true) {
          PrescriptionController.PrescriptionFindCodeOrder(req, res);
        } else {
          Helper.ResponseFormat(res, false, {}, Error.GetError('007', 'Token invalid or expire'));
        }
      });
    } else {
      TokenSecuriy.CheckToken(token, function(result) {
        if (result.status == true) {
          PrescriptionController.PrescriptionFindCodeOrder(req, res);
        } else {
          if (
            (req.url.toString().toUpperCase() == '/USERS' && req.method.toString() == 'POST') ||
            (req.url.toString().toUpperCase() == '/USERS/LOGIN' && req.method.toString() == 'POST') ||
            req.url
              .toString()
              .toUpperCase()
              .indexOf('/VERIFY') > -1 ||
            (req.url.toString().toUpperCase() == '/users/doctor' && req.method.toString() == 'POST') ||
            (req.url.toString().toUpperCase() == '/users/patient' && req.method.toString() == 'POST')
          ) {
            next();
          } else {
            Helper.ResponseFormat(res, false, {}, Error.GetError('007', 'Token invalid or expire'));
          }
        }
      });
    }
  });

  router.use(function timeLog(req, res, next) {
    TokenSecuriy.CheckTokenRequest(req, res, next);
  });

  router.route('/stat/revenue').get(PrescriptionController.StatRevenuePrescriptionByDayMonthYear);

  router.put('/:id/webAdmin/updateStatus', function(req, res) {
    var body = Helper.RequestFormatBody(req);
    if (!body.result) {
      Helper.ResponseFormat(res, false, {}, Error.GetError('001'));
      return;
    }

    PrescriptionController.WebAdminUpdateStatus(req, res);
  });

  router.put('/change-status', function(req, res, next) {
    var body = Helper.RequestFormatBody(req);
    if (!body.result) {
      Helper.ResponseFormat(res, false);
      Error.GetError('001');
      return;
    }

    PrescriptionController.ChangeStatus(req, res);
  });

  router.route('/find/callOrChat').post(function(req, res) {
    var body = Helper.RequestFormatBody(req);
    if (!body.result) {
      Helper.ResponseFormat(res, false, {}, Error.GetError('001'));
      return;
    }

    PrescriptionController.FindByCallHistoryOrChat(req, res);
  });

  router.route('/stat').get(PrescriptionController.StatPrescriptionByDayMonthYear);
  /*
   *  Func Update Status Order (From His)
   */

  router.route('/:id/order/status').put(function(req, res) {
    var body = Helper.RequestFormatBody(req);
    if (!body.result) {
      Helper.ResponseFormat(res, false, {}, Error.GetError('001'));
      return;
    }

    PrescriptionController.UpdateStatusOrder(req, res);
  });

  router.route('/havePassword').post(function(req, res) {
    var body = Helper.RequestFormatBody(req);
    if (!body.result) {
      Helper.ResponseFormat(res, false, {}, Error.GetError('001'));
      return;
    }

    PrescriptionController.CreateWithPassword(req, res);
  });

  router.route('/page').get(PrescriptionController.GetPageCount);
  router.route('/export').get(PrescriptionController.export);

  router.post('/post-to-his', PrescriptionController.sendDataToHis);
  router.get('/cancel-from-his/:his_order_id', PrescriptionController.cancelFromHis);

  router
    .route('/')
    .get(PrescriptionController.GetAll)
    .post(function(req, res, next) {
      var body = Helper.RequestFormatBody(req);
      if (!body.result) {
        Helper.ResponseFormat(res, false);
        Error.GetError('001');
        return;
      }

      PrescriptionController.Create(req, res);
    })
    .put()
    .delete();

  router
    .route('/:id')
    .get(PrescriptionController.FindOneByID)
    .post()
    .put(function(req, res, next) {
      var body = Helper.RequestFormatBody(req);
      if (!body.result) {
        Helper.ResponseFormat(res, false);
        Error.GetError('001');
        return;
      }

      PrescriptionController.UpdateByID;
    })
    .delete(PrescriptionController.DeleteByID);

  module.exports = router;
} catch (ex) {
  console.log(ex);
}
