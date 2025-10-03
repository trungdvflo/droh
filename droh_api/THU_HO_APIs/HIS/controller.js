const moment = require('moment');
const InvoiceModel = require('../../models/invoice');
const Helper = require('../../helper/helper');
const AccountWithdrawModel = require('../../models/account_withdraw');
const {
  API_FIND_TREATMENT_DURATION,
  GetPresDetail,
  FindTreatmentServices,
  GetSummaryHisMeta,
  summaryTickets,
  payService,
  getPresListByPatientCode,
  payPresList,
  payForTreatments,
  payForOutHospital,
  GetSTT
} = require('./service');
//Log Debug
const LogDebug = require('../../helper/log_debug');
//throw error
const hospitalSources = require('../../schedule_appointment/schedule.const').Sources.map(item => item.key);
const ScheduleApptModel = require('../../schedule_appointment/appointment/schedule_appointment.model');
const apiConfig = require('./config');
const ErrUtil = require('../../error_code');

// Global variable
const MIN_TAMUNG = apiConfig.MIN_TAMUNG;
const THANHTOAN_XUATVIEN = 'THANHTOAN_XUATVIEN';

module.exports = {
  FIND_PATIENT_INFO: async (req, res, next) => {
    try {
      //let code = req.params.code;
      //let data = req.body && req.body.one_health_msg;
      //var query = req.query;
      const user = req.user;
      let patient_code = req.params.patient_code;
      const result = await summaryTickets(patient_code, user);
      return Helper.ResponseFormat(res, true, result);
    } catch (ex) {
      //return Helper.successHandler(res, false, 500, {}, ErrUtil.GetERR('ProblemData','vi','Đã có lỗi xảy ra'));
      LogDebug.error(ex);
      return Helper.exceptionHandler(res, ex);
    }
  },

  PAYMENT_SERVICE: async (req, res, next) => {
    try {
      let data = req.body.one_health_msg;
      const user = req.user;
      const dataIsInvalid = !data || !data.patient_code || !data.ticket_id || !data.hospital_source ? true: false;
      if (dataIsInvalid) {
        return Helper.exceptionHandler(res, {
          name: 'InvalidFormat',
          status: 400,
          message: 'Sai dữ liệu !'
        });
      }
      if (!user) {
        return Helper.exceptionHandler(res, {
          name: 'InvalidFormat',
          status: 400,
          message: 'Không tìm thấy tài khoản này trong hệ thống !'
        });
      }
      const {patient_code, ticket_id, hospital_source} = data;
      const payResult = await payService(patient_code, ticket_id, hospital_source, user);
      if (payResult.isSuccess === false) {
        if (payResult.error.indexOf('balanceIsNotEnough') >= 0) {
          const one_health_msg = process.env.ENV === 'testing' ? { paidInvId: payResult.data } : {};
          return res.send({
            result: false,
            one_health_msg,
            error: {
              code: 'A005',
              description: 'Tài khoản không đủ để thanh toán !',
              message: 'Tài khoản không đủ để thanh toán !'
            }
          });
        }
        if (payResult.error) {
          return process.env.ENV === 'testing'
            ? Helper.exceptionHandler(res, new Error(payResult.error), {
                paidInvId: payResult.data
              })
            : Helper.exceptionHandler(res, new Error(payResult.error));
        }
        return Helper.exceptionHandler(res, new Error('Có lỗi xảy ra !'));
      }
      AccountWithdrawModel.updateBalanceByInv(payResult.data).then();
      return Helper.ResponseFormat(res, true, payResult.data);
    } catch (ex) {
      LogDebug.error(ex);
      return Helper.exceptionHandler(res, ex);
    }
  },

  FIND_TREATMENT_DURATION: async (req, res, next) => {
    try {
      const user = req.user;
      let patient_code = req.params.patient_code;

      if (!patient_code || patient_code.trim() === '') {
        return Helper.exceptionHandler(res, {
          name: 'InvalidFormat',
          status: 400,
          message: 'Thiếu thông tin mã bệnh nhân !'
        });
      }

      let treatment_info;
      try {
        treatment_info = await API_FIND_TREATMENT_DURATION(patient_code, user);
      } catch (error) {
        return Helper.exceptionHandler(res, error);
      }
      if (!treatment_info) {
        return Helper.exceptionHandler(res, {
          name: 'InvalidFormat',
          status: 400,
          message: 'Không tìm thấy thông tin điều trị !'
        });
      }

      return Helper.ResponseFormat(res, true, treatment_info);
    } catch (ex) {
      LogDebug.error(ex);
      return Helper.exceptionHandler(res, ex);
    }
  },

  PAYMENT_TAM_UNG: async (req, res, next) => {
    try {
      // const isoDateRegex = /^([\+-]?\d{4}(?!\d{2}\b))((-?)((0[1-9]|1[0-2])(\3([12]\d|0[1-9]|3[01]))?|W([0-4]\d|5[0-2])(-?[1-7])?|(00[1-9]|0[1-9]\d|[12]\d{2}|3([0-5]\d|6[1-6])))([T\s]((([01]\d|2[0-3])((:?)[0-5]\d)?|24\:?00)([\.,]\d+(?!:))?)?(\17[0-5]\d([\.,]\d+)?)?([zZ]|([\+-])([01]\d|2[0-3]):?([0-5]\d)?)?)?)?$/gi;
      let data = req.body.one_health_msg;
      const user = req.user;
      if (
        !data ||
        !data.check_in_out_hospital_record_id ||
        !data.patient_code ||
        !data.amount ||
        !data.hospital_source
      ) {
        return Helper.exceptionHandler(res, {
          name: 'InvalidFormat',
          status: 400,
          message: 'Sai dữ liệu !'
        });
      }

      if (data.amount < MIN_TAMUNG) {
        return Helper.exceptionHandler(res, {
          name: 'InvalidFormat',
          status: 400,
          message: 'Số tiền tạm ứng tối thiểu là 99 nghìn VNĐ !'
        });
      }

      if (!user) {
        return Helper.exceptionHandler(res, {
          name: 'InvalidFormat',
          status: 400,
          message: 'Không tìm thấy tài khoản này trong hệ thống !'
        });
      }
      const {check_in_out_hospital_record_id, patient_code, amount, hospital_source} = data;
      const payResult = await payForTreatments(check_in_out_hospital_record_id, patient_code, amount, hospital_source, user)
      if (payResult.isSuccess === false) {
        if (payResult.error.indexOf('balanceIsNotEnough') >= 0) {
          const one_health_msg = process.env.ENV === 'testing' ? { paidInvId: payResult.data } : {};
          return res.send({
            result: false,
            one_health_msg,
            error: {
              code: 'A005',
              description: 'Tài khoản không đủ để thanh toán !',
              message: 'Tài khoản không đủ để thanh toán !'
            }
          });
        }
        if (payResult.error) {
          return process.env.ENV === 'testing'
            ? Helper.exceptionHandler(res, new Error(payResult.error), {
                paidInvId: payResult.data
              })
            : Helper.exceptionHandler(res, new Error(payResult.error));
        }
        return Helper.exceptionHandler(res, new Error('Có lỗi xảy ra !'));
      }
      AccountWithdrawModel.updateBalanceByInv(payResult.data).then();
      return Helper.ResponseFormat(res, true, payResult.data);
    } catch (ex) {
      LogDebug.error(ex.message);
      return Helper.exceptionHandler(res, ex);
    }
  },

  GET_INVOICE_INFO: async (req, res, next) => {
    try {
      const hisInvoiceId = req.params.his_invoice_id;
      const user = req.user;
      const invoiceInfo = await InvoiceModel.Model.aggregate([
        {
          $match: {
            user: user._id,
            creator: user._id,
            'his_meta.invoice.his_invoice': hisInvoiceId
          }
        },
        {
          $lookup: {
            from: 'users',
            localField: 'creator',
            foreignField: '_id',
            as: 'creator'
          }
        },
        {
          $unwind: {
            path: '$creator',
            preserveNullAndEmptyArrays: true
          }
        },
        {
          $project: {
            _id: 1,
            code: 1,
            'creator._id': 1,
            'creator.first_name': 1,
            'creator.last_name': 1,
            'creator.username': 1,
            'creator.username2': 1,
            'creator.address': 1,
            'creator.sex': 1,
            'creator.ward': 1,
            'creator.district': 1,
            'creator.province': 1,
            'creator.birthday': 1,
            his_meta: 1,
            invoiceType: 1,
            cashType: 1,
            currency: 1,
            amount_paid: 1,
            amount_unpay: 1,
            paymentSystem: 1,
            payment: 1,
            totalMoney: 1,
            originMoney: 1,
            totalCredit: 1,
            originCredit: 1,
            status: 1
          }
        },
        {
          $sort: { created_time: -1 }
        },
        {
          $limit: 1
        }
      ]);
      if (invoiceInfo instanceof Array && invoiceInfo.length) {
        const invoiceDetail = invoiceInfo[0];
        const finalResult = {
          ...invoiceDetail,
          his_meta: GetSummaryHisMeta(invoiceDetail.his_meta)
        };
        return Helper.ResponseFormat(res, true, finalResult);
      }
      return Helper.ResponseFormat(res, true, {});
    } catch (error) {
      LogDebug.error(error);
      return Helper.exceptionHandler(res, error);
    }
  },

  PAYMENT_HISTORY: async (req, res, next) => {
    try {
      const user = req.user;
      const validInvoiceType = [
        'his_thuho_ngoaitru',
        'his_tamung_noitru',
        'his_thuho_toathuoc',
        'refund_his_thuho_toathuoc'
      ];
      const page = req.query.page ? parseInt(req.query.page) : 1;
      const limit = req.query.limit ? parseInt(req.query.limit) : 20;
      const skip = limit * (page - 1);
      const sort = { created_time: -1 };
      const hospital_source =
        typeof req.query.hospital_source === 'string' && hospitalSources.includes(req.query.hospital_source)
          ? req.query.hospital_source
          : null;
      const patient_code =
        typeof req.query.patient_code === 'string' && req.query.patient_code !== '' ? req.query.patient_code : null;
      const invoice_type =
        typeof req.query.invoice_type === 'string' && req.query.invoice_type !== '' ? req.query.invoice_type : null;
      const queryCond = {
        user: user._id,
        creator: user._id,
        cashType: 'out',
        invoiceType: { $in: validInvoiceType },
        status: 'paid',
        paymentSystem: 'his'
      };
      if (patient_code) {
        queryCond['his_meta.patient_info.patient_code'] = patient_code;
      }
      if (invoice_type && validInvoiceType.includes(invoice_type)) {
        queryCond['invoiceType'] = invoice_type;
      }
      if (hospital_source) {
        queryCond['hospital_source'] = hospital_source;
      }
      const historyData = await InvoiceModel.Model.find(queryCond)
        .sort(sort)
        .skip(skip)
        .limit(limit)
        .sort({ created_time: -1 });
      const total = await InvoiceModel.Model.count(queryCond);
      const finalResult = {
        total,
        data: []
      };
      if (historyData && historyData instanceof Array && historyData.length) {
        finalResult['data'] = historyData;
      }
      return Helper.ResponseFormat(res, true, finalResult);
    } catch (error) {
      LogDebug.error(error);
      return Helper.exceptionHandler(res, error);
    }
  },
  GET_STT: async (req, res, next) => {
    try {
      var query = req.query || {};
      var user = req.user;
      // HIS
      // request
      // var reqData = {
      //   patient_code: invoice.his_meta.patient_info.patient_code, // [require] ma benh nhan
      //   service_ids: [],
      //   register_date: "2019-08-21" // [option] ngay dang ky kham yyyy-mm-dd
      // };

      // if (!query.inv_code || !query.ticket_item_id)
      //   return Helper.successHandler(res, false, 500, {}, ErrUtil.GetERR("InvalidFormat", "vi", "Thông tin không đủ."));

      var route = '/api/queue/get_seq_no';
      var server = apiConfig.serverConfig.domain;

      var headers = {
        Authorization: 'Basic ' + apiConfig.serverConfig.auth,
        appKey: apiConfig.serverConfig.token,
        'content-Type': 'application/json'
      };

      var invs = await InvoiceModel.Model.find({
        user: user._id,
        invoiceType: 'his_thuho_ngoaitru',
        status: 'paid',
        created_time: {
          $gte: new Date(moment(moment().format('MM/DD/YYYY'), 'MM/DD/YYYY'))
        }
      });

      var result = [];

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

      for (let i = 0; i < invs.length; i++) {
        let inv = invs[i];
        var reqData = {
          patient_code: inv.his_meta.patient_info.patient_code, // [require] ma benh nhan
          service_ids: [],
          register_date: moment().format('YYYY-MM-DD') // [option] ngay dang ky kham yyyy-mm-dd
        };

        for (let j = 0; j < inv.his_meta.ticket.ticket_items.length; j++) {
          var item = inv.his_meta.ticket.ticket_items[j];
          reqData.service_ids.push(item.item_id);
        }

        var respData = await Helper.RequestPromise({
          url: server + route,
          method: 'POST',
          body: reqData,
          headers: headers,
          json: true
        });

        if (respData.success) {
          for (let k = 0; k < respData.data.length; k++) {
            let i1 = respData.data[k];
            let exist = result.filter(i2 => {
              if (i2.service_code == i1.service_code && i2.patient_code == i1.patient_code) return true;

              return false;
            });
            if (exist.length == 0)
              result.push({
                invoice: {
                  _id: inv._id,
                  invoiceType: inv.invoiceType,
                  source: inv.hospital_source,
                  created_time: inv.created_time
                },
                patient_code: inv.his_meta.patient_info.patient_code,
                service_code: i1.service_code,
                service_name: i1.service_name,
                order_num: i1.seq_no,
                room: i1.name,
                floor: '',
                suggest_time: moment(i1.estimation_time * (i1.seq_no - i1.last_no) + new Date().getTime()).format(
                  'HH:mm:ss'
                ),
                estimation_time: i1.estimation_time,
                start_time: i1.start_time,
                current_num: i1.last_no
              });
          }
          // respData.data.forEach(i1 => {

          // });
        }
      }

      var cond = {
        source: 'hong_duc',
        user: user._id,
        status: { $in: ['registed', 'done'] },
        appoint_date: {
          $gte: new Date(moment(moment().format('MM/DD/YYYY'), 'MM/DD/YYYY'))
        }
      };

      console.log('cond ', cond);

      var appts = await ScheduleApptModel.aggregate([
        {
          $match: cond
        },
        {
          $lookup: {
            from: 'invoices',
            localField: '_id',
            foreignField: 'schedule_appointment_id',
            as: 'invoice'
          }
        },
        {
          $unwind: { path: '$invoice', preserveNullAndEmptyArrays: true }
        }
      ]);

      console.log('appts ==', appts);

      for (let i = 0; i < appts.length; i++) {
        let appt = appts[i];
        var reqData = {
          patient_code: appt.patient_code, // [require] ma benh nhan
          service_ids: [appt.his_service_id],
          register_date: moment().format('YYYY-MM-DD') // [option] ngay dang ky kham yyyy-mm-dd
        };

        var respData = await Helper.RequestPromise({
          url: server + route,
          method: 'POST',
          body: reqData,
          headers: headers,
          json: true
        });

        if (respData.success) {
          for (let k = 0; k < respData.data.length; k++) {
            let i1 = respData.data[k];
            let exist = result.filter(i2 => {
              if (i2.service_code == i1.service_code && i2.patient_code == i1.patient_code) return true;

              return false;
            });

            if (exist.length == 0)
              result.push({
                invoice: {
                  _id: appt.invoice._id,
                  invoiceType: 'schedule_appointment',
                  source: appt.source,
                  created_time: appt.invoice.created_time
                },
                patient_code: appt.patient_code,
                service_code: i1.service_code,
                service_name: i1.service_name,
                order_num: i1.seq_no,
                room: i1.name,
                floor: '',
                suggest_time: moment(i1.estimation_time * (i1.seq_no - i1.last_no) + new Date().getTime()).format(
                  'HH:mm:ss'
                ),
                estimation_time: i1.estimation_time,
                start_time: i1.start_time,
                current_num: i1.last_no
              });
          }
          // respData.data.forEach(i1 => {

          // });
        }
      }

      Helper.successHandler(res, true, 200, result);
    } catch (ex) {
      console.error(ex);
      Helper.successHandler(res, false, 500, {}, ErrUtil.GetERR('ProblemData', 'vi'));
    }
  },
  GET_PRES_LIST_BY_PATIENT_CODE: async (req, res, next) => {
    try {
      const user = req.user;
      const patientCode = req.params.patientCode;
      const presInfo = await getPresListByPatientCode(patientCode, user)
      return Helper.ResponseFormat(res, true, presInfo);
    } catch (error) {
      console.error('[GET_DRUG_STORE]', error);
      return Helper.exceptionHandler(res, error);
    }
  },
  GET_PRES_DETAIL: async (req, res, next) => {
    try {
      const user = req.user;
      const presData = req.body.one_health_msg;
      if (typeof presData !== 'object' || !Object.keys(presData).length) {
        return Helper.exceptionHandler(res, new Error('Invalid pres data !'));
      }
      const presDetail = await GetPresDetail(presData, user);
      return Helper.ResponseFormat(res, true, presDetail);
    } catch (error) {
      console.error('[GET_PRES_DETAIL]', error);
      return Helper.exceptionHandler(res, error);
    }
  },
  PAY_PRESCRIPTION: async (req, res, next) => {
    try {
      const { patient_info, pres_data, drug_list, hospital_source } = req.body.one_health_msg;
      const user = req.user;
      const payResult = await payPresList(patient_info, pres_data, drug_list, hospital_source, user);
      if (payResult.isSuccess === false) {
        if (payResult.error.indexOf('balanceIsNotEnough') >= 0) {
          const one_health_msg = process.env.ENV === 'testing' ? { paidInvId: payResult.data } : {};
          return res.send({
            result: false,
            one_health_msg,
            error: {
              code: 'A005',
              description: 'Tài khoản không đủ để thanh toán !',
              message: 'Tài khoản không đủ để thanh toán !'
            }
          });
        }
        if (payResult.error) {
          // Xử lý nếu thuốc không đủ
          if (payResult.name && payResult.name === 'PresIsNotEnough') {
            return Helper.exceptionHandler(res, { message: payResult.error, name: payResult.name }, payResult.data);
          }
          return process.env.ENV === 'testing'
            ? Helper.exceptionHandler(res, new Error(payResult.error), {
                paidInvId: payResult.data
              })
            : Helper.exceptionHandler(res, new Error(payResult.error));
        }
        return Helper.exceptionHandler(res, new Error('Có lỗi xảy ra !'));
      }
      AccountWithdrawModel.updateBalanceByInv(payResult.data).then();
      return Helper.ResponseFormat(res, true, payResult.data);
    } catch (error) {
      console.error('[PAY_PRESCRIPTION]', error);
      return Helper.exceptionHandler(res, error);
    }
  },
  FIND_TREATMENT_SERVICE: async (req, res, next) => {
    try {
      const user = req.user;
      const clientData = req.body && req.body.one_health_msg ? req.body.one_health_msg : null;
      if (!clientData) {
        throw new Error('Data gửi lên không đúng !');
      }
      if (typeof clientData.patientId === 'undefined' || clientData.patientId === null) {
        throw new Error('Không tìm thấy patient ID !');
      }
      if (typeof clientData.checkInOutRecordId === 'undefined' || clientData.checkInOutRecordId === null) {
        throw new Error('Không tìm thấy checkInOutRecordId !');
      }
      const { patientId, checkInOutRecordId } = clientData;
      const treatmentServices = await FindTreatmentServices(patientId, checkInOutRecordId, user);
      return Helper.successHandler(res, true, 200, treatmentServices);
    } catch (error) {
      console.error('[FIND_TREATMENT_SERVICE] Error', error);
      return Helper.exceptionHandler(res, error);
    }
  },
  PAY_FOR_TREATMENT_SERVICE: async (req, res, next) => {
    try {
      const user = req.user;
      const clientData = req.body.one_health_msg ? req.body.one_health_msg : null;
      const payResult = await payForOutHospital(user, clientData)
      if (payResult.isSuccess === false) {
        if (payResult.error.indexOf('balanceIsNotEnough') >= 0) {
          const one_health_msg = process.env.ENV === 'testing' ? { paidInvId: payResult.data } : {};
          return res.send({
            result: false,
            one_health_msg,
            error: {
              code: 'A005',
              description: 'Tài khoản không đủ để thanh toán !',
              message: 'Tài khoản không đủ để thanh toán !'
            }
          });
        }
        if (payResult.error) {
          return process.env.ENV === 'testing'
            ? Helper.exceptionHandler(res, new Error(payResult.error), {
                paidInvId: payResult.data
              })
            : Helper.exceptionHandler(res, new Error(payResult.error));
        }
        return Helper.exceptionHandler(res, new Error('Có lỗi xảy ra !'));
      }
      return Helper.ResponseFormat(res, true, payResult.data);
    } catch (error) {
      console.error('[THANHTOAN_XUATVIEN] Error', error);
      return Helper.exceptionHandler(res, error);
    }
  }
};
