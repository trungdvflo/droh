/**
 * Created by Admin on 4/13/2017.
 */
/**
 * Created by Admin on 3/20/2017.
 */
var express = require('express');
var router = express.Router();
var AccountController = require('../controllers/account');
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

router.use(function timeLog(req, res, next) {
  TokenSecuriy.CheckTokenRequest(req, res, next);
});

router.post('/cash-in', function(req, res, next) {
  var body = Helper.RequestFormatBody(req);
  if (!body.result) {
    Helper.ResponseFormat(res, false);
    Error.GetError('001', 'Request invalid format');
    return;
  }

  AccountController.CashIn(req, res);
});

router.post('/cash-out', function(req, res, next) {
  var body = Helper.RequestFormatBody(req);
  if (!body.result) {
    Helper.ResponseFormat(res, false);
    Error.GetError('001', 'Request invalid format');
    return;
  }

  AccountController.CashOut(req, res);
});

router.post(
  '/check-balance',
  (req, res, next) => {
    const body = Helper.RequestFormatBody(req);
    if (body.result === false) {
      return Helper.exceptionHandler(res, new Error('Request invalid format'));
    }
    next();
  },
  AccountController.CheckBalanceByUserPromise
);

router.post(
  '/get-balance',
  (req, res, next) => {
    const body = Helper.RequestFormatBody(req);
    if (body.result === false) {
      return Helper.exceptionHandler(res, new Error('Request invalid format'));
    }
    next();
  },
  AccountController.FindOneByUserPromise
);

router
  .route('/')
  .get(AccountController.GetAll)
  .post()
  .put()
  .delete();

router
  .route('/:id')
  .get(AccountController.FindOneByID)
  .post()
  .put()
  .delete();

module.exports = router;
