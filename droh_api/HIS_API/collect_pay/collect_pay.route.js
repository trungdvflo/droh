var express = require('express');
var router = express.Router();
var CollectPayController = require('./collect_pay.controller');
const TokenSecuriy = require('../../helper/token_security');
const { LimitByUserId } = require('../../helper/request_limit');
const { switchMiddleware } = require('../../THU_HO_APIs');

router.use(function(req, res, next) {
    // Check token here
    console.log("=============== REQUEST =================");
    console.log(req.method);
    console.log(req.originalUrl);
    console.log(req.headers);
    console.log(req.params);
    console.log(req.body);
    console.log("=============== END REQUEST =================");
    TokenSecuriy.CheckTokenRequest(req, res, next);
    //next();
});

// NGOAI TRU
router.get('/patient_info/:patient_code', switchMiddleware);
router.post(
  '/patient_info/payment_service',
  (req, res, next) => {
    if (process.env.ENV === 'testing') {
      next();
    } else {
      return LimitByUserId(req, res, next);
    }
  },
  switchMiddleware
);

// NOI TRU
router.get('/treatment_info/:patient_code', switchMiddleware);
router.post(
  '/treatment_info/payment_tamung',
  (req, res, next) => {
    if (process.env.ENV === 'testing') {
      next();
    } else {
      return LimitByUserId(req, res, next);
    }
  },
  switchMiddleware
);

// TOA THUOC
router.get('/pres_list/:patientCode', switchMiddleware);
router.post('/pres_detail', switchMiddleware);
router.post(
  '/pay_for_prescription',
  (req, res, next) => {
    if (process.env.ENV === 'testing') {
      next();
    } else {
      return LimitByUserId(req, res, next);
    }
  },
  switchMiddleware
);

// XUẤT VIỆN
router.post('/payment_service/find_treatment_service', switchMiddleware);
router.post('/payment_service/pay_for_treatment_service', switchMiddleware);

// TRUY VẤN THÔNG TIN
router.get('/invoice_info/:his_invoice_id', CollectPayController.GET_INVOICE_INFO);
router.get('/history', CollectPayController.PAYMENT_HISTORY);
// LẤY SỐ THỨ TỰ
router.get('/get_order_num', CollectPayController.GET_STT);
module.exports = router;
