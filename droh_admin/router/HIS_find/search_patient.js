/**
 * Created by Admin on 4/13/2017.
 */
/**
 * Created by Admin on 3/20/2017.
 */
var express = require('express');
var router = express.Router();
var HisController = require('../../controllers/collect_pay/collect_pay.controller');
var Helper = require('../../helper/helper');
var Error = require('../../error_code');

var TokenSecuriy = require('../../helper/token_security')
router.use(TokenSecuriy.CheckTokenRequest)
router.get("/patient_info/:patient_code",HisController.SearchPatient)
router.get("/find-treatment-service",HisController.SearchTreatment)
module.exports = router;