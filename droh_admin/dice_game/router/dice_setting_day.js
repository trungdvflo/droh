'use strict'
const express = require('express');
const router  = express.Router();
const DiceSettingDayCtrl = require('./../controller/dice_setting_day');

router.route('/')
    .get(DiceSettingDayCtrl.List)
    .post(DiceSettingDayCtrl.Create)

router.route('/:id').put(DiceSettingDayCtrl.Update)
module.exports = router;