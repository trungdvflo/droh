const nodeCron = require('node-cron');
const moment = require('moment-timezone');
const { BookOnlineExamModel, BlockTimeModel } = require('../../models');
const { isObjectId, REMIND_MINUTE_BEFORE } = require('../../helpers');
const { queue, type, getJobDataWithTitle } = require('../job_queue');

const MAIN_TASK_TIME = '* 5-23 * * *';
let notiDocIsRunning = false;

const __getStartTimeFromMinute = startAtMinute => {
  const hour = Math.floor(startAtMinute / 60);
  const minute = startAtMinute % 60;
  return { hour, minute };
};

const __getBlockTimeGroups = async dayOfWeek => {
  const aggregateCond = [
    {
      $match: {
        day_of_week: dayOfWeek,
        active: true
      }
    },
    {
      $group: {
        _id: { start_time: '$start_time', end_time: '$end_time', day_of_week: '$day_of_week' },
        block_ids: { $push: '$_id' },
        start_at_minute: { $first: '$start_at_minute' }
      }
    },
    {
      $project: {
        _id: 0,
        dayOfWeek: '$_id.day_of_week',
        startTime: '$_id.start_time',
        endTime: '$_id.end_time',
        blockIds: '$block_ids',
        startAtMinute: '$start_at_minute'
      }
    },
    {
      $sort: {
        startAtMinute: 1
      }
    }
  ];
  const blockGroups = await BlockTimeModel.aggregate(aggregateCond);
  return blockGroups;
};

const __getRemindItem = async (blockId, today, hour, minute) => {
  try {
    const endDay = new Date(today).setHours(23, 59, 59, 59);
    const queryCond = {
      status: 'new',
      payment_status: 'paid',
      block: blockId,
      start_time: {
        $gte: new Date()
      },
      end_time: {
        $lte: new Date(endDay)
      }
    };
    const selectFields = {
      _id: 1,
      doctor: 1,
      end_time: 1,
      start_time: 1,
      date_diff: { $subtract: ['$start_time', new Date()] }
    };
    const datas = await BookOnlineExamModel.aggregate([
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
    let bookOnlineExamItem = {};
    if (datas && datas.length > 0) {
      bookOnlineExamItem = datas[0];
    }
    return {
      ...bookOnlineExamItem,
      today,
      hour,
      minute
    };
  } catch (error) {
    console.error('[__getRemindItem] has error: ', error);
    return null;
  }
};

const __getRemindList = async (timeNow, blockTimeGroups) => {
  let result = [];
  if (blockTimeGroups && blockTimeGroups.length > 0) {
    const promiseArr = [];
    const date = timeNow.date();
    const month = timeNow.month();
    const year = timeNow.year();
    const today = new Date().setFullYear(year, month, date);
    for (const blockTimeItem of blockTimeGroups) {
      const { blockIds, startAtMinute } = blockTimeItem;
      const { hour, minute } = __getStartTimeFromMinute(startAtMinute);
      if (blockIds && blockIds.length) {
        for (const blockId of blockIds) {
          const bookExamItemPromise = __getRemindItem(blockId, today, hour, minute);
          promiseArr.push(bookExamItemPromise);
        }
      }
    }
    if (promiseArr.length) {
      result = (await Promise.all(promiseArr)).filter(_ => _ && isObjectId(_._id) && isObjectId(_.doctor));
    }
  }
  return result;
};

const __getExpireItem = async (blockId, today, hour, minute) => {
  try {
    const endDay = new Date(today).setHours(23, 59, 59, 59);
    const queryCond = {
      status: 'new',
      payment_status: 'paid',
      block: blockId,
      end_time: {
        $lte: new Date(endDay)
      }
    };
    const selectFields = {
      _id: 1,
      doctor: 1,
      end_time: 1,
      start_time: 1
    };
    const bookOnlineExamItem = await BookOnlineExamModel.findOne(queryCond)
      .select(selectFields)
      .lean();
    return {
      ...bookOnlineExamItem,
      today,
      hour,
      minute
    };
  } catch (error) {
    console.error('[__getExpireItem] has error: ', error.message);
    return null;
  }
};

const __getExpireList = async (timeNow, blockTimeGroups) => {
  let result = [];
  if (blockTimeGroups && blockTimeGroups.length > 0) {
    const promiseArr = [];
    const date = timeNow.date();
    const month = timeNow.month();
    const year = timeNow.year();
    const today = new Date().setFullYear(year, month, date);
    for (const blockTimeItem of blockTimeGroups) {
      const { blockIds, startAtMinute } = blockTimeItem;
      const { hour, minute } = __getStartTimeFromMinute(startAtMinute);
      if (blockIds && blockIds.length) {
        for (const blockId of blockIds) {
          const bookExamItemPromise = __getExpireItem(blockId, today, hour, minute);
          promiseArr.push(bookExamItemPromise);
        }
      }
    }
    if (promiseArr.length) {
      result = (await Promise.all(promiseArr)).filter(_ => _ && isObjectId(_._id) && isObjectId(_.doctor));
    }
  }
  return result;
};

const _sendNotiForDoctor = async () => {
  try {
    const timeNow = moment().tz('Asia/Ho_Chi_Minh');
    const dayOfWeek = timeNow.day();
    const blockTimeGroups = await __getBlockTimeGroups(dayOfWeek);
    const [remindList, expireList] = await Promise.all([
      __getRemindList(timeNow, blockTimeGroups),
      __getExpireList(timeNow, blockTimeGroups)
    ]);
    if (remindList && remindList.length) {
      for (const remindItem of remindList) {
        const notiToDocData = getJobDataWithTitle(type.SEND_NOTI_TO_DOCTOR, { ...remindItem });
        queue.create(type.SEND_NOTI_TO_DOCTOR, notiToDocData).save();
      }
    }
    if (expireList && expireList.length) {
      for (const expireItem of expireList) {
        const setExpireData = getJobDataWithTitle(type.SET_EXPIRE, { ...expireItem });
        queue.create(type.SET_EXPIRE, setExpireData).save();
      }
    }
  } catch (error) {
    console.log('[_sendNotiForDoctor] has error: ', error.message);
  }
  return;
};

module.exports = nodeCron
  .schedule(MAIN_TASK_TIME, async () => {
    if (!notiDocIsRunning) {
      console.log('================ SEND REMIND NOTI TO DOCTOR IS RUNNING ================');
      await _sendNotiForDoctor();
      notiDocIsRunning = true;
    }
  })
  .start();
