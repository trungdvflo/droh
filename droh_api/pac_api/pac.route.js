var express = require('express');
var router = express.Router();
var RoutePacController = require('./pac.controller');
router.use(RoutePacController.Authen);
router.post('/v1/patient_notify/:code',RoutePacController.Nofify);
module.exports = router;