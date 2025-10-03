const moment = require('moment-timezone');
const { Types } = require('mongoose');
const InvoiceModel = require('../../models/invoice');
const InvoiceService = require('../../service/invoice');
const AccountModel = require('../../models/account');
const { SendNotiToUserId } = require('../../helper/push_notification');
const { getJobDataWithTitle, type, queue } = require('../tasks/job_queue');
const ExchangeModel = require('../../promotion_module/exchange/exchangeVoucher').Model

const TIME_ZONE = 'Asia/Ho_Chi_Minh';

const REMIND_MINUTE_BEFORE = 5; // minutes

const getBlockTimeInfo = rawString => {
  const regex = RegExp(/\d{1,2}:\d{1,2}/gim);
  const result = {
    hour: 0,
    minute: 0
  };
  const date = rawString
    .toString()
    .trim()
    .match(regex);
  if (!date) {
    throw new Error('Start time or end time must is HH:mm format !');
  }
  result['hour'] = parseInt(date[0].split(':')[0]);
  result['minute'] = parseInt(date[0].split(':')[1]);
  return result;
};

const getDetailFromStr = rawDate => {
  const date = new Date(rawDate);
  if (isNaN(date.getTime())) {
    throw new Error('[getDetailFromStr] Ngày không hợp lệ !');
  }
  const timeNow = moment(date).tz(TIME_ZONE);
  return {
    year: timeNow.year(),
    month: timeNow.month() + 1,
    date: timeNow.date(),
    hour: timeNow.hour(),
    minute: timeNow.minute(),
    second: timeNow.second()
  };
};

const isObjectId = rawId => Types.ObjectId.isValid(rawId);

const waitFor = second => {
  return new Promise((resolve, reject) => {
    try {
      return setTimeout(function() {
        return resolve();
      }, second * 1000);
    } catch (error) {
      return reject(error.message);
    }
  });
};

const payForInvoice = async invId => await InvoiceService.PaymentInvoice(invId);

const doRefund = async (paidInvoiceId, note = '') => {
  const cashInInvoice = await InvoiceModel.Model.findById(paidInvoiceId)
    .select({
      _id: 1,
      invoiceType: 1,
      creator: 1,
      user: 1,
      originMoney: 1,
      totalMoney: 1,
      originCredit: 1,
      totalCredit: 1,
      book_online_exam: 1
    })
    .lean();
  const refundData = {
    invoiceType: 'refund_call_video_schedule',
    invoiceRefund: cashInInvoice._id,
    cashType: 'in',
    payment: 'prepay',
    creator: cashInInvoice.creator,
    user: cashInInvoice.user,
    originMoney: cashInInvoice.originMoney,
    totalMoney: cashInInvoice.totalMoney,
    originCredit: cashInInvoice.originCredit,
    totalCredit: cashInInvoice.totalCredit,
    book_online_exam: cashInInvoice.book_online_exam,
    note
  };
  const invData = await InvoiceModel.Model.create(refundData);
  await waitFor(2);
  await payForInvoice(invData._id);
  return invData;
};

const crBookInvData = async (bookId, userId, totalPrice, exchangeId = null) => {
  let discount = 0;
  let inv = {};
  const timeNow = Date.now();
  if(isObjectId(exchangeId)){
    const exchangeQuery = {
      _id: exchangeId,
      status: 'new',
      delete: {$ne: true}
    }
    let exchangeInfo = await ExchangeModel.findById(exchangeQuery).populate({
      path: 'promotion',
      select: '_id serviceType discountType payment discount active delete end'
    })
    // Check exchange info
    if(!exchangeInfo){
      throw new Error('Không tìm thấy thông tin khuyến mãi !')
    }else if(exchangeInfo.expire){
      const expireTime = (new Date(exchangeInfo.expire)).getTime()
      if(timeNow > expireTime){
        exchangeInfo['status'] = 'expire'
        await exchangeInfo.save()
        throw new Error('Khuyến mãi đã hết hạn !')
      }
    }
    // Check promotion info
    if(!exchangeInfo.promotion){
      throw new Error('Không tìm thấy thông tin khuyến mãi !')
    }else{
      const {promotion} = exchangeInfo
      if(promotion.serviceType && promotion.serviceType !== 'video_call_schedule'){
        throw new Error('Khuyến mãi này không giành cho gọi đặt khám !')
      }else if(promotion.payment && promotion.payment === 'postpaid'){
        throw new Error('Khuyến mãi chỉ giành cho thanh toán trả sau !')
      }else if(promotion.active && promotion.active !== true){
        throw new Error('Khuyến mãi đã dừng hoạt động !')
      }else if(promotion.delete && promotion.delete === true){
        throw new Error('Khuyến mãi đã bị xoá khỏi hệ thống !')
      }else if(promotion.end){
        const promotionEndTime = (new Date(promotion.end)).getTime()
        if(timeNow > promotionEndTime){
          throw new Error('Khuyến mãi đã hết hạn !')
        }
      }
      // set discount value
      if(promotion.discount && promotion.discountType){
        if(promotion.discountType === 'percent'){
          discount += promotion.discount * totalPrice / 100
        }else{
          discount += promotion.discount
        }
        inv['promotion'] = exchangeInfo.promotion._id
        inv['promotionCode'] = exchangeInfo.promotionCode
        inv['checkPromotion'] = true
      }
    }
  }
  inv['creator'] = userId;
  inv['user'] = userId;
  inv['amount_paid'] = totalPrice;
  inv['amount_unpay'] = 0;
  inv['currency'] = 'vnd';
  inv['payment'] = 'prepay';
  inv['isRefund'] = false;
  inv['discountCredit'] = discount;
  inv['discountMoney'] = discount;
  inv['totalMoney'] = totalPrice - discount;
  inv['originMoney'] = totalPrice;
  inv['totalCredit'] = totalPrice - discount;
  inv['originCredit'] = totalPrice;
  inv['useCreditPayment'] = true;
  inv['status'] = 'new';
  inv['cashType'] = 'out';
  inv['invoiceType'] = 'call_video_schedule';
  inv['book_online_exam'] = bookId;
  return inv;
};

const checkAccountAndCreateInvoice = async (invInfo, payIt = true) => {
  const userId = invInfo.user;
  let totalPrice = invInfo.totalMoney;
  const accountInfo = await AccountModel.Model.findOne({
    user: userId
  });
  const accountBalance = parseFloat(accountInfo.balance);
  totalPrice = parseFloat(totalPrice);
  if (invInfo.cashType === 'out' && (!accountInfo || accountBalance < 0 || accountBalance < totalPrice)) {
    throw new Error('balanceIsNotEnough');
  }
  const invoiceInfo = await InvoiceModel.Model.create(invInfo);
  if (payIt === true) {
    await waitFor(2);
    await payForInvoice(invoiceInfo._id);
  }
  return invoiceInfo;
};

const _getClearDayOfWeek = dayNum => {
  let result;
  switch (dayNum) {
    case 0: {
      result = 'Chủ nhật';
      break;
    }
    case 1: {
      result = 'Thứ 2';
      break;
    }
    case 2: {
      result = 'Thứ 3';
      break;
    }
    case 3: {
      result = 'Thứ 4';
      break;
    }
    case 4: {
      result = 'Thứ 5';
      break;
    }
    case 5: {
      result = 'Thứ 6';
      break;
    }
    case 6: {
      result = 'Thứ 7';
      break;
    }
    default: {
      result = '';
    }
  }
  return result;
};

const _getClearTime = isoString => {
  let result = '';
  const { hour, minute } = getDetailFromStr(isoString);
  result = `${cvtNumToDateStr(hour)} giờ ${cvtNumToDateStr(minute)} phút`;
  return result;
};

const _getClearDate = isoString => {
  let result = '';
  const { date, month, year } = getDetailFromStr(isoString);
  result = `ngày ${cvtNumToDateStr(date)} tháng ${cvtNumToDateStr(month)} năm ${year}`;
  return result;
};

const _getNotiData = (examId, userType, cashType, data) => {
  let result = {
    extra: {
      examId
    }
  };
  const notification_message = Object.assign(global.notification_message);
  const {
    call_video_schedule_out_doctor,
    call_video_schedule_in_doctor,
    call_video_schedule_remind_doctor,
    call_video_schedule_wait_confirm,
    call_video_schedule_remind_user
  } = notification_message;
  if (userType === 'doctor') {
    result['type'] = 1007;
    if (cashType === 'out') {
      result['title'] = call_video_schedule_out_doctor.title;
      result['body'] = call_video_schedule_out_doctor.body;
    } else if (cashType === 'in') {
      result['title'] = call_video_schedule_in_doctor.title;
      result['body'] = call_video_schedule_in_doctor.body;
    } else if (cashType === 'remind') {
      result['title'] = call_video_schedule_remind_doctor.title;
      if (data && data.hour && data.minute) {
        result['body'] = call_video_schedule_remind_doctor.body.replace('@time@', `${data.hour}:${data.minute}`);
      }
    } else if (cashType === 'user_confirmed') {
      result['title'] = call_video_schedule_confirmed_doctor.title;
      result['body'] = call_video_schedule_confirmed_doctor.body;
    }
  } else {
    result['type'] = 1006;
    if (cashType === 'confirm') {
      result['title'] = call_video_schedule_wait_confirm.title;
      if (data && data.before && data.after) {
        let fromStr = `${_getClearTime(data.before.start_time)} - ${_getClearTime(
          data.before.end_time
        )} ${_getClearDayOfWeek(data.before.day_of_week)} ${_getClearDate(data.before.date)}`;
        let toStr = `${_getClearTime(data.after.start_time)} - ${_getClearTime(
          data.after.end_time
        )} ${_getClearDayOfWeek(data.after.day_of_week)} ${_getClearDate(data.after.date)}`;
        let bodyStr = call_video_schedule_wait_confirm.body.replace('@before_time@', fromStr);
        result['body'] = bodyStr.replace('@after_time@', toStr);
      }
    } else if (cashType === 'user_confirmed') {
      result['title'] = call_video_schedule_confirmed_user.title;
      result['body'] = call_video_schedule_confirmed_user.body;
    }else if (cashType === 'remind') {
      result['title'] = call_video_schedule_remind_user.title;
      if (data && data.hour && data.minute) {
        result['body'] = call_video_schedule_remind_user.body.replace('@time@', `${data.hour}:${data.minute}`);
      }
    }
  }
  return result;
};

const sendNotiToUser = async (examId, userId, userType = 'doctor', cashType = 'out', data = {}) => {
  const dataSendNoti = _getNotiData(examId, userType, cashType, data);
  return await SendNotiToUserId(dataSendNoti, userId);
};

const cvtNumToDateStr = rawNumber => {
  let result = '';
  if (rawNumber < 10) {
    result = `0${rawNumber}`;
  } else {
    result = rawNumber + '';
  }
  return result;
};

const getDetailTimeWithTZ = () => {
  let timeNow = moment().tz(TIME_ZONE);
  const year = timeNow.year();
  const month = timeNow.month() + 1;
  const date = timeNow.date();
  const hour = timeNow.hour();
  const minute = timeNow.minute();
  const second = timeNow.second();
  const dayOfWeek = timeNow.day();
  return {
    year,
    month,
    date,
    hour,
    minute,
    second,
    dayOfWeek
  };
};

const addTodayJob = doc => {
  const timeNow = new Date();
  const { date, month, year } = getDetailFromStr(doc.date);
  const isToday = timeNow.getDate() === date && timeNow.getMonth() + 1 === month && timeNow.getFullYear() === year;
  if (isToday) {
    const jobData = {
      _id: doc._id,
      doctor: doc.doctor,
      start_time: doc.start_time,
      end_time: doc.end_time
    };
    const sendNotiJobData = getJobDataWithTitle(type.SEND_NOTI_TO_DOCTOR, { ...jobData });
    queue.create(type.SEND_NOTI_TO_DOCTOR, sendNotiJobData).save();
    const setExpireJobData = getJobDataWithTitle(type.SET_EXPIRE, { ...jobData });
    queue.create(type.SET_EXPIRE, setExpireJobData).save();
    const sendNotiJobDataUser = getJobDataWithTitle(type.REMIND_NOTI_TO_USER, { ...jobData });
    queue.create(type.REMIND_NOTI_TO_USER, sendNotiJobDataUser).save();
  }
};

module.exports = {
  getBlockTimeInfo,
  isObjectId,
  payForInvoice,
  doRefund,
  crBookInvData,
  checkAccountAndCreateInvoice,
  sendNotiToUser,
  cvtNumToDateStr,
  getDetailFromStr,
  getDetailTimeWithTZ,
  TIME_ZONE,
  REMIND_MINUTE_BEFORE,
  addTodayJob
};
