const nodeCron = require('node-cron');
const { BookOnlineExamModel } = require('../../models');
const {REMIND_MINUTE_BEFORE} = require('../../helpers')
const { queue, type, getJobDataWithTitle } = require('../job_queue');

const MAIN_TASK_TIME = '* 5-23 * * *';
let isRunning = false;

const __getRemindList = async () => {
  const endTime = (new Date()).setHours(23,59,59,59)
  const queryCond = {
    payment_status: 'paid',
    status: 'new',
    start_time: new Date(),
    end_time: {$lte: new Date(endTime)}
  }
  const selectFields = {
    _id: 1,
    end_time: 1,
    start_time: 1,
    date_diff: { $subtract: ['$start_time', new Date()] }
  };
  const result = await BookOnlineExamModel.aggregate([
    {
      $match: queryCond
    },
    {
      $project: selectFields
    },
    {
      $match: {
        date_diff: { $gt: 1000 * 60 * REMIND_MINUTE_BEFORE }
      }
    }
  ]);
  return result;
};

const _sendRemindNotiToUser = async () => {
  try {
    const remindList = await __getRemindList();
    if (remindList && remindList.length) {
      for (const remindItem of remindList) {
        const remindNotiUser = getJobDataWithTitle(type.REMIND_NOTI_TO_USER, { ...remindItem });
        queue.create(type.REMIND_NOTI_TO_USER, remindNotiUser).save();
      }
    }
  } catch (error) {
    console.log('[_sendRemindNotiToUser] has error: ', error.message);
  }
  return;
};

module.exports = nodeCron
  .schedule(MAIN_TASK_TIME, async () => {
    if (!isRunning) {
      console.log('================ SEND REMIND NOTI TO USER IS RUNNING ================');
      await _sendRemindNotiToUser();
      isRunning = true;
    }
  })
  .start();
