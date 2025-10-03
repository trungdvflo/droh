const apiConfig = require('./config');
const Helper = require('../../helper/helper');
const { getDiffDate, updateHisRequest, updateHisResponse } = require('../utils');
const moment = require('moment');
const { examTypes, groupSMSType } = require('./config');
const RedisService = require('../../service/redis');
const InvoiceModel = require('../../models/invoice');
const ScheduleApptModel = require('../../schedule_appointment/appointment/schedule_appointment.model');
const ProfileService = require('../../service/profile.service');
const ProfileModel = require('../../models/profile');
const UserModel = require('./../../models/user');
const ThuHoLogModel = require('../../HIS_API/collect_pay/log_models/thu_ho_toa_thuoc');
const ThuHoLogTypes = ['toa_thuoc', 'ngoai_tru', 'noi_tru', 'xuat_vien', 'dong_bo'];

//HIS ROUTE API
const username = apiConfig.serverConfig.username;
const password = apiConfig.serverConfig.password;
const HIS_URL = apiConfig.serverConfig.domain;
const HIS_AUTH = apiConfig.serverConfig.auth;
const HIS_TOKEN = apiConfig.serverConfig.token;
const ENV = process.env.ENV || 'dev';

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
const SMSService = require('./../../service/sms');
const TemplateSMS = require('./../../templateSMS');

async function API_LOGIN(requestType, userInfo) {
  try {
    console.log('API_LOGIN ==');
    //His Header
    let headers = {
      Authorization: 'Basic ' + HIS_AUTH,
      appKey: HIS_TOKEN,
      'content-Type': 'application/json'
    };

    var hisSecurity = await RedisService.GeTCacheJson('his_user_key');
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
    let initLog = await ThuHoLogModel.create({
      userInfo,
      hisRequestData: requestOptions,
      requestType
    });
    let result = await Helper.RequestPromise(requestOptions);
    await ThuHoLogModel.findByIdAndUpdate(initLog._id, { $set: { hisResponseData: result } });
    if (result === 'Service timeout. Please retry') {
      if (ENV != 'production' && hisSecurity && hisSecurity.secret) {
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
    const userKey = login.data.security.secret;
    const headers = {
      Authorization: 'Basic ' + HIS_AUTH,
      appKey: HIS_TOKEN,
      userKey,
      'content-Type': 'application/json'
    };
    const requestOptions = {
      url,
      method: method.toUpperCase(),
      headers,
      body: data,
      json: true,
      timeout: 1000 * 300
    };
    // console.error('[createHisRequest] ------> requestOptions', JSON.stringify(requestOptions, null, 2));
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
  let errorMess = null;
  if (typeof hisResponse === 'string') {
    try {
      hisResponse = JSON.parse(hisResponse);
    } catch (jsonError) {
      errorMess = 'Không thể kết nối đến hệ thống HIS';
    }
  }
  if (!hisResponse || hisResponse.success == false || hisResponse.error.code !== 200) {
    if (typeof hisResponse.data.message === 'string' && hisResponse.data.message !== '') {
      errorMess = hisResponse.data.message;
    } else {
      errorMess = hisResponse.error.message;
    }
  }
  return errorMess;
};

const isTimeout = hisResponse =>
  typeof hisResponse === 'string' && hisResponse.indexOf('504 Gateway Time-out') >= 0 ? true : false;

/**
 * @params userId, seqArr
 */
async function sendSeqNoSms(userId, seqArr) {
  try {
    // let userId = "5cff2a2e7a29731824422886";
    let user = await UserModel.Model.findById(userId);
    if (!seqArr || seqArr.length == 0) return false;
    let content = "";
    let otp_seq = TemplateSMS.OTP_SEQ_HIS;

    //Group 
    let seqObject = seqArr.reduce((r, a) => {
      let {
        seq_no,
        room_name,
        item_type
      } = a;

      r[item_type] = [...r[item_type] || [], {
        seq_no,
        room_name
      }];

      return r;
    }, {});

    for (const [seqKey, seqArr] of Object.entries(seqObject)) {
      console.log(seqKey, seqArr);
      let hisType = groupSMSType.find(item => item.enum.indexOf(seqKey.trim()) > -1);
      let room_type = hisType ? hisType.key : 'consultation';
      let child_content = "";
      //Remove duplocate room
      let seqArrUnique = [...new Map(seqArr.map(item => [item.room_name, item])).values()];
      for (let i = 0; i < seqArrUnique.length; i++) {
        if (child_content) child_content += ",";
        child_content += ` ${seqArrUnique[i].room_name} STT: ${seqArrUnique[i].seq_no}`;
      }


      // for (let i = 0; i < seqArr.length; i++) {
      //   if (child_content) child_content += ",";
      //   child_content += ` ${seqArr[i].room_name} STT: ${seqArr[i].seq_no}`;
      // }

      // switch (room_type.toUpperCase()) {
      //   case 'BLOOD':
      //     child_content = otp_seq.replace(`{{${room_type.toUpperCase()}}}`, `Phong lay mau: ${child_content}`);
      //     break;
      //   case 'XQUANG':
      //     child_content = otp_seq.replace(`{{${room_type.toUpperCase()}}}`, `Phong Xquang: ${child_content}`);
      //     break;
      //   case 'SA':
      //     child_content = otp_seq.replace(`{{${room_type.toUpperCase()}}}`, `Sieu am, do dien tim, dien nao: ${child_content}`);
      //     break;
      //   case 'MRI':
      //     child_content = otp_seq.replace(`{{${room_type.toUpperCase()}}}`, `Phong Mri: ${child_content}`);
      //     break;
      //   case 'CONSULTATION':
      //     child_content = otp_seq.replace(`{{${room_type.toUpperCase()}}}`, `Phong kham: ${child_content}`);
      //     break;
      // }
      
      child_content = otp_seq.replace(`{{${room_type.toUpperCase()}}}`, `${child_content}`);
      content = child_content;
    }

    content = content.replace('{{BLOOD}}', '');
    content = content.replace('{{XQUANG}}', '')
    content = content.replace('{{SA}}', '')
    content = content.replace('{{MRI}}', '')
    content = content.replace('{{CONSULTATION}}', '')
    if (!content) return false;
    console.log("SMS Seq No ******", content);
    await SMSService.SendSMS(user.username, content, { send: true });
    return true;
  } catch (ex) {
    console.error(ex);
  }
}
module.exports = {
  API_PATIENT_INFO: async (patient_code, userInfo = {}) => {
    try {
      if (!patient_code || patient_code.toString().trim() === '') return false;
      const requestOptions = {
        url: his_patient_info_route,
        method: 'POST',
        body: {
          patient_code
        }
      };
      const initLog = await ThuHoLogModel.create({
        userInfo,
        hisRequestData: requestOptions,
        requestType: ThuHoLogTypes[1]
      });
      let patient_info = await createHisRequest(
        his_patient_info_route,
        'POST',
        ThuHoLogTypes[1],
        {
          patient_code
        },
        userInfo
      );
      await ThuHoLogModel.findByIdAndUpdate(initLog._id, { $set: { hisResponseData: patient_info } });
      const hasError = firstErrorHandle(patient_info);
      if (hasError) {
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
      const requestOptions = {
        url: his_payment_service_route,
        method: 'POST',
        body: req
      };
      const initLog = await ThuHoLogModel.create({
        userInfo,
        hisRequestData: requestOptions,
        requestType: ThuHoLogTypes[1]
      });
      if (invoiceId) {
        let inv = await InvoiceModel.Model.findOne({ _id :  invoiceId })
        if (inv){
          req.inv_partner = inv.code
          req.note = inv.code
        }
        
        await updateHisRequest(invoiceId, requestOptions);
      }
      // let result = `<html><body><h1>504 Gateway Time-out</h1>\nThe server didn't respond in time.\n</body></html>`;
      let result = await createHisRequest(his_payment_service_route, 'POST', ThuHoLogTypes[1], req, userInfo);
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
      if (isTimeout(result) === true) {
        return 'timeout';
      }
      const hasError = firstErrorHandle(result);
      if (hasError) {
        throw new Error(hasError);
      }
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
      const requestOptions = {
        url: his_treatment_info_route,
        method: 'POST',
        body: { patient_code }
      };
      const initLog = await ThuHoLogModel.create({
        userInfo,
        hisRequestData: requestOptions,
        requestType: ThuHoLogTypes[2]
      });
      let result = await createHisRequest(
        his_treatment_info_route,
        'POST',
        ThuHoLogTypes[2],
        { patient_code },
        userInfo
      );
      await ThuHoLogModel.findByIdAndUpdate(initLog._id, {
        $set: {
          hisResponseData: result
        }
      });
      const hasError = firstErrorHandle(result);
      if (hasError) {
        throw new Error(hasError);
      }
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
      const requestOptions = {
        url: his_payment_tamung_route,
        method: 'POST',
        body: req
      };
      const initLog = await ThuHoLogModel.create({
        userInfo,
        hisRequestData: requestOptions,
        requestType: ThuHoLogTypes[2]
      });
      if (invoiceId) {
        await updateHisRequest(invoiceId, requestOptions);
      }
      // let result = `<html><body><h1>504 Gateway Time-out</h1>\nThe server didn't respond in time.\n</body></html>`;
      let result = await createHisRequest(his_payment_tamung_route, 'POST', ThuHoLogTypes[2], req, userInfo);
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
      await ThuHoLogModel.findByIdAndUpdate(initLog._id, {
        $set: {
          hisResponseData: result
        }
      });
      if (isTimeout(result) === true) {
        return 'timeout';
      }
      const hasError = firstErrorHandle(result);
      if (hasError) {
        throw new Error(hasError);
      }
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
        Authorization: 'Basic ' + HIS_AUTH,
        appKey: HIS_TOKEN,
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
  GetSTT: async function (invoiceId, userInfo = {}) {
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
      let server = HIS_URL;
      let headers = {
        Authorization: 'Basic ' + HIS_AUTH,
        appKey: HIS_TOKEN,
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
      //       "service_id": 10337,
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
      var seqArr = [];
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
            seqArr.push({ room_name: Helper.ConvertVietnameseToViEn(exist[0].name) , seq_no: exist[0].seq_no, item_type: exist[0].item_type ? exist[0].item_type : 'Phòng' });
          }
          sendSeqNoSms(invoice.user, seqArr).then();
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
      const hasError = firstErrorHandle(presList);
      if (hasError) {
        throw new Error(hasError);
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
    const Usages = apiConfig.drugUsages;
    const Units = apiConfig.drugUnits;
    try {
      const requestData = {
        prescription: presData
      };
      const presDetail = await createHisRequest(his_pres_detail, 'post', ThuHoLogTypes[0], requestData, userInfo);
      const hasError = firstErrorHandle(presDetail);
      if (hasError) {
        throw new Error(hasError);
      }
      const finalData = { ...presDetail.data };
      if (finalData && finalData['prescription_item'] instanceof Array && finalData['prescription_item'].length) {
        const newPresItemArr = [];
        for (let i = 0; i < finalData['prescription_item'].length; i++) {
          const presItem = finalData['prescription_item'][i];
          const { usage_title, enum_unit_import_sell } = presItem;
          const usageTitle = Usages.find(usageItem => usageItem.id == usage_title);
          const unitTitle = Units.find(unitItem => unitItem.id == enum_unit_import_sell);
          const {
            serverConfig: { keyToShowForClient }
          } = apiConfig;
          const newPresItemData = {
            ...presItem,
            usage_title_value: usageTitle ? usageTitle.name : 'Không tìm thấy',
            enum_unit_import_sell_value: unitTitle ? unitTitle.name : 'Không tìm thấy',
            [keyToShowForClient.drohKey]: keyToShowForClient.getShowName(presItem)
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

      presItemList = presItemList.sort((a,b)=>a.prescription_item_id - b.prescription_item_id)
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
      requestData['drug_store_id'] = drugStore.drug_store_id;
      if (invoiceId) {
        let inv = await InvoiceModel.Model.findOne({ _id :  invoiceId })
        if (inv){
          requestData.inv_partner = inv.code
          requestData.note = inv.code
        }

        await updateHisRequest(invoiceId, requestData);
      }
      let requestPayment;
      try {
        // requestPayment = `<html><body><h1>504 Gateway Time-out</h1>\nThe server didn't respond in time.\n</body></html>`;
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
      if (isTimeout(requestPayment) === true) {
        return 'timeout';
      }
      const hasError = firstErrorHandle(requestPayment);
      if (hasError) {
        throw new Error(hasError);
      }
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
  GetSTTAppointment: async function (scheduleId) {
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
        var server = HIS_URL;

        var headers = {
          Authorization: 'Basic ' + HIS_AUTH,
          appKey: HIS_TOKEN,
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
  CreateProfileAfterPay: async function (invId) {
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
      const hasError = firstErrorHandle(findTreatmentServices);
      if (hasError) {
        throw new Error(hasError);
      }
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
        // requestPayment = `<html><body><h1>504 Gateway Time-out</h1>\nThe server didn't respond in time.\n</body></html>`;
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
      if (isTimeout(requestPayment) === true) {
        return 'timeout';
      }
      const hasError = firstErrorHandle(requestPayment);
      if (hasError) {
        throw new Error(hasError);
      }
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
