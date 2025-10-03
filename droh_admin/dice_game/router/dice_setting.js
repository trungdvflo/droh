'use strict'
const express = require('express');
const router  = express.Router();
const DiceSettingCtrl = require('./../controller/dice_setting');

router.route('/')
    .get(DiceSettingCtrl.GetSetting)
    .post(DiceSettingCtrl.CreateOrUpdate)

module.exports = router;