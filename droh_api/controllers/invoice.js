var Helper = require('../helper/helper');
var Error = require('../helper/error');
var logger = require('../helper/logger');
var Config = require('../config/config.json');
var InvoiceModel = require('../models/invoice');
var deliveryInfo = require('../models/delivery_info');
const scheduleAppointmentModel = require('../schedule_appointment/appointment/schedule_appointment.model');
const scheduleSources = require('../schedule_appointment/schedule.const').Sources;
var InvoiceService = require('../service/invoice');
const PrescriptionModel = require('../models/sale_prescription');
var OrderModel = require('../models/order');
var ProfileModel = require('../models/profile');
var foundationApiConst = require('../droh_foudation/APiCont');
const { _getNewSummary, GetSTT } = require('../HIS_API/collect_pay/collect_pay.service');
const { BookOnlineExamModel } = require('../video_call_schedule/models');
const mongoose = require('mongoose');
var logController = {
  funcName: '',
  fileName: 'image',
  type: 'Controller'
};

var logObj = '';
var path = require('path');
var scriptName = path.basename(__filename);

function CreateTempInvoice(invoiceType, cashType, payment, money, userId) {
  var invoiceChat = new InvoiceModel.Model();
  invoiceChat.invoiceType = invoiceType;
  invoiceChat.cashType = cashType;
  invoiceChat.payment = payment;
  invoiceChat.creator = invoiceChat.user = userId;
  invoiceChat.originMoney = invoiceChat.totalMoney = money;
  invoiceChat.originCredit = invoiceChat.totalCredit = money;
  //return invoiceChat;
  return JSON.parse(JSON.stringify(invoiceChat));
}

const _checkInvoiceIsRefunded = async invoiceId => {
  try {
    const refundInvoice = await InvoiceModel.Model.findOne({
      invoiceRefund: invoiceId,
      cashType: 'in'
    });
    if (refundInvoice) {
      return true;
    }
    return false;
  } catch (error) {
    throw new Error('[_checkInvoiceIsRefunded]' + error);
  }
};

const getSummaryForHis = async (invoiceId, hisMeta) => {
  try {
    const finalResult = {
      patient_info: {},
      summary: {},
      his_prescription:
        hisMeta.his_prescription && Object.keys(hisMeta.his_prescription).length > 0
          ? { ...hisMeta.his_prescription }
          : {}
    };
    const patientInfo = {
      ...hisMeta['patient_info']
    };
    finalResult['patient_info'] = patientInfo;
    const { ticket, invoice, treatment_item } = hisMeta;
    const { ticket_id, total_price, ticket_items } = ticket;
    finalResult['summary']['treatment_item'] = treatment_item;
    finalResult['summary']['ticket_id'] = ticket_id;
    finalResult['summary']['total_price'] = total_price;
    finalResult['summary']['invoice'] = invoice;
    const groupDetail = _getNewSummary(ticket_items);
    finalResult['summary']['group_detail'] = groupDetail['group_detail'];
    finalResult['summary']['isRefunded'] = await _checkInvoiceIsRefunded(invoiceId);

    return finalResult;
  } catch (error) {
    console.error('[getSummaryForHis] error', error.message);
    return {};
  }
};

module.exports = {
  List: async function(req, res, next) {
    logController.funcName = 'List';
    logObj = Helper.NewObjLogType(logController);
    logger.info('call List!!!', logObj);
    console.log(scriptName + ' - List');
    try {
      var query = req.query || {};
      var countCond = {
        deleted: {
          $ne: 1
        }
      };
      // Get Count
      query.app_patient = false;
      // for test
      query.app_patient = true;
      if (req.headers.type == 1) {
        // App patient
        query.app_patient = true;
      }

      if (query.app_patient) {
        // countCond["$or"] = [
        //   {
        //     $and: [
        //       {
        //         invoiceType: "prescription"
        //       },
        //       {
        //         status: "paid"
        //       }
        //     ]
        //   },
        //   {
        //     invoiceType: { $ne: "prescription" }
        //   }
        // ];
      }

      var countTotal = await InvoiceModel.Model.count(countCond);
      var list = await InvoiceModel.GetListV2(query);
      var result = {
        list: list,
        count: countTotal
      };
      if (list && list.length > 0) {
        for (const item of list) {
          if (item.invoiceType === 'lixi' && item.lixi_information) {
            const UserModel = require('../models/user');
            let fromUserInfo = await UserModel.Model.findOne({
              _id: item.lixi_information.fromUser
            }).select({
              first_name: 1,
              last_name: 1,
              username: 1,
              sex: 1
            });
            let toUserInfo = null;
            if (item.lixi_information.invoices && item.lixi_information.invoices.length > 0) {
              for (const invoice of item.lixi_information.invoices) {
                if (
                  (invoice.invoiceOutId && item._id.toString() === invoice.invoiceOutId.toString()) ||
                  (invoice.invoiceInId && item._id.toString() === invoice.invoiceInId.toString())
                ) {
                  toUserInfo = await UserModel.Model.findOne({
                    _id: invoice.userId
                  }).select({
                    first_name: 1,
                    last_name: 1,
                    username: 1,
                    sex: 1
                  });
                }
              }
            }
            item['lixi_information']['fromUser'] = fromUserInfo;
            item['lixi_information']['toUser'] = toUserInfo;
            delete item['lixi_information']['invoices'];
          }
        }
      }

      Helper.ResponseFormat(res, true, result);
    } catch (ex) {
      console.log(ex);
      logger.error(ex, logObj);
      Helper.ResponseFormat(res, false, {}, Error.GetError('003', 'Unknown error'));
    }
  },
  FindById: async function(req, res, result) {
    // logController.funcName = "FindById";
    // logObj = Helper.NewObjLogType(logController);
    // logger.info("call FindById!!!", logObj);
    // console.log(scriptName + "- FindById");
    try {
      var params = req.params || {};
      if (!params.id) return Helper.ResponseFormat(res, false, {}, Error.GetError('001'));
      var result = await InvoiceModel.FindById(params.id, {});
      var promotion = null;
      result = JSON.parse(JSON.stringify(result));
      if (result.promotion) {
        // console.log("oh_token ===", req.user.token);
        // console.log(req.user);
        var promotionId = typeof result.promotion == 'object' ? result.promotion._id : result.promotion;
        // console.log("promotionId === ", promotionId);
        var url = Config.url_server + '/api/exchange/users/' + req.user._id;
        url += '?promotionid=' + promotionId;
        var resPromotion = await Helper.RequestPromise({
          method: 'GET',
          url: url,
          headers: {
            oh_token: req.user.token
          },
          params: {
            promotionid: promotionId
          },
          json: true
        });

        // console.log("resPromotion  == ", resPromotion);

        if (resPromotion && resPromotion.result == 'true' && resPromotion.one_health_msg.length > 0) {
          result.promotion = resPromotion.one_health_msg[0];
        }
      } else {
        if (result.discountCredit > 0) {
          result.promotion = {};
        }
      }

      if (result.prescription_new) {
        return Helper.ResponseFormat(res, true, result);
      }

      // console.log("test prescription ", result.prescription);
      if (result.prescription) {
        var deliveryInfoResult = await deliveryInfo.Model.find({
          prescription: result.prescription._id
        }).sort({
          created_time: -1
        });

        // console.log(" have delivery ", deliveryInfoResult ? true : false);
        if (deliveryInfoResult.length > 0) {
          result.prescription.deliveryInfo = deliveryInfoResult[0];
        }
      }
      // console.log('---->test', result);
      if (result.sale_prescription) {
        const salePrescription = await PrescriptionModel.Model.findById(result.sale_prescription);
        result['sale_prescription'] = salePrescription;
      }

      if (result.order && result.order.profile) {
        var profile = await ProfileModel.Model.findOne({
          _id: result.order.profile
        });
        if (profile) {
          result.order.first_name = profile.first_name;
          result.order.last_name = profile.last_name;
          result.order.location = profile.location;
          result.phone = profile.phone || profile.phones[0];
        }
      }

      if (result.order && result.order.categoryType == 'request_paraclinical') {
        result.order.service = {
          _id: null,
          title: 'Chỉ định từ bác sĩ',
          type: 2,
          area: '',
          provider: {
            address: '',
            name: ''
          }
        };
      }

      if (result.paraclinical && result.paraclinical.categoryType == 'examination' && result.paraclinical.order) {
        var order = await OrderModel.Model.findOne({
          _id: result.paraclinical.order
        });
        if (order) {
          result.paraclinical.simple_code = order.code;
        }
      }

      if (result.invoiceType == 'oh_foundation' && result.oh_foundation_tran_code) {
        var histFound = await Helper.RequestPromise({
          url:
            Config.oh_foundation_server +
            foundationApiConst.History.FindTranCode.replace(':tran_code', result.oh_foundation_tran_code),
          method: 'GET',
          qs: {
            detail_event: true
          },
          json: true
        });

        if (histFound && histFound.status) histFound = histFound.one_health_msg;
        else histFound = null;

        console.log('histFound ', histFound);

        result.oh_foundation_hist = histFound;
      }

      if (result.invoiceType == 'schedule_appointment' && result.schedule_appointment_id) {
        const scheduleAppointmentInfo = await scheduleAppointmentModel.findOne({
          _id: result.schedule_appointment_id
        });
        let dataForClient = {
          ...scheduleAppointmentInfo._doc
        };
        let profileInfo = await ProfileModel.Model.findOne({
          _id: dataForClient.profile
        });
        dataForClient['profile_birthday'] = profileInfo.birthday;
        scheduleSources.forEach(source => {
          if (source.key === dataForClient.source) {
            dataForClient.source = source;
          }
        });
        result.schedule_appointment_info = dataForClient;
      }

      if (result.invoiceType === 'lixi' && result.lixi_information) {
        const UserModel = require('../models/user');
        let fromUserInfo = await UserModel.Model.findOne({
          _id: result.lixi_information.fromUser
        }).select({
          first_name: 1,
          last_name: 1,
          username: 1,
          sex: 1
        });
        let toUserInfo = null;
        if (result.lixi_information.invoices && result.lixi_information.invoices.length > 0) {
          for (const invoice of result.lixi_information.invoices) {
            console.log('test invoice', invoice);
            console.log('test id', params.id);
            if (
              (invoice.invoiceOutId && params.id.toString() === invoice.invoiceOutId.toString()) ||
              (invoice.invoiceInId && params.id.toString() === invoice.invoiceInId.toString())
            ) {
              toUserInfo = await UserModel.Model.findOne({
                _id: invoice.userId
              }).select({
                first_name: 1,
                last_name: 1,
                username: 1,
                sex: 1
              });
            }
          }
        }
        result['lixi_information']['fromUser'] = fromUserInfo;
        result['lixi_information']['toUser'] = toUserInfo;
        delete result['lixi_information']['invoices'];
      }

      if (typeof result.his_meta === 'object' && Object.keys(result.his_meta).length) {
        if (result.invoiceType == 'his_thuho_ngoaitru') {
          var inv = await InvoiceModel.Model.findOne({
            _id: params.id,
            status: 'paid',
            'his_meta.ticket.ticket_items.seq_no': null
          });

          if (inv) {
            console.log('GetSTT BEGIN');
            // Update seq
            if (inv) {
              await GetSTT(inv._id);
              result = await InvoiceModel.FindById(params.id, {});
              result = JSON.parse(JSON.stringify(result));
            }
          }
        }

        const tempHisMeta = { ...result.his_meta };

        result['his_meta'] = await getSummaryForHis(result._id, tempHisMeta);
      }

      if (result.invoiceType === 'call_video_schedule' && mongoose.Types.ObjectId.isValid(result.book_online_exam)) {
        const bookExamInfo = await BookOnlineExamModel.findById(result.book_online_exam)
          .populate({
            path: 'doctor',
            select: 'first_name last_name'
          })
          .populate({
            path: 'profile',
            select: 'first_name last_name sex relationship location birthday'
          })
          .select({
            date: 1,
            start_time: 1,
            end_time: 1,
            doctor: 1,
            profile: 1
          })
          .lean();
          if(bookExamInfo){
            result.book_online_exam = {...bookExamInfo}
          }
      }

      Helper.ResponseFormat(res, true, result);
    } catch (ex) {
      console.log(ex);
      logger.error(ex, logObj);
      Helper.ResponseFormat(res, false, {}, Error.GetError('003', 'Unknown error'));
    }
  },
  FindByUserId: async function(req, res, next) {
    logController.funcName = 'FindById';
    logObj = Helper.NewObjLogType(logController);
    logger.info('call FindById!!!', logObj);
    console.log(scriptName + '- FindById');
    try {
      var params = req.params || {};
      var query = req.query || {};
      var countCond = {
        deleted: {
          $ne: 1
        },
        virtual: {
          $ne: true
        }
      };
      if (!params.userid) return Helper.ResponseFormat(res, false, {}, Error.GetError('001'));
      countCond.user = params.userid;
      query.userid = params.userid;
      query.app_patient = false;
      if (req.headers.type == 1) {
        // App patient
        query.app_patient = true;
      }

      if (query.app_patient) {
        // countCond["$or"] = [
        //   {
        //     $and: [
        //       {
        //         invoiceType: "prescription"
        //       },
        //       {
        //         status: "paid"
        //       }
        //     ]
        //   },
        //   {
        //     invoiceType: { $ne: "prescription" }
        //   }
        // ];
      }
      console.log('countCond == ', JSON.stringify(countCond));
      var countTotal = await InvoiceModel.Model.count(countCond);
      var list = await InvoiceModel.GetListV2(query);
      var result = {
        list: list,
        count: countTotal
      };
      if (list && list.length > 0) {
        for (const item of list) {
          if (item.invoiceType === 'lixi' && item.lixi_information) {
            const UserModel = require('../models/user');
            let fromUserInfo = await UserModel.Model.findOne({
              _id: item.lixi_information.fromUser
            }).select({
              first_name: 1,
              last_name: 1,
              username: 1,
              sex: 1
            });
            let toUserInfo = null;
            if (item.lixi_information.invoices && item.lixi_information.invoices.length > 0) {
              for (const invoice of item.lixi_information.invoices) {
                console.log('TEST TEST', invoice);
                if (
                  (invoice.invoiceOutId && item._id.toString() === invoice.invoiceOutId.toString()) ||
                  (invoice.invoiceInId && item._id.toString() === invoice.invoiceInId.toString())
                ) {
                  toUserInfo = await UserModel.Model.findOne({
                    _id: invoice.userId
                  }).select({
                    first_name: 1,
                    last_name: 1,
                    username: 1,
                    sex: 1
                  });
                }
              }
            }
            item['lixi_information']['fromUser'] = fromUserInfo;
            item['lixi_information']['toUser'] = toUserInfo;
            delete item['lixi_information']['invoices'];
          }
        }
      }

      Helper.ResponseFormat(res, true, result);
    } catch (ex) {
      console.log(ex);
      logger.error(ex, logObj);
      Helper.ResponseFormat(res, false, {}, Error.GetError('003', 'Unknown error'));
    }
  },
  CHECK_INVOICE: async function(req, res, next) {
    logController.funcName = 'CHECK_INVOICE';
    logObj = Helper.NewObjLogType(logController);
    logger.info('call CHECK_INVOICE!!!', logObj);
    console.log(scriptName + '- CHECK_INVOICE');
    try {
      var body = req.body && req.body.one_health_msg;
      if (!body || !body.invoiceType || !body.cashType || !body.checkId)
        return Helper.ResponseFormat(res, false, {}, Error.GetError('001'));
      var filter = CheckFieldExists(body);
      filter.user = req.user._id;
      var invoice = await InvoiceModel.Model.find(filter);
      if (invoice && invoice.length) {
        return Helper.ResponseFormat(res, true, invoice[0]);
      } else {
        var newInvoice = await InvoiceModel.Model.create(filter);
        return Helper.ResponseFormat(res, true, newInvoice);
      }
    } catch (error) {
      console.log(error);
      logger.error(error, logObj);
      return Helper.ResponseFormat(res, false, {}, Error.GetError('003', 'Unknown error'));
    }
  },
  CheckCallChat: async function(req, res, next) {
    logController.funcName = 'CheckCallChat';
    logObj = Helper.NewObjLogType(logController);
    logger.info('call CheckCallChat!!!', logObj);
    try {
      var user = req.user;
      var query = req.query || {};
      if (!user) return Helper.ResponseFormat(res, false, {}, Error.GetError('001'));
      // Chat
      var cashChat = global.cash_info.chat.cash_out;
      var cashCall = global.cash_info.video_call.credit_per_secord * 60;
      var promotionListDoctor = [];
      var promotionListPatient = [];

      promotionListPatient = await InvoiceService.GetPromotionList(user._id);
      var invoiceChatPrePay = CreateTempInvoice('chat', 'out', 'prepay', cashChat, user._id);
      invoiceChatPrePay.phone = user.username;
      var invoiceChatPostPaid = CreateTempInvoice('chat', 'out', 'postpaid', cashChat, user._id);
      invoiceChatPostPaid.phone = req.user.username;
      var invoiceCallPrePay = CreateTempInvoice('call_his', 'out', 'prepay', cashCall, user._id);
      invoiceCallPrePay.phone = user.username;
      var invoiceCallPostPaid = CreateTempInvoice('call_his', 'out', 'postpaid', cashCall, user._id);
      invoiceCallPostPaid.phone = user.username;
      console.log('query.doctorid ', query.doctorid);
      if (query.doctorid) {
        //console.log("Log promotionListDoctor ", promotionListDoctor);
        promotionListDoctor = await InvoiceService.GetPromotionList(query.doctorid);
        invoiceChatPrePay = await InvoiceService.CheckPromotionForInvoiceData(invoiceChatPrePay, promotionListDoctor);
        invoiceChatPostPaid = await InvoiceService.CheckPromotionForInvoiceData(
          invoiceChatPostPaid,
          promotionListDoctor
        );
        invoiceCallPrePay = await InvoiceService.CheckPromotionForInvoiceData(invoiceCallPrePay, promotionListDoctor);
        invoiceCallPostPaid = await InvoiceService.CheckPromotionForInvoiceData(
          invoiceCallPostPaid,
          promotionListDoctor
        );
      }

      if (!invoiceChatPrePay.isDiscount)
        invoiceChatPrePay = await InvoiceService.CheckPromotionForInvoiceData(invoiceChatPrePay, promotionListPatient);
      if (!invoiceChatPostPaid.isDiscount)
        invoiceChatPostPaid = await InvoiceService.CheckPromotionForInvoiceData(
          invoiceChatPostPaid,
          promotionListPatient
        );
      if (!invoiceCallPrePay.isDiscount)
        invoiceCallPrePay = await InvoiceService.CheckPromotionForInvoiceData(invoiceCallPrePay, promotionListPatient);
      if (!invoiceCallPostPaid.isDiscount)
        invoiceCallPostPaid = await InvoiceService.CheckPromotionForInvoiceData(
          invoiceCallPostPaid,
          promotionListPatient
        );

      var result = {
        invoiceChatPrePay: invoiceChatPrePay,
        invoiceChatPostPaid: invoiceChatPostPaid,
        invoiceCallPrePay: invoiceCallPrePay,
        invoiceCallPostPaid: invoiceCallPostPaid
      };
      Helper.ResponseFormat(res, true, result);
    } catch (ex) {
      console.log(ex);
      logger.error(ex, logObj);
      return Helper.ResponseFormat(res, false, {}, Error.GetError('003', 'Unknown error'));
    }
  },
  GetByCallHis: async function(req, res, next) {
    try {
      var params = req.params || {};
      if (!params.callid)
        return Helper.successHandler(
          res,
          false,
          403,
          {},
          {
            name: 'InvalidFormat',
            message: 'Request invalid format',
            status: 403
          }
        );
      var cashType = 'out';
      if (req.user && req.user.type == 2) cashType = 'in';

      var result = await InvoiceModel.Model.findOne(
        {
          callHistory: params.callid,
          cashType: cashType
        },
        {
          _id: 1
        }
      );
      var invoice = null;
      if (result && result._id) invoice = await InvoiceModel.FindById(result._id, {});

      if (!invoice)
        return Helper.successHandler(
          res,
          false,
          500,
          {},
          {
            name: 'CallInvalid',
            message: 'Call not have invocie',
            status: 500
          }
        );

      Helper.successHandler(res, true, 500, invoice);
    } catch (ex) {
      console.log(ex);
      Helper.successHandler(
        res,
        false,
        500,
        {},
        {
          name: 'ProblemData',
          message: 'Problem with data',
          status: 500
        }
      );
    }
  }
};

function CheckFieldExists(data) {
  var filter = {
    status: 'new',
    invoiceType: data.invoiceType,
    cashType: data.cashType
  };

  switch (data.invoiceType) {
    case 'prescription': {
      filter.prescription = data.checkId;
      break;
    }
    case 'paraclinical': {
      filter.paraclinical = data.checkId;
      break;
    }
    case 'service': {
      filter.service = data.checkId;
      break;
    }
    case 'call_his': {
      filter.callHistory = data.checkId;
      break;
    }
    case 'chat': {
      filter.chat = data.checkId;
      break;
    }
    case 'appointment': {
      filter.appointment = data.checkId;
      break;
    }
  }
  return filter;
}
