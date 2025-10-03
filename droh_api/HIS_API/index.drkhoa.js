const express = require('express');
var router = express.Router();
var Ctrl = require('./ctrl');
var TokenSercurity = require('../helper/token_security');
var CollectPayRoute = require('./collect_pay/collect_pay.route');
var SyncHisRoute = require('./sync_his/sync_his.route');
/**
 * @author server token
 * @name API_FOR_SEARCH_ORDER
 * @param code
 * @method GET
 *
 */

function successHandler(res, isSuccess, status, data, error) {
  res.send({
    result: isSuccess.toString(),
    one_health_msg: data,
    error: error,
    status: status
  });
}

router.get('/test-hash', function(req, res) {
  res.send(TokenSercurity.CreateHisToken());
});

router.use('/collect_pay', CollectPayRoute);
router.use('/sync_his', SyncHisRoute);

router.use(function(req, res, next) {
  console.log('body ', req.body);
  token = req.headers.his_token || req.query.his_token || '';
  // TokenSercurity.HisTokenCheck(token, function (result) {
  //     console.log("Token check ", result)
  //     if (!result || !result.status) {
  //         return successHandler(res, false, 400, {}, { name : 'InvalidToken' , status : 400 , message : "Token Invalid" });
  //     }

  //     next()
  // })
  next();
});

router.use(function(req, res, next) {
  req.query = req.query || {};
  req.query.source = 'drkhoa';
  next();
});

router.get('/v1/series_exam', Ctrl.LIST_EXAM);
router.get('/v1/series_exam/:code', Ctrl.FIND_SERIES_EXAM).put('/v1/series_exam/:code', Ctrl.UPDATE_SERIES_EXAM);

router.post('/v1/notify', Ctrl.SEND_NOTI);
router
  .get('/v1/patient_order/:code', function(req, res, next) {
    req.query.source = 'drkhoa';
    return Ctrl.FIND_ORDER_WITH_CODE(req, res, next);
  })
  .put('/v1/patient_order/:code/conclude', function(req, res, next) {
    if (req.body && req.body.one_health_msg) {
      req.body.one_health_msg.source = 'drkhoa';
    }
    return Ctrl.UPDATE_CONCLUDE(req, res, next);
  })
  .put('/v1/patient_order/:code', function(req, res, next) {
    if (req.body && req.body.one_health_msg) {
      req.body.one_health_msg.source = 'drkhoa';
    }
    return Ctrl.UPDATE_ORDER_STATUS(req, res, next);
  })
  .post('/v1/refund_payment/:hisInvoiceCode', Ctrl.REFUND_FROM_DRKHOA);

module.exports = router;
