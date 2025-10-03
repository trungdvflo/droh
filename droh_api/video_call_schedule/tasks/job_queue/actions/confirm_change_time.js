const mainHandle = async (jobData, doneFunc) => {
  const { BookOnlineExamModel } = require('../../../models');
  const {sendNotiToUser} = require('../../../helpers')
  const { data, attempt } = jobData;
  const queryData = data.data;
  const { _id, doctor, user, before, after } = queryData;
  if(!attempt){
    try {
      await sendNotiToUser(_id, user, 'user', 'confirm', {before, after})
      return doneFunc(new Error('Send noti first time !'))
    } catch (error) {
      return doneFunc(error);
    }
  }
  try {
    const bookExamInfo = await BookOnlineExamModel.findById(_id)
      .select({
        status: 1
      })
      .lean();
    if (bookExamInfo && bookExamInfo.status === 'wait_confirm') {
      if(attempt && attempt === 2){
        await BookOnlineExamModel.findByIdAndUpdate(_id,{
          $set:{
            status: "cancel",
            note: "Bác sĩ đổi lịch nhưng người dùng không xác nhận !",
          }
        })
        return doneFunc();
      }
      await sendNotiToUser(_id, user, 'user', 'confirm', {before, after})
      return doneFunc(new Error('Wait user confirm !'))
    }else if(bookExamInfo && bookExamInfo.status === 'new'){
      return doneFunc();
    }
    return doneFunc(new Error(`Book exam id ${_id} is not found !`));
  } catch (error) {
    return doneFunc(error);
  }
};

module.exports = mainHandle;
