const Helper = require('../../helper/helper');
const moment = require('moment');
const Constant = require('../../contants');
const { examTypes } = require('./his_config');
const RedisService = require('../../service/redis');
const InvoiceModel = require('../../models/invoice');
const ScheduleApptModel = require('../../schedule_appointment/appointment/schedule_appointment.model');
const ProfileService = require('../../service/profile.service');
const ProfileModel = require('../../models/profile');
const UserModel = require('../../models/user');
const ThuHoLogModel = require('./log_models/thu_ho_toa_thuoc');
const ThuHoLogTypes = ['toa_thuoc', 'ngoai_tru', 'noi_tru', 'xuat_vien', 'dong_bo'];
const LogV3 = require('../../helper/log_v3')

//HIS ROUTE API
var username = 'droh_thuho';
var password = '654321';
var HIS_URL = Constant.HIS_DEV;

if (Constant.ENV == 'prod') {
  username = 'droh_thuho';
  password = 'abC!23';
  HIS_URL = Constant.HIS_LIVE;
}

const his_login_route = HIS_URL + '/api/user/login';
const his_patient_info_route = HIS_URL + '/api/out_payment_service_new/find_patient_info';
const his_payment_service_route = HIS_URL + '/api/out_payment_service_new/payment_service';
const his_find_treatment_service = HIS_URL + '/api/in_payment_service/find_service_app';
const his_paid_for_treatment_service = HIS_URL + '/api/in_payment_service/payment_service_new';
const his_treatment_info_route = HIS_URL + '/api/in_payment_service/findTreatmentDurationFn';
const his_payment_tamung_route = HIS_URL + '/api/in_payment_service/payment_tam_ung';
const his_lay_stt_benhnhan = HIS_URL + '/api/doctor/get_order_num_of_patient';
const his_drug_store_info = HIS_URL + '/api/nhathuoc/getDrugStore';
const his_patient_by_code = HIS_URL + '/api/patient_info/getPatientByCode';
const his_pres_list_by_patient_code = HIS_URL + '/api/nhathuoc/get_prescription';
const his_pres_detail = HIS_URL + '/api/nhathuoc/get_prescription_detail';
const his_pay_prescription = HIS_URL + '/api/nhathuoc/execute_SellDrug';
const LIMIT_PROFILE = 5;

const getDiffDate = (currentDate, fromDate) => {
  const date1 = new Date(currentDate);
  const date2 = new Date(fromDate);
  const diffTime = Math.abs(date1 - date2);
  const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
  return diffDays;
};

const updateHisRequest = async (invId, requestData) => {
  try {
    let updateStatus = await InvoiceModel.Model.findByIdAndUpdate(
      invId,
      {
        $set: {
          'his_meta.requestData': requestData
        }
      },
      { new: true }
    );
    return updateStatus;
  } catch (error) {
    console.error('[updateHisRequest]', error);
  }
};

const updateHisResponse = async (invId, responseData) => {
  try {
    let updateStatus = await InvoiceModel.Model.findByIdAndUpdate(
      invId,
      {
        $set: {
          'his_meta.responseData': responseData
        }
      },
      { new: true }
    );
    return updateStatus;
  } catch (error) {
    console.error('[updateHisResponse]', error);
  }
};

async function API_LOGIN(requestType, userInfo) {
  try {
    console.log('API_LOGIN ==');
    LogV3.debug('=== REQUEST API_LOGIN ===')
    //His Header
    let headers = {
      Authorization: 'Basic ' + Constant.HIS_AUTH,
      appKey: Constant.HIS_TOKEN,
      'content-Type': 'application/json'
    };

    var hisSecurity = await RedisService.GeTCacheJson('his_user_key');
    LogV3.debug('=== CACHE SECRET API_LOGIN ===')
    LogV3.debug(hisSecurity.secret)
    console.log('hisSecurity', hisSecurity);
    if (hisSecurity && hisSecurity.secret) {
      // console.log('hisSecurity.secret ', hisSecurity.secret);
      headers.userKey = hisSecurity.secret;
    }
    var requestOptions = {
      url: his_login_route,
      method: 'POST',
      headers: headers,
      body: {
        username,
        password
      },
      json: true
    };
    var initLog = await ThuHoLogModel.create({
      userInfo,
      hisRequestData: requestOptions,
      requestType
    });
    let result = await Helper.RequestPromise(requestOptions);
    LogV3.debug('=== REQUEST HIS LOGIN ===')
    LogV3.debug(requestOptions)
    LogV3.debug('=== BEGIN LOGIN HIS API ===')
    LogV3.debug(result)
    LogV3.debug('=== END LOGIN HIS API ===')
    let logResult = await ThuHoLogModel.findByIdAndUpdate(initLog._id, { $set: { hisResponseData: result } });
    if (result === 'Service timeout. Please retry') {
      if (Constant.ENV != 'prod' && hisSecurity && hisSecurity.secret) {
        return {
          success: true,
          error: {
            code: 200,
            message: 'success'
          },
          data: {
            uinfo: {},
            security: {
              secret: hisSecurity.secret
            }
          }
        };
      }
      LogV3.error('=== HIS TIMEOUT API ===')
      throw new Error('Timeout. Không thể kết nối đến hệ thống HIS !');
    }
    // console.log('-----LOGIN HIS RESPONSE', JSON.stringify(result, null, 2));
    if (result.error.code !== 200 || result.success == false) {
      throw new Error(result.error.message);
    }

    if (result.data && result.data.security && result.data.security.secret) {
      // Save in redis
      await RedisService.SetCacheJson('his_user_key', { secret: result.data.security.secret }, 'EX', 60 * 60 * 24 * 7);
    }

    return result;
  } catch (ex) {
    console.error(ex);
    throw new Error(ex.message);
  }
}

async function API_LOGIN2() {
  try {
    console.log('API_LOGIN ==');
    //His Header
    let headers = {
      Authorization: 'Basic ' + Constant.HIS_AUTH,
      appKey: Constant.HIS_TOKEN,
      'content-Type': 'application/json'
    };

    var hisSecurity = await RedisService.GeTCacheJson('his_user_key');
    console.log('hisSecurity', hisSecurity);
    if (hisSecurity && hisSecurity.secret) {
      console.log('hisSecurity.secret ', hisSecurity.secret);
      headers.userKey = hisSecurity.secret;
    }

    let result = await Helper.RequestPromise({
      url: his_login_route,
      method: 'POST',
      headers: headers,
      body: {
        username,
        password
      },
      json: true
    });
    if (result === 'Service timeout. Please retry') {
      throw new Error('Timeout. Không thể kết nối đến hệ thống HIS !');
    }
    console.log('-----LOGIN HIS RESPONSE', JSON.stringify(result, null, 2));
    if (result.error.code !== 200) {
      throw new Error(result.error.message);
    }

    return result;
  } catch (ex) {
    console.error(ex);
  }
}

const _getNewSummary = (ticket_items, summary = {}) => {
  const newSummary = { ...summary };
  const summaryObject = {};
  newSummary['group_detail'] = [];
  for (let i = 0; i < ticket_items.length; i++) {
    const ticketItem = ticket_items[i];
    const { item_type, normal_price, quantity } = ticketItem;
    const hisType = examTypes.find(item => item.id.trim() === item_type.trim());
    if (hisType && typeof hisType === 'object' && Object.keys(hisType).length) {
      if (!Object.keys(summaryObject).includes(hisType.id)) {
        summaryObject[hisType.id] = {
          name: hisType.name,
          total_amount: 0,
          items: []
        };
      }
      summaryObject[hisType.id]['total_amount'] += normal_price * quantity;
      summaryObject[hisType.id]['items'].push({
        ticket_id: ticketItem.ticket_id,
        ticket_item_id: ticketItem.ticket_item_id,
        insurance_name: ticketItem.insurance_name,
        item_id: ticketItem.item_id,
        department_id: ticketItem.department_id,
        enum_examination_type: ticketItem.enum_examination_type,
        doctor_id: ticketItem.doctor_id,
        doctor_name: ticketItem.name || '',
        examination_type_id: ticketItem.examination_type_id,
        insurance_remuneration: ticketItem.insurance_remuneration,
        vi_name: ticketItem.vi_name,
        unit: ticketItem.unit,
        quantity: ticketItem.quantity,
        normal_price: ticketItem.normal_price,
        total_price: ticketItem.normal_price * ticketItem.quantity,
        bhyt_paid: 0, // set bhyt
        patient_paid: ticketItem.paid === 1 ? ticketItem.normal_price * ticketItem.quantity - 0 : 0,
        seq_no: ticketItem.seq_no,
        room_name: ticketItem.room_name
      });
    }
  }
  newSummary['group_detail'] = Object.keys(summaryObject).map(objKey => summaryObject[objKey]);
  return newSummary;
};

const createHisRequest = async (url, method, requestType, data = {}, userInfo = {}) => {
  try {
    if (typeof url !== 'string' || url === '') {
      throw new Error('[createHisRequest] url request is invalid !');
    }
    const allMethods = ['GET', 'POST', 'PUT', 'PATCH'];
    if (typeof method !== 'string' || !allMethods.includes(method.toUpperCase())) {
      throw new Error('[createHisRequest] method request is invalid !');
    }
    let login;
    try {
      login = await API_LOGIN(requestType, userInfo);
    } catch (error) {
      throw new Error('Lỗi đăng nhập: ' + error.message);
    }
    let userKey = login.data.security.secret;
    let headers = {
      Authorization: 'Basic ' + Constant.HIS_AUTH,
      appKey: Constant.HIS_TOKEN,
      userKey: userKey,
      'content-Type': 'application/json'
    };
    const requestOptions = {
      url,
      method: method.toUpperCase(),
      headers,
      body: data,
      json: true,
      timeout: 1000 * 180
    };
    console.error('[createHisRequest] ------> requestOptions', JSON.stringify(requestOptions, null, 2));
    const initLog = await ThuHoLogModel.create({
      userInfo,
      hisRequestData: requestOptions,
      requestType
    });
    const result = await Helper.RequestPromise(requestOptions);
    await ThuHoLogModel.findByIdAndUpdate(initLog._id, {
      $set: {
        hisResponseData: result
      }
    });
    return result;
  } catch (error) {
    console.error('[createHisRequest]', error);
    throw new Error(error.message);
  }
};

// ----------- THU HỘ TOA THUỐC
const _getDrugStores = async userInfo => {
  try {
    const drugStore = await createHisRequest(his_drug_store_info, 'post', ThuHoLogTypes[0], {}, userInfo);
    if (drugStore && drugStore.error && drugStore.error.code !== 200) {
      throw new Error(drugStore.error.message);
    }
    const { data } = drugStore;
    if (data instanceof Array) {
      throw new Error(`Drug store is not found by user !`);
    }
    if (typeof data === 'object' && !Object.keys(data).length) {
      throw new Error(`Data is not found !`);
    }
    return data;
  } catch (error) {
    console.error('[GetDrugStores]', error);
    throw new Error(error.message);
  }
};

const _getPatientInfoByCode = async (patientCode, userInfo) => {
  try {
    const requestData = {
      patient_code: patientCode
    };
    const patientInfo = await createHisRequest(his_patient_by_code, 'post', ThuHoLogTypes[0], requestData, userInfo);
    // console.log("----patientInfo", JSON.stringify(patientInfo, null, 2));
    if (patientInfo.success == false || patientInfo.error.code !== 200) {
      throw new Error(patientInfo.error.message);
    }
    if (patientInfo.data instanceof Array) {
      throw new Error(`Bệnh nhân có hơn 1 hồ sơ thông tin !`);
    }
    const { data } = patientInfo;
    if (typeof data === 'object' && Object.keys(data).length === 0) {
      throw new Error(`Không tìm thấy thông tin bệnh nhân !`);
    }
    return data;
  } catch (error) {
    console.error('[_getPatientInfoByCode]', error);
    throw new Error(error.message);
  }
};

const firstErrorHandle = hisResponse => {
  if (!hisResponse || hisResponse.success == false || hisResponse.error.code !== 200) {
    if (typeof hisResponse.data.message === 'string' && hisResponse.data.message !== '') {
      throw new Error(hisResponse.data.message);
    }
    throw new Error(hisResponse.error.message);
  }
};
// --------- GET PATIENT INFO ------
 
module.exports = {
  API_PATIENT_INFO: async (patient_code, userInfo = {}) => {
    try {
      if (!patient_code || patient_code.toString().trim() === '') return false;
      let login;
      try {
        login = await API_LOGIN(ThuHoLogTypes[1], userInfo);
      } catch (error) {
        throw new Error('Lỗi đăng nhập: ' + error.message);
      }
      let userKey = login.data.security.secret;
      //His Header
      let headers = {
        Authorization: 'Basic ' + Constant.HIS_AUTH,
        appKey: Constant.HIS_TOKEN,
        userKey: userKey,
        'content-Type': 'application/json'
      };

      const requestOptions = {
        url: his_patient_info_route,
        method: 'POST',
        headers,
        body: {
          patient_code
        },
        json: true
      };
      const initLog = await ThuHoLogModel.create({
        userInfo,
        hisRequestData: requestOptions,
        requestType: ThuHoLogTypes[1]
      });

      let patient_info = await Helper.RequestPromise(requestOptions);
      await ThuHoLogModel.findByIdAndUpdate(initLog._id, { $set: { hisResponseData: patient_info } });

      // const patient_info = {
      //   success: true,
      //   error: {
      //     code: 200,
      //     message: "success"
      //   },
      //   data: {
      //     person: [
      //       {
      //         relative_name: "",
      //         patient_code: "123456",
      //         person_id: 123456,
      //         name: "Nguyễn Thị An An",
      //         date_of_birth: "1970-01-01",
      //         gender: "female",
      //         full_address:
      //           "32/2 Thống Nhất, Phường 12, Quận Gò Vấp, Thành phố Hồ Chí Minh",
      //         phone_number: "0987-940-07011111"
      //       }
      //     ],
      //     ins: [],
      //     invoice: [
      //       {
      //         invoice_code: "2T805942",
      //         pay_payment_account_id: 43897286,
      //         returned: 0,
      //         pay_receipt_id: 45008950
      //       }
      //     ],
      //     ticket: [
      //       {
      //         ticket_id: 43899396,
      //         create_date: "2019-07-03T07:39:30.000Z",
      //         code: "KCC-KH01",
      //         vi_name: "Khám cấp cứu",
      //         quantity: 1,
      //         item_type: "consultation",
      //         enum_unit: 1,
      //         normal_price: 210000,
      //         name: "BS. Nguyễn Thanh Tuấn",
      //         selected_service_id: 10004,
      //         paid: 1,
      //         ticket_item_id: 43899350,
      //         insurance_name: "Nội khoa",
      //         item_id: 10004,
      //         department_id: 1112929,
      //         enum_examination_type: 1,
      //         doctor_id: 1113742,
      //         examination_type_id: 1,
      //         diagnosis: "",
      //         note: "",
      //         insurance_remuneration: 35000,
      //         unit: "Lần"
      //       },
      //       {
      //         ticket_id: 43899396,
      //         create_date: "2019-07-03T09:50:13.000Z",
      //         code: "KH-dy",
      //         vi_name: "Khám Đông y",
      //         quantity: 1,
      //         item_type: "consultation",
      //         enum_unit: 1,
      //         normal_price: 80000,
      //         name: "Ths. Nguyễn Thị Hương",
      //         selected_service_id: 10120,
      //         paid: 0,
      //         ticket_item_id: 43899356,
      //         insurance_name: "Y học cổ truyền",
      //         item_id: 10120,
      //         department_id: 1112929,
      //         enum_examination_type: 1,
      //         doctor_id: 1141426,
      //         examination_type_id: 1,
      //         diagnosis: "",
      //         note: "",
      //         insurance_remuneration: 35000,
      //         unit: "Lần"
      //       },
      //       {
      //         ticket_id: 43899396,
      //         create_date: "2019-07-03T09:50:55.000Z",
      //         code: "CT-bungcan",
      //         vi_name: "CT bụng có thuốc cản quang",
      //         quantity: 1,
      //         item_type: "ct",
      //         enum_unit: 1,
      //         normal_price: 1500000,
      //         name: "BS. CKI Trần Minh Trần",
      //         selected_service_id: 0,
      //         paid: 0,
      //         ticket_item_id: 43899357,
      //         insurance_name:
      //           "Chụp cắt lớp vi tính tầng trên ổ bụng thường quy (gồm: chụp Cắt lớp vi tính gan-mật, tụy, lách, dạ dày-tá tràng.v.v.) (từ 1-32 dãy)",
      //         item_id: 10013,
      //         department_id: 1112929,
      //         enum_examination_type: 1,
      //         doctor_id: 1113745,
      //         examination_type_id: 1,
      //         diagnosis: "viem phe quan",
      //         note: "",
      //         insurance_remuneration: 970000,
      //         unit: "Lần"
      //       },
      //       {
      //         ticket_id: 43899396,
      //         create_date: "2019-07-03T09:51:25.000Z",
      //         code: "KH-mat",
      //         vi_name: "Khám Mắt",
      //         quantity: 1,
      //         item_type: "consultation",
      //         enum_unit: 1,
      //         normal_price: 100000,
      //         name: "Bs. CKI Đinh Thị Hoàng Anh",
      //         selected_service_id: 10121,
      //         paid: 0,
      //         ticket_item_id: 43899358,
      //         insurance_name: "Mắt",
      //         item_id: 10121,
      //         department_id: 1112929,
      //         enum_examination_type: 1,
      //         doctor_id: 39734052,
      //         examination_type_id: 1,
      //         diagnosis: "",
      //         note: "",
      //         insurance_remuneration: 35000,
      //         unit: "Lần"
      //       }
      //     ],
      //     summary: {
      //       total_SERVICE_PRICE: 1680000,
      //       total_PAYMENT: 1890000,
      //       total_BNTT: 210000
      //     }
      //   }
      // };

      // console.log("patient_info", JSON.stringify(patient_info, null, 2));

      if (!patient_info || patient_info.success == 'false' || !patient_info.success) {
        console.log(patient_info);
        return false;
      }

      return patient_info.data;
    } catch (ex) {
      console.error(ex);
      throw new Error(ex.message);
    }
  },

  API_PAYMENT_SERVICE: async (req, userInfo = {}, invoiceId = null) => {
    try {
      // Error mockup
      // let result = {
      //   success: false,
      //   error: {
      //     code: 301,
      //     message: 'Có sự thay đổi những dịch vụ cần thanh toán - nhấn tìm để làm mới danh sách.'
      //   },
      //   data: {}
      // };

      let login;
      try {
        login = await API_LOGIN(ThuHoLogTypes[1], userInfo);
      } catch (error) {
        throw new Error('Lỗi đăng nhập: ' + error.message);
      }
      let userKey = login.data.security.secret;
      //His Header
      let headers = {
        Authorization: 'Basic ' + Constant.HIS_AUTH,
        appKey: Constant.HIS_TOKEN,
        userKey: userKey,
        'content-Type': 'application/json'
      };
      const requestOptions = {
        url: his_payment_service_route,
        method: 'POST',
        headers: headers,
        body: req,
        json: true
      };
      const initLog = await ThuHoLogModel.create({
        userInfo,
        hisRequestData: requestOptions,
        requestType: ThuHoLogTypes[1]
      });
      if (invoiceId) {
        await updateHisRequest(invoiceId, requestOptions);
      }
      let result = await Helper.RequestPromise(requestOptions);
      // let result = {
      //   success: false,
      //   error: {
      //     code: 301,
      //     message: 'Có sự thay đổi những dịch vụ cần thanh toán - nhấn tìm để làm mới danh sách.'
      //   },
      //   data: {}
      // };
      if (invoiceId) {
        await updateHisResponse(invoiceId, result);
      }
      await ThuHoLogModel.findByIdAndUpdate(initLog._id, {
        $set: {
          hisResponseData: result
        }
      });
      if (typeof result === 'string') {
        try {
          result = JSON.parse(result);
        } catch (error) {
          throw new Error('Không thể kết nối đến hệ thống HIS');
        }
      }
      firstErrorHandle(result);
      const checkInvoice2T = typeof result.data.invoice2T !== 'undefined' && result.data.invoice2T !== null;
      const checkPayReceiptId =
        typeof result.data.pay_receipt_id !== 'undefined' && result.data.pay_receipt_id !== null;
      if (checkInvoice2T === false || checkPayReceiptId === false) {
        throw new Error('Thanh toán từ HIS không thành công !');
      }
      return result;
    } catch (ex) {
      console.error(ex);
      throw new Error(ex.message);
    }
  },

  API_FIND_TREATMENT_DURATION: async (patient_code, userInfo = {}) => {
    try {
      let login;
      try {
        login = await API_LOGIN(ThuHoLogTypes[2], userInfo);
      } catch (error) {
        throw new Error('Lỗi đăng nhập: ' + error.message);
      }
      let userKey = login.data.security.secret;
      //His Header
      let headers = {
        Authorization: 'Basic ' + Constant.HIS_AUTH,
        appKey: Constant.HIS_TOKEN,
        userKey: userKey,
        'content-Type': 'application/json'
      };

      const requestOptions = {
        url: his_treatment_info_route,
        method: 'POST',
        headers: headers,
        body: { patient_code },
        json: true
      };
      const initLog = await ThuHoLogModel.create({
        userInfo,
        hisRequestData: requestOptions,
        requestType: ThuHoLogTypes[2]
      });
      let result = await Helper.RequestPromise(requestOptions);
      await ThuHoLogModel.findByIdAndUpdate(initLog._id, {
        $set: {
          hisResponseData: result
        }
      });
      if (typeof result === 'string') {
        try {
          result = JSON.parse(result);
        } catch (error) {
          throw new Error('Không thể kết nối đến hệ thống HIS');
        }
      }
      if (!result || result.success == false || result.error.code !== 200) {
        if (result.data && result.data.message !== '') {
          throw new Error(result.data.message);
        } else {
          throw new Error('[HIS] ' + result.error.message);
        }
      }
      firstErrorHandle(result);
      if (!Object.keys(result['data']['patient_info']).includes('patient_code')) {
        result['data']['patient_info']['patient_code'] = patient_code;
      }
      return result.data;
    } catch (ex) {
      console.error(ex);
      throw new Error(ex.message);
    }
  },

  API_PAYMENT_TAM_UNG: async (req, userInfo = {}, invoiceId = null) => {
    try {
      // let result = {
      //   success: false,
      //   error: {
      //     code: 301,
      //     message: 'Lỗi in phiếu tạm ứng..'
      //   },
      //   data: {}
      // };

      let login;
      try {
        login = await API_LOGIN(ThuHoLogTypes[2], userInfo);
      } catch (error) {
        throw new Error('Lỗi đăng nhập: ' + error.message);
      }
      let userKey = login.data.security.secret;
      //His Header
      let headers = {
        Authorization: 'Basic ' + Constant.HIS_AUTH,
        appKey: Constant.HIS_TOKEN,
        userKey: userKey,
        'content-Type': 'application/json'
      };
      const requestOptions = {
        url: his_payment_tamung_route,
        method: 'POST',
        headers: headers,
        body: req,
        json: true
      };
      const initLog = await ThuHoLogModel.create({
        userInfo,
        hisRequestData: requestOptions,
        requestType: ThuHoLogTypes[2]
      });
      if (invoiceId) {
        await updateHisRequest(invoiceId, requestOptions);
      }
      let result = await Helper.RequestPromise(requestOptions);
      // let result = {
      //   success: false,
      //   error: {
      //     code: 301,
      //     message: 'Lỗi in phiếu tạm ứng..'
      //   },
      //   data: {}
      // };
      if (invoiceId) {
        await updateHisResponse(invoiceId, result);
      }
      if (typeof result === 'string') {
        try {
          result = JSON.parse(result);
        } catch (error) {
          throw new Error('Không thể kết nối đến hệ thống HIS');
        }
      }
      await ThuHoLogModel.findByIdAndUpdate(initLog._id, {
        $set: {
          hisResponseData: result
        }
      });
      firstErrorHandle(result);
      const checkInvoice1U = typeof result.data.invoice1U !== 'undefined' && result.data.invoice1U !== null;
      const checkPayReceiptId =
        typeof result.data.pay_receipt_id !== 'undefined' && result.data.pay_receipt_id !== null;
      if (checkInvoice1U === false || checkPayReceiptId === false) {
        throw new Error('Thanh toán từ HIS không thành công !');
      }
      return result;
    } catch (ex) {
      console.error(ex);
      throw new Error(ex.message);
    }
  },

  GetSummaryHisMeta: (hisMeta, forInvoice = true) => {
    if (forInvoice) {
      const { patient_info, summary, ticket, invoice, treatment_item } = hisMeta;
      const finalResult = {
        patient_info,
        invoice
      };
      if (ticket && typeof ticket == 'object' && Object.keys(ticket).length) {
        //For ngoai_tru
        const { ticket_items } = ticket;
        if (ticket_items && ticket_items instanceof Array && ticket_items.length) {
          const newSummary = _getNewSummary(ticket_items, summary);
          finalResult['summary'] = newSummary;
          finalResult['ticket'] = ticket;
        } else {
          finalResult['summary'] = summary;
          finalResult['ticket'] = ticket;
        }
      }
      return finalResult;
    } else {
      const { patient_info, invoice, ticket } = hisMeta;
      const result = {
        patient_info,
        invoice,
        summary: []
      };
      if (ticket && ticket instanceof Array && ticket.length) {
        //For ngoai_tru
        for (let i = 0; i < ticket.length; i++) {
          const ticketItem = ticket[i];
          const { ticket_items } = ticketItem;
          const newSummaryItem = {
            ...ticketItem
          };
          delete newSummaryItem['ticket_items'];
          const groupDetail = _getNewSummary(ticket_items);
          newSummaryItem['group_detail'] = groupDetail['group_detail'];
          result['summary'].push(newSummaryItem);
        }

        // const { ticket_items } = ticket;
        // console.log("ticket_items", ticket_items);
        // console.log(
        //   "---------> TEST",
        //   ticket_items && ticket_items instanceof Array && ticket_items.length
        // );
        // if (
        //   ticket_items &&
        //   ticket_items instanceof Array &&
        //   ticket_items.length
        // ) {
        //   const newSummary = _getNewSummary(ticket_items);
        //   result["summary"] = newSummary;
        // } else {
        //   result["summary"] = {};
        // }
      }
      return result;
    }
  },
  API_LAY_STT: async req => {
    try {
      let login;
      try {
        login = await API_LOGIN();
      } catch (error) {
        throw new Error('Lỗi đăng nhập: ' + error.message);
      }
      let userKey = login.data.security.secret;
      //His Header
      let headers = {
        Authorization: 'Basic ' + Constant.HIS_AUTH,
        appKey: Constant.HIS_TOKEN,
        userKey: userKey,
        'content-Type': 'application/json'
      };

      //Req
      //{
      //   "patient_code":   "123456",     // [require] ma benh nhan
      //   "doctor_id":    1113763,      // [require] id bac si
      //   "register_date":  "2019-08-21",   // [option] ngay dang ky kham yyyy-mm-dd
      // }

      // let result = await Helper.RequestPromise({
      //   url: his_lay_stt_benhnhan,
      //   method: "POST",
      //   headers: headers,
      //   body: req,
      //   json: true
      // });

      let result = {
        success: true,
        error: {
          code: 200,
          message: 'success'
        },
        data: [
          {
            service_id: 10124,
            s_name: 'Khám Nha',
            out_patient_list_id: 43899194,
            patient_id: 123456,
            room_id: 0,
            doctor_id: 1113763,
            register_date: '2019-06-13',
            ticket_id: 43899323,
            ticket_item_id: 43913255,
            order_num: 1,
            status: 0,
            paid: 1,
            patient_code: '123456',
            enum_exam_priority: 5,
            enum_examination_type: 1,
            tk_name: 'PDV 2019-06-13',
            t_audi_last_modified_time: '2019-06-13T07:54:53.000Z'
          }
        ]
      };

      return result;
    } catch (ex) {
      console.error(ex);
      throw new Error(ex.message);
    }
  },
  _getNewSummary,
  GetSTT: async function(invoiceId, userInfo = {}) {
    try {
      console.log('GET STT BEGIN');
      let invoice = await InvoiceModel.Model.findById(invoiceId);
      if (!invoice) {
        return {
          result: false,
          message: 'Không tìm thấy hoá đơn'
        };
      } else {
        invoice = { ...invoice._doc };
      }
      let reqData = {
        patient_code: invoice.his_meta.patient_info.patient_code, // [require] ma benh nhan
        service_ids: [],
        register_date: '2019-08-21' // [option] ngay dang ky kham yyyy-mm-dd
      };
      invoice.his_meta.ticket.ticket_items.forEach(item => {
        reqData.service_ids.push(item.item_id);
        reqData.register_date = moment(item.create_date).format('YYYY-MM-DD');
      });
      let route = '/api/queue/get_seq_no';
      let server = Constant.HIS_DEV;
      if (Constant.ENV == 'prod') {
        server = Constant.HIS_LIVE;
      }
      let headers = {
        Authorization: 'Basic ' + Constant.HIS_AUTH,
        appKey: Constant.HIS_TOKEN,
        'content-Type': 'application/json'
      };
      const requestOptions = {
        url: server + route,
        method: 'POST',
        body: reqData,
        headers: headers,
        json: true
      };
      // const initLog = await ThuHoLogModel.create({
      //   userInfo,
      //   hisRequestData: requestOptions,
      //   requestType: ThuHoLogTypes[1]
      // });
      await InvoiceModel.Model.findByIdAndUpdate(invoiceId, {
        $set: {
          'his_meta.getSeqRequest': requestOptions
        }
      });
      const respData = await Helper.RequestPromise(requestOptions);
      await InvoiceModel.Model.findByIdAndUpdate(invoiceId, {
        $set: {
          'his_meta.getSeqResponse': respData
        }
      });
      // await ThuHoLogModel.findByIdAndUpdate(initLog._id, {
      //   $set: {
      //     hisResponseData: respData
      //   }
      // });
      // var respData = {
      //   "success": true,
      //   "data": [
      //     {
      //       "id": 0,
      //       "code": "PK107",
      //       "name": "Phòng 107",
      //       "desc": null,
      //       "phone": "123456789",
      //       "type": 0,
      //       "owner_id": 0,
      //       "confirm_code": null,
      //       "time_start": "2019-08-29T09:05:31.000Z",
      //       "time_end": "2019-08-29T09:11:35.000Z",
      //       "estimation_time": 1000,
      //       "max_customer": 50,
      //       "noti_before_no": 3,
      //       "is_active": 1,
      //       "counters": null,
      //       "next_queue": null,
      //       "priority_allow": 1,
      //       "prefix": "107",
      //       "queue_code": "PK107",
      //       "service_id": null,
      //       "cus_id": 123456,
      //       "cus_code": "123456",
      //       "seq_no": 15,
      //       "start_time": "2019-08-29T09:11:32.000Z",
      //       "counter_id": null,
      //       "status": "confirm",
      //       "priority": null,
      //       "service_code": "kh-kvcckgmtnk",
      //       "service_name": "Khám và làm bệnh án võng mạc tiểu đường"
      //     }
      //   ],
      //   "error": {
      //     "code": 200,
      //     "message": "Success"
      //   }
      // }
      if (
        respData.success == false ||
        respData.error.code !== 200 ||
        !(respData.data instanceof Array) ||
        respData.data.length === 0
      ) {
        return {
          result: false,
          data: {}
        };
      }
      if (
        invoice.his_meta.ticket &&
        invoice.his_meta.ticket.ticket_items instanceof Array &&
        invoice.his_meta.ticket.ticket_items.length > 0
      ) {
        const newTicketData = [...invoice.his_meta.ticket.ticket_items].map(ticketItem => {
          const newTicketItem = { ...ticketItem };
          const exist = respData.data.filter(i => i.service_id == ticketItem.item_id);
          if (exist && exist.length > 0) {
            newTicketItem['seq_no'] = exist[0].seq_no;
            newTicketItem['room_name'] = exist[0].name;
          }
          return newTicketItem;
        });
        const updateStt = await InvoiceModel.Model.findByIdAndUpdate(invoiceId, {
          $set: {
            'his_meta.ticket.ticket_items': newTicketData
          }
        });
        return {
          result: true,
          data: updateStt
        };
      }
      // invoice.his_meta.ticket.ticket_items.forEach(item => {
      //   let exist = respData.data.filter(i => i.service_id == item.item_id);
      //   if (exist && exist.length > 0) {
      //     item.seq_no = exist[0].seq_no;
      //     item.room_name = exist[0].name;
      //   }
      // });
      // console.log('GET STT END ', JSON.stringify(invoice.his_meta));
      // var update = await InvoiceModel.Model.update({ _id: invoice._id }, { $set: { his_meta: invoice.his_meta } });
      return {
        result: true,
        data: {}
      };
    } catch (ex) {
      console.error(ex);
      return {
        result: false,
        message: 'Không thể lấy đươc số thứ tự'
      };
    }
  },
  GetPresListByPatientCode: async (patientCode, userInfo = {}) => {
    try {
      const patientInfo = await _getPatientInfoByCode(patientCode, userInfo);
      const requestData = {
        patient_id: patientInfo.person_id
      };
      const presList = await createHisRequest(
        his_pres_list_by_patient_code,
        'post',
        ThuHoLogTypes[0],
        requestData,
        userInfo
      );
      if (presList.success == false || presList.error.code !== 200) {
        throw new Error(presList.error.message);
      }
      if (!(presList.data instanceof Array)) {
        throw new Error('Không tìm thấy thông tin thuốc !');
      }
      const finalResult = {
        patient_info: patientInfo
      };
      // Get pres item has locked=0 && processed=0
      finalResult['pres_list'] = (presList.data || []).filter(
        presItem =>
          presItem &&
          presItem.locked === 0 &&
          presItem.processed === 0 &&
          getDiffDate(new Date(), new Date(presItem.input_date)) <= 7
      );
      return finalResult;
    } catch (error) {
      console.error('[GetPreListByPatientCode]', error);
      throw new Error(error.message);
    }
  },
  GetPresDetail: async (presData, userInfo = {}) => {
    const Usages = [
      {
        name: 'Uống',
        id: 1
      },
      {
        name: 'Thoa',
        id: 2
      },
      {
        name: 'Súc',
        id: 3
      },
      {
        name: 'Tiêm',
        id: 4
      },
      {
        name: 'Nhỏ',
        id: 5
      },
      {
        name: 'Hít',
        id: 6
      },
      {
        name: 'Ngậm',
        id: 7
      },
      {
        name: 'Đặt',
        id: 8
      },
      {
        name: 'Xịt',
        id: 9
      },
      {
        name: 'Khí dung',
        id: 10
      },
      {
        name: 'Thụt',
        id: 11
      },
      {
        name: 'Rửa',
        id: 12
      },
      {
        name: 'Truyền',
        id: 13
      },
      {
        name: 'Mũi',
        id: 14
      },
      {
        name: 'Gội',
        id: 31
      },
      {
        name: 'Dán',
        id: 32
      },
      {
        name: 'Bôi',
        id: 15
      },
      {
        name: 'Nhai',
        id: 16
      },
      {
        name: 'Cấy',
        id: 17
      },
      {
        name: 'Dùng Ngoài',
        id: 18
      }
    ];
    const Units = [
      {
        name: 'Viên',
        id: 1
      },
      {
        name: 'Lọ',
        id: 2
      },
      {
        name: 'Chai',
        id: 3
      },
      {
        name: 'Bịch',
        id: 4
      },
      {
        name: 'Cuộn',
        id: 5
      },
      {
        name: 'Bó',
        id: 6
      },
      {
        name: 'Tép',
        id: 7
      },
      {
        name: 'Dây',
        id: 8
      },
      {
        name: 'Ống',
        id: 9
      },
      {
        name: 'Cây',
        id: 10
      },
      {
        name: 'Hộp',
        id: 11
      },
      {
        name: 'Gói',
        id: 12
      },
      {
        name: 'Tuýp',
        id: 13
      },
      {
        name: 'Muỗng cafe',
        id: 14
      },
      {
        name: 'Giọt',
        id: 15
      },
      {
        name: 'Bộ',
        id: 16
      },
      {
        name: 'Đôi',
        id: 17
      },
      {
        name: 'Túi',
        id: 18
      },
      {
        name: 'Đoạn',
        id: 19
      },
      {
        name: 'Gam',
        id: 20
      },
      {
        name: 'Chiếc',
        id: 21
      },
      {
        name: 'Quả',
        id: 22
      },
      {
        name: 'Tấm',
        id: 23
      },
      {
        name: 'Bình',
        id: 24
      },
      {
        name: 'Kg',
        id: 25
      },
      {
        name: 'Thùng',
        id: 26
      },
      {
        name: 'Test',
        id: 27
      },
      {
        name: 'Miếng',
        id: 28
      },
      {
        name: 'Lít',
        id: 29
      },
      {
        name: 'Sợi',
        id: 30
      },
      {
        name: 'Mét',
        id: 31
      },
      {
        name: 'Cái',
        id: 32
      },
      {
        name: 'Vĩ',
        id: 33
      },
      {
        name: 'Liều',
        id: 34
      },
      {
        name: 'Mẫu',
        id: 35
      },
      {
        name: 'Bao',
        id: 36
      },
      {
        name: 'Can',
        id: 37
      },
      {
        name: 'Xấp',
        id: 38
      },
      {
        name: 'Ml',
        id: 39
      },
      {
        name: 'UI',
        id: 40
      },
      {
        name: 'Con',
        id: 41
      },
      {
        name: 'Mũi',
        id: 42
      },
      {
        name: 'Chai/Lọ',
        id: 43
      },
      {
        name: 'Lọ/Ống',
        id: 44
      },
      {
        name: 'Bơm tiêm',
        id: 45
      },
      {
        name: 'Bút',
        id: 46
      },
      {
        name: 'Que',
        id: 47
      },
      {
        name: 'Tờ',
        id: 48
      }
    ];
    try {
      const requestData = {
        prescription: presData
      };
      const presDetail = await createHisRequest(his_pres_detail, 'post', ThuHoLogTypes[0], requestData, userInfo);
      if (presDetail.success == false || presDetail.error.code !== 200) {
        throw new Error(presDetail.error.message);
      }
      const finalData = { ...presDetail.data };
      if (finalData && finalData['prescription_item'] instanceof Array && finalData['prescription_item'].length) {
        const newPresItemArr = [];
        for (let i = 0; i < finalData['prescription_item'].length; i++) {
          const presItem = finalData['prescription_item'][i];
          const { usage_title, enum_unit_import_sell } = presItem;
          const usageTitle = Usages.find(usageItem => usageItem.id == usage_title);
          const unitTitle = Units.find(unitItem => unitItem.id == enum_unit_import_sell);
          const newPresItemData = {
            ...presItem,
            usage_title_value: usageTitle ? usageTitle.name : 'Không tìm thấy',
            enum_unit_import_sell_value: unitTitle ? unitTitle.name : 'Không tìm thấy'
          };
          newPresItemArr.push(newPresItemData);
        }
        finalData['prescription_item'] = newPresItemArr;
      }
      return finalData;
    } catch (error) {
      console.error('[GetPresDetail]', error);
      throw new Error(error.message);
    }
  },
  PayDrugList: async (patientInfo, presData, presItemList, userInfo = {}, invoiceId) => {
    try {
      const requestData = {
        payment_type: 1, // 1 => tien mat, 2 => the
        enum_invoice_type: 1, // 1 => thu ho
        enum_pha_item_type: 1, // 0 => ca hai, 1 => thuoc, 2 => vat tu
        enum_customer_type: 1, // 1 => benh nhan
        grand_total: presData.total_price,
        prescription: presData,
        prescription_item: presItemList,
        patient: patientInfo
      };
      const drugStore = await _getDrugStores(userInfo);
      // console.log("---------------test1", JSON.stringify(drugStore, null, 2));
      requestData['drug_store_id'] = drugStore.drug_store_id;
      let requestPayment;
      try {
        if (invoiceId) {
          await updateHisRequest(invoiceId, requestData);
        }
        requestPayment = await createHisRequest(his_pay_prescription, 'post', ThuHoLogTypes[0], requestData, userInfo);
        // requestPayment = {
        //   success: false,
        //   error: {
        //     code: 301,
        //     message: 'Lỗi dịch vụ !'
        //   },
        //   data: {}
        // };
        if (invoiceId) {
          await updateHisResponse(invoiceId, requestPayment);
        }
      } catch (error) {
        console.error(error);
        throw new Error(error.message);
      }
      if (typeof requestPayment === 'string') {
        try {
          requestPayment = JSON.parse(requestPayment);
        } catch (error) {
          throw new Error('Không thể kết nối đến hệ thống HIS');
        }
      }
      firstErrorHandle(requestPayment);
      const checkHisInvoiceCode =
        typeof requestPayment.data.invoice_code !== 'undefined' && requestPayment.data.invoice_code !== null;
      const checkReceptId =
        typeof requestPayment.data.dst_invoice_id !== 'undefined' && requestPayment.data.dst_invoice_id !== null;
      if (checkHisInvoiceCode === false || checkReceptId === false) {
        throw new Error('Không tìm thấy mã hoá đơn HIS !');
      }
      return {
        patientInfo,
        paymentInfo: requestPayment
      };
    } catch (error) {
      console.error('[PayDrugList]', error);
      throw new Error(error.message);
    }
  },
  GetSTTAppointment: async function(scheduleId) {
    try {
      var schedule = await ScheduleApptModel.aggregate([
        {
          $match: {
            _id: scheduleId
          }
        },
        {
          $lookup: {
            from: 'profiles',
            localField: 'profile',
            foreignField: '_id',
            as: 'profile'
          }
        },
        {
          $unwind: {
            path: '$profile',
            preserveNullAndEmptyArrays: true
          }
        }
      ]);

      if (schedule.length == 0)
        return {
          result: true,
          message: ''
        };

      schedule = schedule[0];

      if (schedule.source == 'hong_duc' || schedule.source == 'drkhoa') {
        var reqData = {
          patient_code: schedule.profile.his_profile.patient_code, // [require] ma benh nhan
          service_ids: [schedule.his_service_id],
          register_date: moment(schedule.appoint_date).format('YYYY-MM-DD') // [option] ngay dang ky kham yyyy-mm-dd
        };

        var route = '/api/queue/get_seq_no';
        var server = Constant.HIS_DEV;
        if (Constant.ENV == 'prod') {
          server = Constant.HIS_LIVE;
        }

        var headers = {
          Authorization: 'Basic ' + Constant.HIS_AUTH,
          appKey: Constant.HIS_TOKEN,
          'content-Type': 'application/json'
        };

        var respData = await Helper.RequestPromise({
          url: server + route,
          method: 'POST',
          body: reqData,
          headers: headers,
          json: true
        });

        // var respData = {
        //   "success": true,
        //   "data": [
        //     {
        //       "id": 0,
        //       "code": "PK107",
        //       "name": "Phòng 107",
        //       "desc": null,
        //       "phone": "123456789",
        //       "type": 0,
        //       "owner_id": 0,
        //       "confirm_code": null,
        //       "time_start": "2019-08-29T09:05:31.000Z",
        //       "time_end": "2019-08-29T09:11:35.000Z",
        //       "estimation_time": 1000,
        //       "max_customer": 50,
        //       "noti_before_no": 3,
        //       "is_active": 1,
        //       "counters": null,
        //       "next_queue": null,
        //       "priority_allow": 1,
        //       "prefix": "107",
        //       "queue_code": "PK107",
        //       "service_id": null,
        //       "cus_id": 123456,
        //       "cus_code": "123456",
        //       "seq_no": 15,
        //       "start_time": "2019-08-29T09:11:32.000Z",
        //       "counter_id": null,
        //       "status": "confirm",
        //       "priority": null,
        //       "service_code": "kh-kvcckgmtnk",
        //       "service_name": "Khám và làm bệnh án võng mạc tiểu đường"
        //     }
        //   ],
        //   "error": {
        //     "code": 200,
        //     "message": "Success"
        //   }
        // }

        var dataUpdate = {};
        respData.data.forEach(i => {
          if (i.service_id == schedule.his_service_id) {
            dataUpdate.room_num = i.name;
            dataUpdate.num_order = i.seq_no;
          }
        });

        var updated = await ScheduleApptModel.update(
          {
            _id: schedule._id
          },
          {
            $set: dataUpdate
          }
        );
      } else {
        return {
          result: true,
          message: ''
        };
      }

      return {
        result: false,
        message: ''
      };
    } catch (ex) {
      console.log(ex);
      return {
        result: false,
        message: ''
      };
    }
  },
  CreateProfileAfterPay: async function(invId) {
    try {
      var inv = await InvoiceModel.Model.findOne({
        _id: invId
      });
      console.log('CreateProfileAfterPay');
      //var owner = await UserModel.Model.findOne({ _id : invId.user})

      if (!inv.his_meta || !inv.his_meta.patient_info) {
        return false;
      }

      var patient_code = inv.his_meta.patient_info.patient_code;
      // Check exist profile
      var exist = await ProfileModel.Model.findOne({
        user: inv.user,
        'his_profile.patient_code': patient_code,
        active: true,
        deleted: { $ne: true }
      });

      if (!exist) {
        var count = await ProfileModel.Model.count({
          user: inv.user,
          active: true,
          deleted: { $ne: true }
        });

        console.log('CreateProfileAfterPay count,LIMIT_PROFILE', count, LIMIT_PROFILE);
        if (count >= LIMIT_PROFILE) return false;

        var fulInfoPatient = await ProfileService.SearchInfoDrOH({ patient_code: patient_code });
        if (fulInfoPatient && fulInfoPatient.result) {
          var user = fulInfoPatient.data;
          var lastfirstName = Helper.ConvertNameToLastFrist(user.name);
          user.last_name = lastfirstName.last_name;
          user.first_name = lastfirstName.first_name;
          // Create profile
          var newProfile = {
            user: inv.user,
            first_name: user.first_name,
            last_name: user.last_name,
            names: [user.last_name + ' ' + user.first_name],
            name: user.last_name + ' ' + user.first_name,
            birthday: new Date(moment(user.birthday, 'DD/MM/YYYY')),
            phone: user.username,
            phones: [user.username],
            relationship: 'other',
            sex: user.sex,
            location: {
              province: user.province,
              district: user.district,
              ward: user.ward,
              address: user.address
            },
            his_profile: {
              patient_code: patient_code
            }
          };

          console.log('CreateProfileAfterPay', newProfile);

          await ProfileModel.Model.create(newProfile);
          return newProfile;
        }
      }
    } catch (ex) {
      console.error(ex);
      return false;
    }
  },
  FindTreatmentServices: async (patientId, checkInOutHospitalRecordId, userInfo = {}) => {
    try {
      const findTreatmentServices = await createHisRequest(
        his_find_treatment_service,
        'post',
        ThuHoLogTypes[3],
        {
          patient_id: patientId,
          check_in_out_hospital_record_id: checkInOutHospitalRecordId
        },
        userInfo
      );
      firstErrorHandle(findTreatmentServices);
      return findTreatmentServices.data;
    } catch (error) {
      console.error(error);
      throw new Error(error.message);
    }
  },
  PaidForTreatmentService: async (paidData, invoiceId, userInfo = {}) => {
    try {
      if (paidData.hasOwnProperty('hospital_source')) {
        delete paidData['hospital_source'];
      }
      let requestPayment;
      try {
        if (invoiceId) {
          await updateHisRequest(invoiceId, paidData);
        }
        requestPayment = await createHisRequest(
          his_paid_for_treatment_service,
          'post',
          ThuHoLogTypes[3],
          paidData,
          userInfo
        );
        if (invoiceId) {
          await updateHisResponse(invoiceId, requestPayment);
        }
      } catch (error) {
        throw new Error(error.message);
      }
      if (typeof requestPayment === 'string') {
        try {
          requestPayment = JSON.parse(requestPayment);
        } catch (error) {
          throw new Error('Không thể kết nối đến hệ thống HIS');
        }
      }
      firstErrorHandle(requestPayment);
      const checkHisInvoiceCode =
        typeof requestPayment.data.invoice1X !== 'undefined' && requestPayment.data.invoice1X !== null;
      const checkReceptId =
        typeof requestPayment.data.pay_receipt_id !== 'undefined' && requestPayment.data.pay_receipt_id !== null;
      if (checkHisInvoiceCode === false || checkReceptId === false) {
        throw new Error('Không tìm thấy mã hoá đơn HIS !');
      }
      return requestPayment;
    } catch (error) {
      throw new Error(error.message);
    }
  },
  GetUserKey: async (patient_code, userInfo = {}) => {
    try {
      let login;
      try {
        login = await API_LOGIN(ThuHoLogTypes[4], userInfo);
      } catch (error) {
        throw new Error('[HIS] lỗi đăng nhập: ' + error.message);
      }
      let userKey = login.data.security.secret;
      return userKey;
    } catch (ex) {
      console.error(ex);
      throw new Error(ex.message);
    }
  }
};
