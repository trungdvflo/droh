const { successHandler, exceptionHandler } = require('../../helper/helper');
const { GetERR } = require('../../error_code')
const {
  getList,
  createNew,
  getProfilesFromUsername,
  updateById,
  checkSchedulePending,
  updateCustom,
  autoPayAfterCreateConfig,
  getSchedules,
  repaySchedule,
  createDraftSchedule,
  payByScheduleId
} = require('./services');

const GetListCtrl = async (req, res, next) => {
  try {
    const query = req.query;
    const page = query.page && !isNaN(parseInt(query.page)) ? parseInt(query.page) : 1;
    const limit = query.limit && !isNaN(parseInt(query.limit)) ? parseInt(query.limit) : 10;
    const selectFields = {
      modified_time: 0
    };
    delete query['page']
    delete query['limit']
    const queryCond = {
      is_deleted: { $ne: true },
      ...query
    };
    // ******************* query filter *****************
    if (query.hospital_source && query.hospital_source !== '') {
      queryCond['source'] = query.hospital_source;
    }
    if (query.active_status && query.active_status !== '') {
      queryCond['is_active'] = query.active_status;
    }

    const requestOpts = {
      page,
      limit,
      selectFields,
      queryCond
    };
    const resData = await getList(requestOpts);
    return successHandler(res, true, 200, resData);
  } catch (error) {
    return exceptionHandler(res, error);
  }
};

const CreateNewCtrl = async (req, res, next) => {
  try {
    const clientData = req.body && req.body.one_health_msg ? req.body.one_health_msg : null;
    if (!clientData || Object.keys(clientData).length === 0) {
      throw new Error('Body data not found !');
    }
    const resData = await createNew(clientData);
    successHandler(res, true, 201, resData);
    await autoPayAfterCreateConfig(resData);
    return;
  } catch (error) {
    return exceptionHandler(res, error);
  }
};

const CustomUpdateCtrl = async (req, res, next) => {
  try {
    const clientData = req.body.one_health_msg;
    const respData = await updateCustom(clientData);
    successHandler(res, true, 200, respData);
    await autoPayAfterCreateConfig(respData);
    return;
  } catch (error) {
    return exceptionHandler(res, error);
  }
};

const GetProfilesCtrl = async (req, res, next) => {
  try {
    const username = req.params.username;
    const source = req.params.source;
    const profiles = await getProfilesFromUsername(username, source);
    return successHandler(res, true, 200, profiles);
  } catch (error) {
    return exceptionHandler(res, error);
  }
};

const UpdateConfigCtrl = async (req, res, next) => {
  try {
    const id = req.params.id;
    const clientData = req.body && req.body.one_health_msg ? req.body.one_health_msg : null;
    if (!clientData) {
      throw new Error('Không tìm thấy dữ liệu cập nhật !');
    }
    const updateOpts = {
      $set: clientData
    };
    const resp = await updateById(id, updateOpts);
    successHandler(res, true, 200, resp);
    await autoPayAfterCreateConfig(resp);
    return;
  } catch (error) {
    return exceptionHandler(res, error);
  }
};

const DeleteConfigCtrl = async (req, res, next) => {
  try {
    const id = req.params.id;
    const updateOpts = {
      $set: {
        is_deleted: true
      }
    };
    const resp = await updateById(id, updateOpts);
    return successHandler(res, true, 200, resp);
  } catch (error) {
    return exceptionHandler(res, error);
  }
};

const CheckAutoPay = async (req, res, next) => {
  try {
    const user_id = req.params.user_id;
    successHandler(res, true, 200, {});
    await checkSchedulePending(user_id);
    return;
  } catch (error) {
    return exceptionHandler(res, error);
  }
};

const AutoPayImmediately = async (req, res, next) => {
  try {
   
    // data = {
    //   patient_code : data.patient_code,
    //   action : data.action,
    //   phone : [ data.phone ], 
    //   title : 'Thanh toán viện phí',
    //   body : 'Thanh toán viện phí',
    //   amount_suggest : 'Thanh toán viện phí' // for noi_tru (action)
    // }
    let data = req.body && req.body.one_health_msg;
    data.source = data.source || 'hong_duc'
    if (!data.phone || data.phone.length == 0)
      return successHandler(res, false, 201, {}, GetERR('InvalidFormat', 'vi', 'Không tìm thấy số điện thoại trong thông tin bệnh nhân'));
      
    if (data.action != 'confirm_service' && data.action != 'pay_pres' && data.action != 'noi_tru' && data.action != 'thanh_toan_xuat_vien')
      return successHandler(res, false, 201, {}, GetERR('InvalidFormat', 'vi', 'Hành dộng không được chấp nhận!'));

    // Create schedule to pay because to save log payment
    let sche = await createDraftSchedule(data)
    // Pay and return 
    let result = await payByScheduleId(sche._id);
    // check status and error 
    if (!result)
      return successHandler(res, false, 201, {}, GetERR('PaymentNotSuccess', 'vi'));

    if (result.status != 'solved') {
      return successHandler(res, false, 201, {}, GetERR('PaymentNotSuccess', 'vi', result.error_message));
    }

    return successHandler(res, true, 200, {});
  } catch (error) {
    if (error instanceof Error){
      console.error(error)
    }
    return exceptionHandler(res, error);
  }
};

const GetScheduleList = async (req, res, next) => {
  try {
    const query = req.query;
    const respData = await getSchedules(query);
    return successHandler(res, true, 200, respData)
  } catch (error) {
    return exceptionHandler(res, error);
  }
};

const RepaySchedule = async (req, res, next) => {
  try {
    const scheduleId = req.params.scheduleId;
    successHandler(res, true, 200, {});
    await repaySchedule(scheduleId);
    return;
  } catch (error) {
    return exceptionHandler(res, error)
  }
}

module.exports = {
  GetListCtrl,
  CreateNewCtrl,
  CustomUpdateCtrl,
  GetProfilesCtrl,
  UpdateConfigCtrl,
  DeleteConfigCtrl,
  CheckAutoPay,
  GetScheduleList,
  RepaySchedule,
  AutoPayImmediately
};
