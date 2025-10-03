const DoctorSettingRoute = require('express').Router();
const { DoctorSettingCtrl } = require('../controllers');

DoctorSettingRoute.get('/times', DoctorSettingCtrl.getTimeByDoctor);

DoctorSettingRoute.route('/schedule')
  .get(DoctorSettingCtrl.getScheList)
  .post(DoctorSettingCtrl.setScheForDoctor);

DoctorSettingRoute.get('/:doctorId/schedule', DoctorSettingCtrl.getScheByDoctor);

DoctorSettingRoute.get('/:doctorId/free', DoctorSettingCtrl.getScheFreeByDoctor);

DoctorSettingRoute.post('/set-schedules', DoctorSettingCtrl.setListScheForDoctor);
DoctorSettingRoute.get('/', DoctorSettingCtrl.getListDoctor);

module.exports = DoctorSettingRoute;
