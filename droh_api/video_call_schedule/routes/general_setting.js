const GeneralSettingRoute = require('express').Router();
const { GeneralSettingCtrl } = require('../controllers');

GeneralSettingRoute.route('/')
  .get(GeneralSettingCtrl.getConfig)
  .post(GeneralSettingCtrl.setupConfig)
  .put(GeneralSettingCtrl.setupConfig);

module.exports = GeneralSettingRoute;
