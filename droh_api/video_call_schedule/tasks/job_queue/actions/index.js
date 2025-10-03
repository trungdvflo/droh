const sendNotiToDoctorHandle = require('./send_noti_to_doctor');
const setExpireHandle = require('./set_expire');
const confirmChangeTimeHandle = require('./confirm_change_time')
const sendNotiRemindToUser = require('./remind_noti_to_user')

module.exports = {
  sendNotiToDoctorHandle,
  setExpireHandle,
  confirmChangeTimeHandle,
  sendNotiRemindToUser
};
