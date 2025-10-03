'use strict'
const express = require('express');
const router  = express.Router();
const VideoCallScheduleController = require('../controllers/video_call_schedule')
const TokenSecuriy = require('../helper/token_security');

router.use(function timeLog(req, res, next) {
    TokenSecuriy.CheckTokenRequest(req,res,next);
});

router.get('/', VideoCallScheduleController.List);

router.post('/cancel_booking', VideoCallScheduleController.CancelBooking);

module.exports = router;