const ObjectId = require('mongoose').Types.ObjectId;
const { Mongoose } = require('mongoose');
const AutoPayConfigModel = require('./config.model');
const AutoPayHisModel = require('./history.model');
const AutoPayScheduleModel = require('./auto_pay_schedule.model');
const UserModel = require('../../models/user').Model;
const ProfileModel = require('../../models/profile').Model;
const AccountModel = require('../../models/account').Model;
const InvoiceModel = require('../../models/invoice').Model;
const Logger = require('../../helper/log_v3')
const {
  summaryTickets,
  payService,
  getPresListByPatientCode,
  payPresList,
  getValidTreatments,
  payForTreatments,
  FindTreatmentServices,
  payForOutHospital
} = require('../HIS/service');
const { FIND_HIS_PROFILE } = require('../../contants');
const { serverConfig, MIN_TAMUNG } = require('../HIS/config');
const { RequestPromise } = require('../../helper/helper');
const { LIMIT_AJUST_MILISECOND, EXPIRE_PENDING_TIME, NOT_DELAY_TYPES } = require('./config');

const LIMIT_RECORD = 10;
const DEFAULT_SORT = { created_time: -1 };

const _getConfigRecord = async (user_id, patient_code, source) => {
  const queryCond = {
    user_id,
    patient_code,
    source
  };
  return await AutoPayConfigModel.findOne(queryCond)
    .select({ _id: 1, is_active: 1, is_deleted: 1, confirm_service: 1 })
    .lean();
};

const _getClearPhoneNumber = phoneNumber => {
  const regex = /\D/gim;
  phoneNumber = phoneNumber.toString();
  phoneNumber = phoneNumber.replace('+84', '0');
  phoneNumber = phoneNumber.replace(regex, '');
  return phoneNumber.trim();
};

const _isSpecialCase = action => NOT_DELAY_TYPES[action] && !isNaN(NOT_DELAY_TYPES[action]['delayTime'])

const validateHospitalSource = source => {
  const hosSources = ['hong_duc', 'ung_buou', 'nhi_dong', 'drkhoa'];
  if (!source || hosSources.includes(source) === false) {
    throw new Error('Không tìm thấy thông tin bệnh viện !');
  }
  return;
};

const setPatientCodeToCond = (source, patient_code, queryCond = {}) => {
  switch (source) {
    case 'hong_duc': {
      queryCond['his_profile.patient_code'] = patient_code;
      break;
    }
    case 'ung_buou': {
      queryCond['ung_buou.patient_code'] = patient_code;
      break;
    }
    case 'nhi_dong': {
      queryCond['nhi_dong.patient_code'] = patient_code;
      break;
    }
    case 'drkhoa': {
      queryCond['drkhoa.patient_code'] = patient_code;
      break;
    }
  }
  return;
};

const setCheckPatientCodeToCond = (source, queryCond = {}) => {
  switch (source) {
    case 'hong_duc': {
      queryCond['his_profile.patient_code'] = { $exists: true };
      break;
    }
    case 'ung_buou': {
      queryCond['ung_buou.patient_code'] = { $exists: true };
      break;
    }
    case 'nhi_dong': {
      queryCond['nhi_dong.patient_code'] = { $exists: true };
      break;
    }
    case 'drkhoa': {
      queryCond['drkhoa.patient_code'] = { $exists: true };
      break;
    }
  }
  return;
};

const setSelectFieldsBySource = (source, selectFields = {}) => {
  switch (source) {
    case 'hong_duc': {
      selectFields['his_profile'] = 1;
      break;
    }
    case 'ung_buou': {
      selectFields['ung_buou'] = 1;
      break;
    }
    case 'nhi_dong': {
      selectFields['nhi_dong'] = 1;
      break;
    }
    case 'drkhoa': {
      selectFields['drkhoa'] = 1;
      break;
    }
  }
  return;
};

const _addAutoPaySchedule = async (user_id, history_id, status, his_noti_info) => {
  try {
    his_noti_info = typeof his_noti_info !== 'object' ? JSON.parse(his_noti_info) : his_noti_info;
  } catch (parseJSONError) {
    return;
  }
  const isValid =
    ObjectId.isValid(user_id) && ObjectId.isValid(history_id) && status && Object.keys(his_noti_info).length > 0;
  if (isValid === false) {
    return;
  }
  try {
    let { action, phone, patient_code, source } = his_noti_info;
    phone = phone instanceof Array && phone.length > 0 ? phone[0] : phone;
    phone = _getClearPhoneNumber(phone);
    await AutoPayScheduleModel.create({
      user_id,
      patient_code,
      phone: phone,
      action,
      history_id,
      status,
      source,
      his_noti_info
    });
  } catch (error) {
    console.error('[_addAutoPaySchedule] fail with error: ', error.message);
  }
  return;
};

// *********************** GET CONFIG LIST ***********************

const getList = async ({ page = 1, limit = LIMIT_RECORD, selectFields = {}, queryCond = {} }) => {
  // do something
  const skip = (page - 1) * limit;
  if (queryCond.username && !queryCond.user_id) {
    const username = queryCond.username;
    delete queryCond['username'];
    const userId = await _getUserInfoFromUsername(username);
    if (!userId) {
      return [];
    }
    queryCond['user_id'] = userId;
  }
  const totalPromise = AutoPayConfigModel.count(queryCond);
  const dataPromise = AutoPayConfigModel.find(queryCond)
    .populate({
      path: 'user_id',
      select: '_id first_name last_name username username2'
    })
    .populate({
      path: 'profile_id',
      select: '_id his_profile relationship sex last_name first_name'
    })
    .sort(DEFAULT_SORT)
    .select(selectFields)
    .lean()
    .skip(skip)
    .limit(limit);
  const [total, data] = await Promise.all([totalPromise, dataPromise]);
  return {
    data,
    total,
    limit
  };
};

// *********************** GET PROFILE LIST ***********************
const getProfilesFromUsername = async (username, source) => {
  validateHospitalSource(source);
  const userId = await _getUserInfoFromUsername(username);
  if (!userId) {
    throw new Error('Không tìm thấy thông tin người dùng !');
  }
  const queryCond = {
    user: userId,
    active: 1
  };
  const selectFields = { his_profile: 1, relationship: 1, sex: 1, last_name: 1, first_name: 1 };
  setCheckPatientCodeToCond(source, queryCond);
  setSelectFieldsBySource(source, selectFields);
  const profiles = await ProfileModel.find(queryCond)
    .select(selectFields)
    .lean();
  return {
    user_id: userId,
    profiles
  };
};

// *********************** CREATE NEW CONFIG ***********************

const _getUserInfoFromUsername = async (username, onlyId = true) => {
  const queryCond = {
    $or: [{ username }, { username2: username }]
  };
  const userInfo = await UserModel.findOne(queryCond).lean();
  if (!userInfo) {
    return null;
  } else if (onlyId) {
    return userInfo._id;
  }
  return userInfo;
};

const _getProfileIdFromPatientCode = async (user_id, patient_code, source) => {
  validateHospitalSource(source);
  const queryCond = {
    user: user_id
  };
  setPatientCodeToCond(source, patient_code, queryCond);
  const profileInfo = await ProfileModel.findOne(queryCond)
    .select({ _id: 1, user: 1 })
    .lean();
  return profileInfo;
};

const createNew = async createData => {
  const { user_id, profile_id, patient_code, source } = createData;
  const dataIsValid = ObjectId.isValid(user_id) && ObjectId.isValid(profile_id) && patient_code && source;
  if (dataIsValid === false) {
    throw new Error('Dữ liệu không hợp lệ !');
  }
  const profileInfo = await _getProfileIdFromPatientCode(user_id, patient_code, source);
  if (!profileInfo) {
    throw new Error('Không tìm thấy thông tin profile !');
  }
  const newData = {
    ...createData,
    user_id,
    profile_id,
    source,
    patient_code
  };
  try {
    const newConfig = await AutoPayConfigModel.create(newData);
    return newConfig;
  } catch (error) {
    const message = error.message;
    if (message === 'RecordIsDeletedBefore') {
      const queryCond = { user_id, profile_id, patient_code, source };
      const updateData = { is_deleted: false };
      const opts = { new: true };
      const updateRecord = await AutoPayConfigModel.findOneAndUpdate(queryCond, updateData, opts);
      return updateRecord;
    }
    throw error;
  }
};

// *********************** UPDATE CONFIG ***********************

const updateById = async (_id, updateOpts = null) => {
  if (!updateOpts) {
    throw new Error('Không tìm thấy dữ liệu cập nhật !');
  }
  const updatedRecord = await AutoPayConfigModel.findByIdAndUpdate(_id, updateOpts, { new: true });
  return updatedRecord;
};

const updateCustom = async updateData => {
  if (!updateData || Object.keys(updateData).length === 0) {
    throw new Error('Invalid data !');
  }
  const { user_id, profile_id, patient_code, source } = updateData;
  const validData = ObjectId.isValid(user_id) && ObjectId.isValid(profile_id) && patient_code && source ? true : false;
  if (validData === false) {
    throw new Error('Invalid data !');
  }
  const queryCond = {
    user_id,
    profile_id,
    patient_code,
    source
  };
  const update = { ...updateData };
  delete update['user_id'];
  delete update['profile_id'];
  delete update['patient_code'];
  delete update['source'];
  if (Object.keys(update).length === 0) {
    throw new Error('Nothing to update !');
  }
  const updatedConfig = await AutoPayConfigModel.findOneAndUpdate(
    queryCond,
    {
      $set: update
    },
    { new: true }
  );
  if (!updatedConfig) {
    throw new Error('Config is not found !');
  }
  return updatedConfig;
};

const _getUserAndConfigInfo = async (phone, patient_code, hospital_source) => {
  try {
    const user = await _getUserInfoFromUsername(phone, false);
    if (!user) {
      throw new Error('Không tìm thấy thông tin user !');
    }
    const configInfo = await _getConfigRecord(user._id, patient_code, hospital_source);
    if (!configInfo || configInfo.is_deleted) {
      throw new Error('Người dùng này chưa đăng ký thanh toán tự động !');
    } else if (configInfo.is_active !== true) {
      throw new Error('Đã đăng ký thanh toán tự đông nhưng chưa được active !');
    }
    return {
      user,
      configInfo
    };
  } catch (error) {
    throw new Error(error.message);
  }
};

const _payForTicket = async (phone, patient_code, his_noti_info = {}, scheduleInfo) => {
  try {
    const hospital_source = 'hong_duc';
    const pay_type = 'his_thuho_ngoaitru';
    let user, configInfo;
    try {
      const userAndConfigInfo = await _getUserAndConfigInfo(phone, patient_code, hospital_source);
      user = userAndConfigInfo.user;
      configInfo = userAndConfigInfo.configInfo;
    } catch (error) {
      await _setScheduleErrMess(scheduleInfo, error.message);
      return false;
    }
    const ticketSummary = await summaryTickets(patient_code, { user_id: user._id });
    const { summary } = ticketSummary;
    const targetSummary = summary instanceof Array && summary.length > 0 ? summary[0] : null;
    if (!targetSummary) {
      return true;
    }
    const newHisData = {
      config_id: configInfo._id,
      pay_type
    };
    const historyInfo = await AutoPayHisModel.create(newHisData);
    if (scheduleInfo instanceof Mongoose.prototype.Document) {
      scheduleInfo['history_id'] = historyInfo._id;
      scheduleInfo['his_noti_info'] = his_noti_info;
      await scheduleInfo.save();
    }
    const { ticket_id } = targetSummary;
    historyInfo['pay_request'] = {
      ticket_id,
      user
    };
    try {
      const payResult = await payService(patient_code, ticket_id, hospital_source, user);
      historyInfo['pay_result'] = { ...payResult };
      await historyInfo.save();
      if (payResult.isSuccess === false) {
        if (payResult.error.indexOf('balanceIsNotEnough') >= 0) {
          if (!scheduleInfo) {
            await _addAutoPaySchedule(user._id, historyInfo._id, 'pending', his_noti_info);
          } else {
            await _setScheduleErrMess(scheduleInfo, 'Tài khoản không đủ tiền để thanh toán !');
          }
        }
      }
      return payResult.isSuccess;
    } catch (error) {
      historyInfo['pay_result'] = {
        error_message: error.message
      };
      await historyInfo.save();
      await _setScheduleErrMess(scheduleInfo, error.message);
      return false;
    }
  } catch (finalErr) {
    await _setScheduleErrMess(scheduleInfo, finalErr.message);
    return false;
  }
};

const _payPresList = async (phone, patient_code, his_noti_info = {}, scheduleInfo) => {
  try {
    const hospital_source = 'hong_duc';
    const pay_type = 'his_thuho_toathuoc';
    let user, configInfo;
    try {
      const userAndConfigInfo = await _getUserAndConfigInfo(phone, patient_code, hospital_source);
      user = userAndConfigInfo.user;
      configInfo = userAndConfigInfo.configInfo;
    } catch (error) {
      await _setScheduleErrMess(scheduleInfo, error.message);
      return false;
    }
    const presInfo = await getPresListByPatientCode(patient_code, user);
    let { patient_info, pres_list } = presInfo;
    let solvedCounter = 0;
    let notEnoughBalance = false;
    if (pres_list.length > 0) {
      for (const pres_item of pres_list) {
        if (notEnoughBalance === false) {
          const { detail, ticket_id, prescription_id, medical_record_id } = pres_item;
          const { prescription_item } = detail;
          const newHisData = {
            config_id: configInfo._id,
            pay_type
          };
          const historyInfo = await AutoPayHisModel.create(newHisData);
          try {
            historyInfo['pay_request'] = {
              ticket_id,
              prescription_id,
              medical_record_id,
              user
            };
            const payResult = await payPresList(patient_info, pres_item, prescription_item, hospital_source, user, true);
            historyInfo['pay_result'] = { ...payResult };
            await historyInfo.save();
            if (payResult.isSuccess === false) {
              // Not enough balance
              if (payResult.error.indexOf('balanceIsNotEnough') >= 0) {
                notEnoughBalance = true;
                if (scheduleInfo instanceof Mongoose.prototype.Document) {
                  scheduleInfo['history_id'] = historyInfo._id;
                  scheduleInfo['his_noti_info'] = his_noti_info;
                  scheduleInfo['error_message'] = 'Tài khoản không đủ tiền để thanh toán !';
                  await scheduleInfo.save();
                } else {
                  await _addAutoPaySchedule(user._id, historyInfo._id, 'pending', his_noti_info);
                }
              }
              // Not enough drugs
              else if (payResult.error.indexOf('Số lượng thuốc không đủ') >= 0) {
                if (scheduleInfo instanceof Mongoose.prototype.Document) {
                  scheduleInfo['history_id'] = historyInfo._id;
                  scheduleInfo['his_noti_info'] = his_noti_info;
                  scheduleInfo['error_message'] = 'Số lượng thuốc không đủ!';
                  await scheduleInfo.save();
                } else {
                  await _addAutoPaySchedule(user._id, historyInfo._id, 'pending', his_noti_info);
                }
              }

              else if (payResult.error && typeof payResult.error == 'string') {
                if (scheduleInfo instanceof Mongoose.prototype.Document) {
                  scheduleInfo['history_id'] = historyInfo._id;
                  scheduleInfo['his_noti_info'] = his_noti_info;
                  scheduleInfo['error_message'] = payResult.error;
                  await scheduleInfo.save();
                } else {
                  await _addAutoPaySchedule(user._id, historyInfo._id, 'pending', his_noti_info);
                }
              }


            } else {
              solvedCounter += 1;
            }
          } catch (error) {
            historyInfo['pay_result'] = {
              error_message: error.message
            };
            await historyInfo.save();
            await _setScheduleErrMess(scheduleInfo, error.message);
          }
        }
      }
      return solvedCounter === pres_list.length;
    }
    return true;
  } catch (finalErr) {
    await _setScheduleErrMess(scheduleInfo, finalErr.message);
    return false;
  }
};

const _payTreatment = async (phone, patient_code, his_noti_info = {}, scheduleInfo) => {
  const hospital_source = 'hong_duc';
  const pay_type = 'his_tamung_noitru';
  let user, configInfo;
  try {
    const userAndConfigInfo = await _getUserAndConfigInfo(phone, patient_code, hospital_source);
    user = userAndConfigInfo.user;
    configInfo = userAndConfigInfo.configInfo;
  } catch (error) {
    await _setScheduleErrMess(scheduleInfo, error.message);
    return false;
  }
  const accountInfo = await AccountModel.findOne({ user: user._id }).lean();
  const treatment_info = await getValidTreatments(patient_code, user);
  if (!treatment_info) {
    return true;
  }
  const { treatment_list } = treatment_info;
  const { check_in_out_hospital_record_id } = treatment_list[0];
  const amount = his_noti_info.amount_suggest || parseInt(accountInfo.balance);
  const newHisData = {
    config_id: configInfo._id,
    pay_type
  };
  const historyInfo = await AutoPayHisModel.create(newHisData);
  if (scheduleInfo instanceof Mongoose.prototype.Document) {
    scheduleInfo['history_id'] = historyInfo._id;
    scheduleInfo['his_noti_info'] = his_noti_info;
    await scheduleInfo.save();
  }
  historyInfo['pay_request'] = {
    treatment_item: treatment_list[0],
    amount,
    patient_code,
    hospital_source,
    user
  };
  if (!accountInfo || accountInfo.balance < MIN_TAMUNG) {
    await _addAutoPaySchedule(user._id, historyInfo._id, 'pending', his_noti_info);
    historyInfo['pay_result'] = {
      error_message: `Tài khoản không đủ tiền để tạm ứng ( < ${MIN_TAMUNG}}) !`
    };
    await historyInfo.save();
    return false;
  }
  try {
    const payResult = await payForTreatments(
      check_in_out_hospital_record_id,
      patient_code,
      amount,
      hospital_source,
      user,
      treatment_info
    );
    historyInfo['pay_result'] = { ...payResult };
    await historyInfo.save();
    if (payResult.isSuccess === false) {
      if (payResult.error.indexOf('balanceIsNotEnough') >= 0 && !scheduleInfo) {
        await _addAutoPaySchedule(user._id, historyInfo._id, 'pending', his_noti_info);
      }
    }
    return payResult.isSuccess;
  } catch (error) {
    historyInfo['pay_result'] = {
      error_message: error.message
    };
    await historyInfo.save();
    return false;
  }
};

const _payFinalTreatment = async (phone, patient_code, his_noti_info = {}, scheduleInfo) => {
  const hospital_source = 'hong_duc';
  const pay_type = 'his_thanhtoan_xuatvien';
  // GET patient info
  let patientInfo = null;
  let treatment_info = null;
  let user, configInfo;
  let historyInfo = null;
  try {
    try {
      const userAndConfigInfo = await _getUserAndConfigInfo(phone, patient_code, hospital_source);
      user = userAndConfigInfo.user;
      configInfo = userAndConfigInfo.configInfo;
      const newHisData = {
        config_id: configInfo._id,
        pay_type
      };
      historyInfo = await AutoPayHisModel.create(newHisData);
      if (scheduleInfo instanceof Mongoose.prototype.Document) {
        scheduleInfo['history_id'] = historyInfo._id;
        scheduleInfo['his_noti_info'] = his_noti_info;
        await scheduleInfo.save();
      }
    } catch (error) {
      await _setScheduleErrMess(scheduleInfo, error.message);
      return false;
    }
    // Now just apply for hong_duc
    if (hospital_source == 'hong_duc') {
      // Get patient info
      patientInfo = await _getHisPatientInfo(patient_code);
      // Get treatment 
      treatment_info = await getValidTreatments(patient_code, {});
      const { treatment_list } = treatment_info;
      const { check_in_out_hospital_record_id } = treatment_list[0];
      let { pay_receipt } = await FindTreatmentServices(patientInfo.person_id, check_in_out_hospital_record_id)
      // Pay 
      let dataPay = {
        check_in_out_hospital_record_id,
        note: '',
        patient_id: patientInfo.person_id,
        pay_receipt,
        hospital_source,
        patient_info: patientInfo
      }

      historyInfo['pay_request'] = dataPay;
      let result = await payForOutHospital(user, dataPay);
      historyInfo['pay_result'] = { ...result };
      await historyInfo.save();
      return result
    }
  } catch (ex) {
    Logger.error(ex)
    historyInfo['pay_result'] = {
      error_message: ex.message
    };
    await historyInfo.save();
    throw ex
  }
}

// setTimeout(function () {
//   _payFinalTreatment('01884372011', '380715', null, null)
// }, 5000)

const _getHisPatientInfo = async patient_code => {
  try {
    const url = serverConfig.domain + FIND_HIS_PROFILE;
    const requestOpts = {
      url,
      method: 'POST',
      body: {
        patient_code
      },
      json: true,
      headers: {
        appKey: serverConfig.token
      }
    };
    const hisInfoData = await RequestPromise(requestOpts);
    const { success, data } = hisInfoData;
    const isValid =
      success == true &&
      data instanceof Array &&
      data.length === 1 &&
      typeof data[0] === 'object' &&
      Object.keys(data[0]).includes('phone_number');
    if (isValid === false) {
      return null;
    }
    return data[0];
  } catch (error) {
    console.error('[_getHisPatientInfo] fail with error: ', error);
    return null;
  }
};



// *********************** AUTO PAY FUNCTIONS ***********************

const _setScheduleErrMess = async (scheduleInfo, errMess = '') => {
  try {
    if (scheduleInfo instanceof Mongoose.prototype.Document) {
      scheduleInfo['error_message'] = errMess;
      await scheduleInfo.constructor.findOneAndUpdate({ _id: scheduleInfo._id }, {
        $set: {
          error_message: errMess
        }
      })
    }
  } catch (error) {
    console.error('[_setScheduleErrMess] has error: ', error);
  }
  return;
};

const _isExpired = async scheduleInfo => {
  try {
    const lastModifiedTime = new Date(scheduleInfo.modified_time).getTime();
    const currentTime = Date.now();
    if (currentTime - lastModifiedTime >= EXPIRE_PENDING_TIME) {
      scheduleInfo['status'] = 'expired';
      await scheduleInfo.save();
      return true;
    }
    return false;
  } catch (error) {
    throw new Error('[_isExpired] Không thể kiểm tra thời gian hết hạn: ', error);
  }
};
// HIS (Hồng Đức)
const autoPayForServiceHIS = async (hisNotiData, scheduleInfo = null) => {
  // {
  //     patient_code : "312311",// Ma benh nhan
  //     phone : ["090453137"],
  //     title : "Bạn có dịch vụ cần thanh toán",
  //     body : "Bạn có 1 dich vụ của bệnh viện hông đưc cần thanh toán.",
  //     action: 'noti_seq' , // noti_seq , noti_appoint , other, pay_service , pay_pres , advance_pay
  //     suggest_amount : 50000 ,// for advance_pay action
  //     extra : {
  //        url :"https;//mp3.zing.vn" // option - Link liên kết chuyển web khi click noti.
  //     }
  // }
  console.log('------ AUTO PAY SERVICE IS RUNNING !');
  if (scheduleInfo && scheduleInfo.status !== 'wait_regist') {
    const isExpired = await _isExpired(scheduleInfo);
    if (isExpired) {
      throw 'Đã quá hạn thanh toán !'
    }
  }

  let { action, phone, patient_code } = hisNotiData;
  if ((!patient_code && !phone) || !patient_code) {
    await _setScheduleErrMess(scheduleInfo, 'Dữ liệu không hợp lệ !');
    return false;
  }
  if (!phone || phone.length === 0 || phone[0] === '') {
    const hisPatientInfo = await _getHisPatientInfo(patient_code);
    if (!hisPatientInfo) {
      await _setScheduleErrMess(scheduleInfo, 'Không tìm thấy thông tin bệnh nhân từ HIS !');
      return false;
    }
    const { phone_number } = hisPatientInfo;
    if (!phone_number || phone_number.toString().trim() === '') {
      await _setScheduleErrMess(scheduleInfo, 'Số điện thoại không hợp lệ !');
      return false;
    }
    phone = phone_number;
  }
  phone = phone instanceof Array && phone.length > 0 ? phone[0] : phone;
  phone = _getClearPhoneNumber(phone);
  let result = null;
  switch (action) {
    case 'pay_service': {
      result = await _payForTicket(phone, patient_code, hisNotiData, scheduleInfo);
      break;
    }
    case 'confirm_service': {
      return await _payForTicket(phone, patient_code, hisNotiData, scheduleInfo);
    }
    case 'pay_pres': {
      result = await _payPresList(phone, patient_code, hisNotiData, scheduleInfo);
      break;
    }
    case 'noi_tru': {
      result = await _payTreatment(phone, patient_code, hisNotiData, scheduleInfo);
      break;
    }
    case 'thanh_toan_xuat_vien':
      result = await _payFinalTreatment(phone, patient_code, hisNotiData, scheduleInfo);
      break;

  }

  // if (result &&  result.pay_result &&  result.pay_result.data && result.pay_result.data._id){
  //   await InvoiceModel.update({ _id :   result.pay_result.data._id },{ $set : { auto_pay : true } })
  // }
  return result;
};

const checkSchedulePending = async user_id => {
  try {
    const queryCond = {
      user_id,
      status: 'pending'
    };
    const pendingSchedules = await AutoPayScheduleModel.find(queryCond);
    if (pendingSchedules.length > 0) {
      for (const pendingItem of pendingSchedules) {
        try {
          const payData = { ...pendingItem['_doc'] };
          const payStatus = await autoPayForServiceHIS(payData, pendingItem);
          if (payStatus) {
            pendingItem['status'] = 'solved';
            await pendingItem.save();
          }
        } catch (error) {
          console.error('[checkSchedulePending] has error: ', error);
        }
      }
    }
  } catch (error) {
    console.error('[checkSchedulePending] fail with error: ', error);
  }
  return;
};

const payByScheduleId = async scheduleId => {
  try {
    const queryCond = {
      _id: scheduleId,
      status: { $in: ['pending', 'draft'] }
    };
    const schedules = await AutoPayScheduleModel.find(queryCond);
    if (schedules.length > 0) {
      for (const item of schedules) {
        try {
          const payData = { ...item['_doc'] };
          const payStatus = await autoPayForServiceHIS(payData, item);
          if (payStatus) {
            item['status'] = 'solved';
            await item.save();
          }

        } catch (ex) {
          item['status'] = 'pending';
          if (typeof ex == 'string')
            item['error_message'] = typeof ex == 'string' ? ex : 'Có lỗi khi thanh toán'
          else 
            item['error_message'] = ex.message
          await item.save();
          console.error('[checkSchedulePending] has error: ', ex);
        }

        return await AutoPayScheduleModel.findOne({ _id: scheduleId })
      }
    }
  } catch (error) {
    console.error('[checkSchedulePending] fail with error: ', error);
  }
  return false;
};


const _callAgain = (scheduleInfo, clearHisNotiData, userId, fn) => {
  const lastModifiedTime = new Date(scheduleInfo.modified_time);
  const currentTime = Date.now();

  const { action } = clearHisNotiData;
  const isSpecialCase = _isSpecialCase(action);

  let delayTime = isSpecialCase ? NOT_DELAY_TYPES[action]['delayTime'] : LIMIT_AJUST_MILISECOND;

  if (currentTime - lastModifiedTime.getTime() < delayTime) {
    const newDelayTime = lastModifiedTime.getTime() + delayTime - currentTime;
    if (!scheduleInfo.confirm_service || scheduleInfo.confirm_service === false) {
      setTimeout(async function () {
        await fn(clearHisNotiData, true, userId, scheduleInfo);
      }, newDelayTime);
    } else if (scheduleInfo.confirm_service === true) {
      return false;
    }
  }
  return false
}

const addDraftSchedule = async (hisNotiData, reCheck = false, userId = null, scheduleInfo = null) => {
  try {
    let { action, phone, patient_code, source } = hisNotiData;
    if (reCheck === false) {
      if ((!patient_code && !phone) || !patient_code) {
        return;
      }
      if (!phone || phone.length === 0 || phone[0] === '') {
        const hisPatientInfo = await _getHisPatientInfo(patient_code);
        if (!hisPatientInfo) {
          return;
        }
        const { phone_number } = hisPatientInfo;
        phone = phone_number;
      }
      phone = phone instanceof Array && phone.length > 0 ? phone[0] : phone;
      phone = _getClearPhoneNumber(phone);
      userId = await _getUserInfoFromUsername(phone, true);
    }
    if (!userId) {
      return;
    }
    const queryCond = {
      user_id: userId,
      patient_code,
      phone,
      action,
      status: 'draft',
      source
    };
    const clearHisNotiData = { action, phone, patient_code, source };
    const configInfo = await _getConfigRecord(userId, patient_code, source);
    if (reCheck === false) {
      const draftSchedule = await AutoPayScheduleModel.findOneAndUpdate(queryCond, queryCond, {
        upsert: true,
        setDefaultsOnInsert: true
      }).lean();
      if (!draftSchedule) {
        if (configInfo && configInfo.confirm_service === true) {
          return await addDraftSchedule(clearHisNotiData, true, userId);
        }
        const isSpecialCase = _isSpecialCase(action)
        if (isSpecialCase) {
          setTimeout(async function () {
            await addDraftSchedule(clearHisNotiData, true, userId);
          }, NOT_DELAY_TYPES[action]['delayTime']);
          return;
        }
        setTimeout(async function () {
          await addDraftSchedule(clearHisNotiData, true, userId);
        }, LIMIT_AJUST_MILISECOND);
      }
      return;
    }
    if (!(scheduleInfo instanceof Mongoose.prototype.Document)) {
      scheduleInfo = await AutoPayScheduleModel.findOne(queryCond);
    }
    if (!scheduleInfo) {
      return;
    }
    let checkAgain;
    if (configInfo && configInfo.confirm_service === true) {
      checkAgain = false;
    } else {
      checkAgain = _callAgain(scheduleInfo, clearHisNotiData, userId, addDraftSchedule)
    }
    if (checkAgain) {
      return;
    }
    const payData = { ...scheduleInfo['_doc'] };
    const payStatus = await autoPayForServiceHIS(payData, scheduleInfo);
    if (payStatus) {
      scheduleInfo['status'] = 'solved';
    } else {
      scheduleInfo['status'] = 'pending';
    }
    await scheduleInfo.save();
  } catch (error) {
    console.error('[addDraftSchedule] has error: ', error);
    if (!(scheduleInfo instanceof Mongoose.prototype.Document)) {
      scheduleInfo['error_message'] = error.message;
      await scheduleInfo.save();
    }
  }
  return;
};


const createDraftSchedule = async (data) => {
  try {
    let { action, phone, patient_code, source, amount_suggest } = data;
    phone = phone.length > 0 ? phone[0] : '';
    let userId = await _getUserInfoFromUsername(phone, true);
    let newSche = {
      user_id: userId,
      patient_code,
      phone,
      action,
      status: 'draft',
      source
    }

    if (amount_suggest) newSche.amount_suggest = amount_suggest;
    let createdSche = await AutoPayScheduleModel.findOneAndUpdate(newSche, newSche, {
      upsert: true,
      new: true,
    });
    return createdSche
  } catch (ex) {
    throw ex;
  }
  return false;
}
/**
 * @name  addWaitRegistSchedule
 * @param {object} hisNotiData
 * @param {stirng} hisNotiData.action : action save and process
 * @param {string} hisNotiData.phone : username of user
 * @param {string} hisNotiData.patient_code : will pay for patient_code
 * @param {string} hisNotiData.source : will pay for hospital
 * @param {bool} hisNotiData.pay_immidiately : will pay immidiately 
 */
const addWaitRegistSchedule = async hisNotiData => {
  try {
    let { action, phone, patient_code, source } = hisNotiData;
    if ((!patient_code && !phone) || !patient_code) {
      return;
    }
    if (!phone || phone.length === 0 || phone[0] === '') {
      const hisPatientInfo = await _getHisPatientInfo(patient_code);
      if (!hisPatientInfo) {
        return;
      }
      const { phone_number } = hisPatientInfo;
      phone = phone_number;
    }
    phone = phone instanceof Array && phone.length > 0 ? phone[0] : phone;
    phone = _getClearPhoneNumber(phone);
    const userId = await _getUserInfoFromUsername(phone, true);
    if (!userId) {
      const waitRegistData = {
        patient_code,
        phone,
        action,
        status: 'wait_regist',
        source
      };
      await AutoPayScheduleModel.findOneAndUpdate(waitRegistData, waitRegistData, {
        upsert: true,
        setDefaultsOnInsert: true
      });
      return;
    }
    const waitRegistData = {
      user_id: userId,
      patient_code,
      phone,
      action,
      status: {
        $in: ['draft', 'pending']
      },
      source
    };
    const clearHisNotiData = { action, phone, patient_code, source };
    const scheduleInfo = await AutoPayScheduleModel.findOne(waitRegistData);
    if (!scheduleInfo) {
      await addDraftSchedule(clearHisNotiData);
      return;
    }
    const isDraft = scheduleInfo.status === 'draft'
    const isScpecialCase = _isSpecialCase(action)
    if (isDraft && isScpecialCase === false) {
      scheduleInfo['modified_time'] = new Date();
      await scheduleInfo.save();
      await addDraftSchedule(clearHisNotiData);
      return;
    }
    const payStatus = await autoPayForServiceHIS(clearHisNotiData, scheduleInfo);
    if (payStatus) {
      scheduleInfo['status'] = 'solved'
      await scheduleInfo.save();
    }
  } catch (error) {
    console.error('[addWaitRegistSchedule] has error: ', error);
  }
  return;
};

const autoPayAfterCreateConfig = async configData => {
  try {
    if (configData.is_active) {
      const source = configData.source;
      const userId = configData.user_id._id;
      const patient_code = configData.patient_code;
      const phone = configData.user_id.username || configData.user_id.username2;
      const queryCond = {
        phone,
        patient_code,
        source,
        status: {
          $in: ['wait_regist', 'pending']
        }
      };
      const scheduleInfo = await AutoPayScheduleModel.findOne(queryCond);
      if (!scheduleInfo) {
        return;
      }
      const autoPayData = { ...scheduleInfo['_doc'] };
      if (scheduleInfo.status === 'wait_regist') {
        scheduleInfo['user_id'] = userId;
        scheduleInfo['status'] = 'draft';
        await scheduleInfo.save();
        await addDraftSchedule(autoPayData, true, userId, scheduleInfo);
      } else {
        const payStatus = await autoPayForServiceHIS(autoPayData, scheduleInfo);
        if (payStatus) {
          scheduleInfo['status'] = 'solved';
        } else {
          scheduleInfo['status'] = 'pending';
        }
        await scheduleInfo.save();
      }
    }
  } catch (error) {
    console.error('[autoPayAfterCreateConfig] has error: ', error.message);
  }
  return;
};

// *********************** Schdule history ***********************
const getSchedules = async ({ page, limit, ...otherOpts }) => {
  page = isNaN(parseInt(page)) ? 1 : parseInt(page);
  limit = isNaN(parseInt(limit)) ? 20 : parseInt(limit);
  const skip = (page - 1) * limit;
  const queryCond = { ...otherOpts };
  const schedulesPromise = AutoPayScheduleModel.find(queryCond)
    .populate({
      path: 'user_id',
      select: 'first_name last_name'
    })
    .select({ his_noti_info: 0 })
    .sort({ modified_time: -1 })
    .skip(skip)
    .limit(limit)
    .lean();
  const totalPromise = AutoPayScheduleModel.count(queryCond);
  const [schedules, total] = await Promise.all([schedulesPromise, totalPromise]);
  return {
    schedules,
    total,
    page,
    limit
  };
};

const repaySchedule = async scheduleId => {
  const scheduleInfo = await AutoPayScheduleModel.findById(scheduleId);
  if (!scheduleInfo) {
    throw new Error('Không tìm thấy thông tin record !');
  }
  if (['draft', 'pending'].includes(scheduleInfo.status) === false) {
    throw new Error('Trạng thái phải là draft hoặc pending !');
  }
  const clearHisNotiData = {
    ...scheduleInfo['_doc']
  };
  const repayStatus = await autoPayForServiceHIS(clearHisNotiData, scheduleInfo);
  if (repayStatus) {
    scheduleInfo['status'] = 'solved'
  } else {
    scheduleInfo['status'] = 'pending'
  }
  await scheduleInfo.save();
  return;
};

module.exports = {
  getList,
  createNew,
  updateCustom,
  getProfilesFromUsername,
  updateById,
  autoPayForServiceHIS,
  checkSchedulePending,
  addDraftSchedule,
  addWaitRegistSchedule,
  autoPayAfterCreateConfig,
  getSchedules,
  repaySchedule,
  payByScheduleId,
  createDraftSchedule
};
