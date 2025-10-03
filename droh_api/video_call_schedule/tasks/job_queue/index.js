const jobRoute = require('express').Router();
const kue = require('kue');
const queue = kue.createQueue();
const { sendNotiToDoctorHandle, setExpireHandle, confirmChangeTimeHandle, sendNotiRemindToUser } = require('./actions');

const type = {
  SEND_NOTI_TO_DOCTOR: 'send_noti_to_doctor',
  SET_EXPIRE: 'set_expire',
  CONFIRM_CHANGE_CALL_TIME: 'confirm_change_call_time',
  REMIND_NOTI_TO_USER: 'remind_noti_to_user',
};

queue.process(type.SEND_NOTI_TO_DOCTOR, async (job, done) => {
  return await sendNotiToDoctorHandle(job.data, done);
});

queue.process(type.SET_EXPIRE, async (job, done) => {
  return await setExpireHandle(job.data, done);
});

queue.process(type.CONFIRM_CHANGE_CALL_TIME, async (job, done) => {
  const confirmData = {
    data: {...job.data},
    attempt: job._attempts || null
  }
  return await confirmChangeTimeHandle(confirmData, done);
});

queue.process(type.REMIND_NOTI_TO_USER, async (job, done) => {
  return await sendNotiRemindToUser(job.data, done);
});

jobRoute.use('', kue.app);

const getJobDataWithTitle = (type, data) => ({
  title: type,
  data
});

module.exports = {
  queue,
  type,
  jobRoute,
  getJobDataWithTitle
};
