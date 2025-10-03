const schedule = require('node-schedule');

const _setExpireById = async bookId => {
  const { BookOnlineExamModel } = require('../../../models');
  const queryCond = {
    _id: bookId,
    status : 'new',
    end_time: {
      $lte: new Date()
    }
  };
  const setData = {
    $set: {
      status: 'expired'
    }
  };
  return await BookOnlineExamModel.updateOne(queryCond, setData);
};

const jobHandle = async (bookId, doneFunc) => {
  try {
    await _setExpireById(bookId)
    return doneFunc()
  } catch (error) {
    return doneFunc(error)
  }
}

const mainHandle = async (setExpireData, doneFunc) => {
  try {
    const { data } = setExpireData;
    const { _id, end_time } = data;
    const tempDate = new Date(end_time)
    return schedule.scheduleJob(tempDate, async () => {
      return await jobHandle(_id, doneFunc)
    });
  } catch (error) {
    return doneFunc(error);
  }
};

module.exports = mainHandle;
