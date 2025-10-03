const schedule = require('node-schedule');

const _getStatus = async bookExamId => {
  const { BookOnlineExamModel } = require('../../../models');
  let result = true;
  try {
    const bookExamInfo = await BookOnlineExamModel.findById(bookExamId)
      .select({ status: 1 })
      .lean();
    result = bookExamInfo && bookExamInfo.status === 'new';
  } catch (error) {
    result = false;
  }
  return result;
};

const jobHandle = async (bookId, doneFunc) => {
  const { BookOnlineExamModel } = require('../../../models');
  const { sendNotiToUser, cvtNumToDateStr, REMIND_MINUTE_BEFORE } = require('../../../helpers');
  const currentTime = Date.now();
  try {
    const bookExamInfo = await BookOnlineExamModel.findOne({
      _id: bookId,
      status: 'new'
    }).select({start_time: 1, _id: 1, doctor: 1}).lean()
    if(!bookExamInfo){
      throw new Error(`Không tìm thấy thông tin lịch khám (status = new) id: ${bookId}}`)
    }
    const startTime = new Date(bookExamInfo.start_time)
    const checkTime = startTime.getTime() - REMIND_MINUTE_BEFORE * 60 * 1000 <= currentTime && currentTime <= startTime.getTime()
    if(checkTime === false){
      throw new Error(`Thời gian đã được cập nhật lại hoặc không hợp lệ, start_time = ${bookExamInfo.start_time}`)
    }
    const {_id, doctor} = bookExamInfo
    const hour = startTime.getHours();
    const minute = startTime.getMinutes();
    await sendNotiToUser(_id, doctor, 'doctor', 'remind', {
      hour: cvtNumToDateStr(hour),
      minute: cvtNumToDateStr(minute)
    });
    return doneFunc();
  } catch (error) {
    return doneFunc(error)
  }
}

const mainHandle = async (remindData, doneFunc) => {
  const { REMIND_MINUTE_BEFORE } = require('../../../helpers');
  try {
    const { data } = remindData;
    const { _id, start_time } = data;
    const bookExamStt = await _getStatus(_id);
    if (bookExamStt) {
      const tempDate = new Date(start_time);
      tempDate.setMinutes(tempDate.getMinutes() - REMIND_MINUTE_BEFORE)
      return schedule.scheduleJob(tempDate, async () => {
        return await jobHandle(_id, doneFunc)
      });
    }
  } catch (error) {
    return doneFunc(error);
  }
};

module.exports = mainHandle;
