'use strict'
const express = require('express');
const router  = express.Router();
const SettingRoute = require('./dice_setting')
const SettingDayRoute = require('./dice_setting_day');
const GamerRoute = require('./dice_game')
const ImageRoute = require('./dice_image')
const GiftRoute = require('./dice_gift')
const HistoryRoute = require('./dice_history')

router.use('/setting',SettingRoute)
router.use('/days',SettingDayRoute)
router.use('/gamer',GamerRoute)
router.use('/image',ImageRoute)
router.use('/gift',GiftRoute)
router.use('/history',HistoryRoute)

module.exports  = router;