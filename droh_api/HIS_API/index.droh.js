const express = require('express');
var router = express.Router();
var Ctrl = require('./ctrl');
const TokenSecuriy = require('../helper/token_security');
var CollectPayRoute = require('./collect_pay/collect_pay.route');
var SyncHisRoute = require('./sync_his/sync_his.route');
const BenhAnRoute = require('./benh_an/route');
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

// router.get('/test-hash', function(req, res) {
//   res.send(TokenSercurity.CreateHisToken());
// });

// router.use('/benh_an', TokenSercurity.CheckTokenRequest, BenhAnRoute);
// router.use('/collect_pay', CollectPayRoute);
// router.use('/sync_his', SyncHisRoute);

// router.use(function(req, res, next) {
//   const token = req.headers.his_token || req.query.his_token || '';
//   return TokenSercurity.HisTokenCheck(token, function(result) {
//     if (!result || !result.status) {
//       return successHandler(res, false, 400, {}, { name: 'InvalidToken', status: 400, message: 'Token Invalid' });
//     }
//     return next();
//   });
// });
// /router.use(TokenSecuriy.CheckTokenRequest);

// router.get('/v1/series_exam', Ctrl.LIST_EXAM);
// router.get('/v1/series_exam/:code', Ctrl.FIND_SERIES_EXAM).put('/v1/series_exam/:code', Ctrl.UPDATE_SERIES_EXAM);
// router.get('/v1/balance/:patient_code',Ctrl.GET_BALANCE_BY_PATIENT)
router.post('/v1/notify', Ctrl.SEND_NOTI);
// router
//   .get('/v1/patient_order/:code', function(req, res, next) {
//     return Ctrl.FIND_ORDER_WITH_CODE(req, res, next);
//   })
//   .put('/v1/patient_order/:code/conclude', function(req, res, next) {
//     return Ctrl.UPDATE_CONCLUDE(req, res, next);
//   })
//   .put('/v1/patient_order/:code', function(req, res, next) {
//     return Ctrl.UPDATE_ORDER_STATUS(req, res, next);
//   })
//   .post('/v1/refund_payment/:hisInvoiceCode', Ctrl.REFUND_FROM_HIS);

module.exports = router;
