const nodeCron = require('node-cron');
const { BookOnlineExamModel } = require('../../models');
const { getDetailTimeWithTZ } = require('../../helpers');

const mainTaskOpt = {
  scheduled: true,
  timezone: 'Asia/Ho_Chi_Minh'
};

const MAIN_TASK_TIME = '*/15 * * * *';
let isRunning = false;

const __upExpireOneWeekBefore = async timeObj => {
  try {
    const { year, month, date, hour, minute, second } = timeObj;
    const dateTime = new Date(year, month - 1, date, hour, minute, second);
    const oneWeekBefore = new Date(year, month - 1, date - 7, 0, 0, 1);
    const queryCond = {
      status: 'new',
      end_time: {
        $lt: new Date(dateTime),
        $gte: new Date(oneWeekBefore)
      }
    };
    const updateData = {
      $set: {
        status: 'expired'
      }
    };
    await BookOnlineExamModel.updateMany(queryCond, updateData);
  } catch (error) {
    console.error('[__upExpireOneWeekBefore] has error: ', error.message);
  }
  return;
};

const _checkExpire = async () => {
  try {
    const timeObj = getDetailTimeWithTZ();
    await __upExpireOneWeekBefore(timeObj);
  } catch (error) {
    console.log('[_checkExpire] has error: ', error.message);
  }
  return;
};

(async () => {
  console.log('================ CHECK EXPIRE FIRST TIME IS RUNNING ================');
  try {
    await _checkExpire();
  } catch (error) {
    console.error('run first time check expire error');
  }
})();

module.exports = nodeCron
  .schedule(MAIN_TASK_TIME, async () => {
    console.log('================ CHECK CALL SCHEDULE EXPIRE IS RUNNING ================');
    await _checkExpire();
  })
  .start();
