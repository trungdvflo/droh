/**
 * Created by Admin on 4/19/2017.
 */
/**
 * Created by Admin on 4/13/2017.
 */
/**
 * Created by Admin on 3/20/2017.
 */
var express = require('express');
var router = express.Router();
var ScheduleController = require('../controllers/schedule');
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

router.route('/available').post(function(req, res, next) {
  var body = Helper.RequestFormatBody(req);
  if (!body.result) {
    Helper.ResponseFormat(res, false, {}, Error.GetError('001', 'Request invalid format'));
    return;
  }

  ScheduleController.FindByScheduleByTimeAndLocation(req, res);
});
router.get('/week', ScheduleController.GetListTimeSchedule);

router.get('/dateAvailable', ScheduleController.GetListAvailableDateHaveSchedule);

// ------------------- schedule list (take_blood + schedule appointment)
router.get('/summary-list', ScheduleController.GetSummaryList);

router
  .route('/')
  .get(ScheduleController.GetList)
  .post(function(req, res, next) {
    var body = Helper.RequestFormatBody(req);
    if (!body.result) {
      Helper.ResponseFormat(res, false, {}, Error.GetError('001', 'Request invalid format'));
      return;
    }

    ScheduleController.Create(req, res);
  })
  .put()
  .delete();

router.route('/:id/updateDisable').put(function(req, res, next) {
  var body = Helper.RequestFormatBody(req);
  if (!body.result) {
    Helper.ResponseFormat(res, false, {}, Error.GetError('001', 'Request invalid format'));
    return;
  }

  ScheduleController.UpdateDisabledByID(req, res);
});

router.route('/users/:id').get(ScheduleController.FindByUserID);

router.route('/users/:id/updateDisable').put(function(req, res, next) {
  var body = Helper.RequestFormatBody(req);
  if (!body.result) {
    Helper.ResponseFormat(res, false, {}, Error.GetError('001', 'Request invalid format'));
    return;
  }

  ScheduleController.UpdateDisabledByUserID(req, res);
});

router
  .route('/:id')
  .get(ScheduleController.FindOneByID)
  .post()
  .put()
  .delete();

module.exports = router;
