var request = require('request');
var Helper = require('../helper/helper');
var formatCurrency = require('format-currency');
// Config
var Config = require('../config/config.json');
var formatCurrencyOps = {
  minimumFractionDigits: 0
};

var checkPromotionForHealthService = async function(userId, healthServiceId, payment, regServices) {
  try {
    var healthServiceModel = require('../models/health_service');
    var InvoiceModel = require('../models/invoice');
    var UserModel = require('../models/user');
    var url = Config.url_server + '/api/exchange/users/' + userId;
    payment = payment || 'prepay';
    //console.log("self ", self);

    var user = await UserModel.Model.findById(userId);
    var healthService = await healthServiceModel.Model.findById(healthServiceId);
    var price = healthService.price;
    if ((healthService.categoryType == 'examination' || healthService.categoryType == 'out_hospital') && regServices) {
      var services = healthService.services;
      services.forEach(service => {
        // console.log('regServices ,service.service_id' ,regServices , service.service_id )
        // console.log("regServices.indexOf(service.service_id) ",regServices.indexOf(service.service_id))
        if (regServices.indexOf(service.service_id) == -1) price -= service.normal_price;
      });
    }

    var invoice = new InvoiceModel.Model();
    (invoice.status = 'new'),
      (invoice.invoiceType = 'service'),
      (invoice.service = healthService._id),
      (invoice.user = invoice.creator = user._id);
    (invoice.payment = payment),
      (invoice.originMoney = price),
      (invoice.totalMoney = price),
      (invoice.originCredit = price / cash_info.money_per_credit),
      (invoice.totalCredit = price / cash_info.money_per_credit),
      (invoice.checkPromotion = false);
    invoice.phone = user.username;

    var opt = {
      method: 'GET',
      url: url,
      json: true,
      headers: {
        oh_token: user.token
      }
    };

    var resRequest = await Helper.RequestPromise(opt);
    var promotionList = resRequest.one_health_msg;
    invoice = CheckPromotion(invoice, promotionList);
    return invoice;
  } catch (ex) {
    console.log(ex);
    return false;
  }
};
/*
* Override checkPromotionForHealthService function
* extra param promotionId
* check promotionList and compare with promotionId
* @ghi chú hàm này: 
* - Hàm này sẽ tạo ra 1 invoice nháp. 
* @ Nếu như không truyền promotionId, lấy hết danh sách exchangeVoucher hiện có
* @ Nếu như truyền promotionId, lấy hết đúng exchangeVoucher theo promotionId hiện có
* - Gọi tiếp 1 hàm CheckPromotion để kiểm tra promotionList trên để lấy về giá khuyến mãi cho invoice 
* @ kiểm tra loại invoiceType tương ứng theo danh sách promotionList để lấy giá
* @ Lưu ý: loại gói khám phải có PolicyDiscount đính kèm, nếu không sẽ không hoạt động
*/
var checkPromotionForHealthServiceOverride = async function(userId, healthServiceId, payment, regServices, promotionId = false) {
  try {
    var healthServiceModel = require('../models/health_service');
    var InvoiceModel = require('../models/invoice');
    var UserModel = require('../models/user');
    var url = Config.url_server + '/api/exchange/users/' + userId;
    payment = payment || 'prepay';
    //console.log("self ", self);

    var user = await UserModel.Model.findById(userId);
    var healthService = await healthServiceModel.Model.findById(healthServiceId);
    var price = healthService.price;
    if ((healthService.categoryType == 'examination' || healthService.categoryType == 'out_hospital') && regServices) {
      var services = healthService.services;
      services.forEach(service => {
        // console.log('regServices ,service.service_id' ,regServices , service.service_id )
        // console.log("regServices.indexOf(service.service_id) ",regServices.indexOf(service.service_id))
        if (regServices.indexOf(service.service_id) == -1) price -= service.normal_price;
      });
    }
    console.log("**** healthService.price =======", healthService.price);
    var invoice = new InvoiceModel.Model();
    (invoice.status = 'new'),
      (invoice.invoiceType = 'service'),
      (invoice.service = healthService._id),
      (invoice.user = invoice.creator = user._id);
    (invoice.payment = payment),
      (invoice.originMoney = price),
      (invoice.totalMoney = price),
      (invoice.originCredit = price / cash_info.money_per_credit),
      (invoice.totalCredit = price / cash_info.money_per_credit),
      (invoice.checkPromotion = false);
    invoice.phone = user.username;

    var opt = {
      method: 'GET',
      url: url,
      json: true,
      headers: {
        oh_token: user.token
      }
    };

    if(promotionId){
      opt.qs = {promotionid: promotionId.toString()}
    }

    var resRequest = await Helper.RequestPromise(opt);
    var promotionList = resRequest.one_health_msg;
    console.log("**********checkPromotionForHealthServiceOverride --> promotionList ======", promotionList);

    // Process with promotionList && promotionId ----
    if(promotionId){
      let promotionListAfter = [];
      for (var i = 0; i < promotionList.length; i++) {
        let promotion = promotionList[i];
        console.log("**************checkPromotionForHealthServiceOverride promotion._id =====", promotion._id);
        console.log("**************checkPromotionForHealthServiceOverride promotionId =====", promotionId);
        if(promotion._id && promotion._id.toString() == promotionId.toString()){
          promotionListAfter.push(promotion);
        }
        promotionList = promotionListAfter;
        console.log("*********** checkPromotionForHealthServiceOverride promotionListAfter =====", promotionListAfter);
      }
    }
    //----- End -----
    console.log("***** checkPromotionForHealthServiceOverride invoice before ======", invoice);
    invoice = CheckPromotion(invoice, promotionList);
    console.log("*****checkPromotionForHealthServiceOverride invoice ====================", invoice);
    return invoice;
  } catch (ex) {
    console.log(ex);
    return false;
  }
};

var checkPromotionForSchedule = async function(userId, scheduleId, payment) {
  try {
    payment = payment || 'prepay';
    var InvoiceModel = require('../models/invoice');
    var scheduleModel = require('../models/schedule');
    var UserModel = require('../models/user');
    var url = Config.url_server + '/api/exchange/users/' + userId;

    var user = await UserModel.Model.findById(userId);
    var schedule = await scheduleModel.Model.findOne({
      _id: scheduleId
    });
    var invoice = new InvoiceModel.Model();
    (invoice.status = 'new'), (invoice.invoiceType = 'appointment'), (invoice.user = invoice.creator = user._id);
    (invoice.payment = payment),
      (invoice.originMoney = schedule.amount),
      (invoice.totalMoney = schedule.amount),
      (invoice.originCredit = schedule.amount / cash_info.money_per_credit),
      (invoice.totalCredit = schedule.amount / cash_info.money_per_credit),
      (invoice.checkPromotion = false);
    invoice.phone = user.username;

    var opt = {
      method: 'GET',
      url: url,
      json: true,
      headers: {
        oh_token: user.token
      }
    };

    var resRequest = await Helper.RequestPromise(opt);
    console.log('resRequest ', resRequest);
    var promotionList = resRequest.one_health_msg;
    invoice = CheckPromotion(invoice, promotionList);
    return invoice;
  } catch (ex) {
    console.log(ex);
    return false;
  }
};

function checkTypePromotion(promotion, invoice, promotionType) {
  console.log('promotion test', promotion.serviceType, promotionType);
  if (promotion.serviceType == 'allService' && (promotion.payment == invoice.payment || promotion.payment == 'all')) {
    return true;
  }

  if (promotion.serviceType == promotionType && (promotion.payment == invoice.payment || promotion.payment == 'all'))
    if (promotionType != 'service') {
      return true;
    } else {
      if (promotion.serviceId && invoice.service && promotion.serviceId.toString() == invoice.service.toString()) {
        console.log(' service ', promotion.serviceId);
        return true;
      }
    }

  return false;
}

var CheckPromotion = function(invoice, promotionList) {
  /*
        'prescription',
        'paraclinical',
        'service',
        'promotion', 
        'call_his', 
        'chat',
        'appointment',
        'refund',
        'napas',
        'one_pay',
        'top-up',
        'oh_card'
    */
  //console.log("invoice ",invoice,promotionList)
  if (!invoice && !promotionList) return false;

  function discount(invoice, promotionType, promotionList) {
    var i = 0;
    var promotion;
    var currentDate = new Date();

    //console.log("promotionList ============", promotionList);
    while (promotionList && promotionList.length > i) {
      if (promotionList[i]) {
        //console.log("promotionList i  ", i, promotionList[i]);
        var expire = new Date(promotionList[i].exchangeExpire);
        //console.log("current date  ", currentDate);
        //console.log("expire date  ", expire)
        if (currentDate <= expire) {
          //console.log("i ", i, " promotionList[i] ", promotionList[i].serviceType)
          if (promotionList[i].targetType == 'all') {
            if (checkTypePromotion(promotionList[i], invoice, promotionType)) {
              promotion = promotionList[i];
              break;
            }
          } else {
            //console.log("special : invoice.phone",invoice.phone)
            var checkGroup = false;
            if (promotionList[i].userGroups && promotionList[i].userGroups.length > 0) checkGroup = true;
            if (promotionList[i].targets.indexOf(invoice.phone) > -1 || checkGroup) {
              if (checkTypePromotion(promotionList[i], invoice, promotionType)) {
                promotion = promotionList[i];
                break;
              }
            }
          }
        }
      }
      i++;
    }

    if (promotion && promotion.discountType && promotion.exchangeStatus == 'new') {
      invoice.isDiscount = true;
      invoice.promotionCode = promotion.promotionCodes;
      invoice.exchangeId = promotion.exchangeId;
      invoice.discountType = promotion.discountType;
      invoice.usePromotion = promotion;
      console.log('invoice.usePromotion ', invoice.usePromotion);
      console.log('promotion, invoice payment', promotion.payment, invoice.payment);
      console.log('promotion == ', promotion);
      if (promotion.payment == invoice.payment || promotion.payment == 'all') {
        var discountMoneyValue = 0,
          discountCreditValue = 0;
        if (promotion.discountType == 'percent') {
          discountMoneyValue = (invoice.originMoney * promotion.discount) / 100;
          discountCreditValue = (invoice.originCredit * promotion.discount) / 100;
        } else {
          discountMoneyValue = promotion.discount;
          discountCreditValue = promotion.discount;
        }

        // console.log("discountCreditValue", discountCreditValue)
        // console.log("discountMoneyValue", discountMoneyValue)
        invoice.discountMoney = discountMoneyValue;
        invoice.discountCredit = discountCreditValue;
        invoice.promotion = promotion._id;
        invoice.promotion = promotion._id;
        invoice.totalMoney = invoice.originMoney - discountMoneyValue;
        invoice.totalCredit = invoice.originCredit - discountCreditValue;
        if (invoice.totalMoney < 0) invoice.totalMoney = 0;

        if (invoice.totalCredit < 0) invoice.totalCredit = 0;
      }
    }

    //console.log("ket qua ", invoice)
    return invoice;
  }

  var promotionType = null;
  //console.log("invoice.checkPromotion ", invoice.checkPromotion);
  if (!invoice.checkPromotion)
    switch (invoice.invoiceType) {
      case 'prescription':
        promotionType = 'prescription';
        invoice = discount(invoice, promotionType, promotionList);
        break;
      case 'paraclinical':
        promotionType = 'paraclinical';
        invoice = discount(invoice, promotionType, promotionList);
        break;
      case 'call_his':
        promotionType = 'video';
        invoice = discount(invoice, promotionType, promotionList);
        break;
      case 'chat':
        promotionType = 'chat';
        invoice = discount(invoice, promotionType, promotionList);
        break;
      case 'appointment':
        promotionType = 'appointment';
        invoice = discount(invoice, promotionType, promotionList);
        break;
      case 'service':
        promotionType = 'service';
        invoice = discount(invoice, promotionType, promotionList);
        break;
    }

  return invoice;
};

var UpdateExchage = function(exchangeId, invoiceId) {
  return new Promise(function(resolve, reject) {
    var InvoiceModel = require('../models/invoice');
    var UserModel = require('../models/user');
    try {
      var url = Config.url_server + '/api/exchange/promotion/update-status/' + exchangeId;
      InvoiceModel.Model.findById(invoiceId)
        .then(function(invoice) {
          if (!invoice || !invoice.user) {
            console.log('invoice throw ', invoice);
            throw new Error('invoice invalid');
            return;
          }

          UserModel.Model.findById(invoice.user)
            .then(function(user) {
              if (!user) {
                throw new Error('User not found');
                return;
              }

              var optRequest = {
                method: 'PUT',
                url: url,
                body: {
                  one_health_msg: {}
                },
                headers: {
                  oh_token: user.token
                },
                json: true
              };

              console.log('request /api/exchange/promotion/update-status/');
              Helper.RequestPromise(optRequest)
                .then(function(result) {
                  resolve(result);
                })
                .catch(function(err) {
                  throw err;
                });
            })
            .catch(function(err) {
              throw err;
            });
        })
        .catch(function(err) {
          throw err;
        });
    } catch (ex) {
      console.log(ex);
      reject(ex);
    }
  });
};

var PaymentInvoice = function(invoiceId) {
  var Transaction = require('../helper/transaction');
  return Transaction.PaymentInvoice(invoiceId);
  // return new Promise(function(resolve, reject) {
  //   try {
  //     Transaction.PaymentInvoice(invoiceId).then(function(result) {
  //       if (!result) {
  //         throw new Error("Payment fail");
  //         return reject()
  //       }

  //       resolve(result);
  //     });
  //   } catch (ex) {
  //     console.log(ex);
  //     reject(ex);
  //   }
  // });
};

var DataSendNoti = function(invoice) {
  var dataReturn = {
    title: '',
    body: '',
    extra: ''
  };
  console.log('[sendNoti]', invoice);
  var notification_message = Object.assign(global.notification_message);
  switch (invoice.invoiceType) {
    case 'refund_call_video_schedule': {
      if (invoice.cashType == 'in') {
        let data = notification_message.call_video_schedule_in;
        dataReturn.title = data.title;
        dataReturn.body = data.body.replace('@credit@', formatCurrency(invoice.totalCredit, formatCurrencyOps));
        dataReturn.type = 1006;
        dataReturn.extra = {
          invoiceId: invoice._id,
          badge: '1',
          examId: invoice.book_online_exam || null
        };
      }
      break;
    }
    case 'call_video_schedule': {
      if (invoice.cashType == 'out') {
        let data = notification_message.call_video_schedule_out;
        dataReturn.title = data.title;
        dataReturn.body = data.body.replace('@credit@', formatCurrency(invoice.totalCredit, formatCurrencyOps));
        dataReturn.type = 1006;
        dataReturn.extra = {
          invoiceId: invoice._id,
          badge: '1',
          examId: invoice.book_online_exam || null
        };
      } else if (invoice.cashType == 'in') {
        let data = notification_message.call_video_schedule_in;
        dataReturn.title = data.title;
        dataReturn.body = data.body.replace('@credit@', formatCurrency(invoice.totalCredit, formatCurrencyOps));
        dataReturn.type = 1006;
        dataReturn.extra = {
          invoiceId: invoice._id,
          badge: '1',
          examId: invoice.book_online_exam || null
        };
      }
      break;
    }
    case 'his_thanhtoan_xuatvien': {
      if (invoice.cashType == 'out') {
        let data = notification_message.his_thanhtoan_xuatvien_out;
        dataReturn.title = data.title;
        dataReturn.body = data.body.replace('@credit@', formatCurrency(invoice.totalCredit, formatCurrencyOps));
        dataReturn.type = 1005;
        dataReturn.extra = {
          invoiceId: invoice._id,
          badge: '1'
        };
      } else if (invoice.cashType == 'in') {
        let data = notification_message.his_thanhtoan_xuatvien_in;
        dataReturn.title = data.title;
        dataReturn.body = data.body.replace('@credit@', formatCurrency(invoice.totalCredit, formatCurrencyOps));
        dataReturn.type = 1005;
        dataReturn.extra = {
          invoiceId: invoice._id,
          badge: '1'
        };
      }
      break;
    }
    case 'refund_his_thanhtoan_xuatvien': {
      if (invoice.cashType == 'out') {
        let data = notification_message.refund_his_thanhtoan_xuatvien_out;
        dataReturn.title = data.title;
        dataReturn.body = data.body.replace('@credit@', formatCurrency(invoice.totalCredit, formatCurrencyOps));
        dataReturn.type = 1005;
        dataReturn.extra = {
          invoiceId: invoice._id,
          badge: '1'
        };
      } else if (invoice.cashType == 'in') {
        let data = notification_message.refund_his_thanhtoan_xuatvien_in;
        dataReturn.title = data.title;
        dataReturn.body = data.body.replace('@credit@', formatCurrency(invoice.totalCredit, formatCurrencyOps));
        dataReturn.type = 1005;
        dataReturn.extra = {
          invoiceId: invoice._id,
          badge: '1'
        };
      }
      break;
    }
    case 'his_thuho_ngoaitru': {
      if (invoice.cashType == 'out') {
        var data = notification_message.his_thuho_ngoaitru;
        dataReturn.title = data.title;
        dataReturn.body = data.body.replace('@credit@', formatCurrency(invoice.totalCredit, formatCurrencyOps));
        dataReturn.type = 1001;
        dataReturn.extra = {
          invoiceId: invoice._id,
          badge: '1'
        };
      } else if (invoice.cashType == 'in') {
        var data = notification_message.refund_his_thuho_ngoaitru;
        dataReturn.title = data.title;
        dataReturn.body = data.body.replace('@credit@', formatCurrency(invoice.totalCredit, formatCurrencyOps));
        dataReturn.type = 1001;
        dataReturn.extra = {
          invoiceId: invoice._id,
          badge: '1'
        };
      }
      break;
    }
    case 'refund_his_thuho_ngoaitru': {
      if (invoice.cashType == 'in') {
        var data = notification_message.refund_his_thuho_ngoaitru;
        dataReturn.title = data.title;
        dataReturn.body = data.body.replace('@credit@', formatCurrency(invoice.totalCredit, formatCurrencyOps));
        dataReturn.type = 1001;
        dataReturn.extra = {
          invoiceId: invoice._id,
          badge: '1'
        };
      }
      break;
    }
    case 'his_tamung_noitru': {
      if (invoice.cashType == 'out') {
        var data = notification_message.his_tamung_noitru;
        dataReturn.title = data.title;
        dataReturn.body = data.body.replace('@credit@', formatCurrency(invoice.totalCredit, formatCurrencyOps));
        dataReturn.type = 1002;
        dataReturn.extra = {
          invoiceId: invoice._id,
          badge: '1'
        };
      } else if (invoice.cashType == 'in') {
        var data = notification_message.refund_his_tamung_noitru;
        dataReturn.title = data.title;
        dataReturn.body = data.body.replace('@credit@', formatCurrency(invoice.totalCredit, formatCurrencyOps));
        dataReturn.type = 1002;
        dataReturn.extra = {
          invoiceId: invoice._id,
          badge: '1'
        };
      }
      break;
    }
    case 'refund_his_tamung_noitru': {
      if (invoice.cashType == 'in') {
        var data = notification_message.refund_his_tamung_noitru;
        dataReturn.title = data.title;
        dataReturn.body = data.body.replace('@credit@', formatCurrency(invoice.totalCredit, formatCurrencyOps));
        dataReturn.type = 1002;
        dataReturn.extra = {
          invoiceId: invoice._id,
          badge: '1'
        };
      }
      break;
    }
    case 'his_thuho_toathuoc': {
      if (invoice.cashType == 'out') {
        var data = notification_message.his_thuho_toathuoc;
        dataReturn.title = data.title;
        dataReturn.body = data.body.replace('@credit@', formatCurrency(invoice.totalCredit, formatCurrencyOps));
        dataReturn.type = 1004;
        dataReturn.extra = {
          invoiceId: invoice._id,
          badge: '1'
        };
      } else if (invoice.cashType == 'in') {
        var data = notification_message.refund_his_thuho_toathuoc;
        dataReturn.title = data.title;
        dataReturn.body = data.body.replace('@credit@', formatCurrency(invoice.totalCredit, formatCurrencyOps));
        dataReturn.type = 1004;
        dataReturn.extra = {
          invoiceId: invoice._id,
          badge: '1'
        };
      }
      break;
    }
    case 'refund_his_thuho_toathuoc': {
      if (invoice.cashType == 'in') {
        var data = notification_message.refund_his_thuho_toathuoc;
        dataReturn.title = data.title;
        dataReturn.body = data.body.replace('@credit@', formatCurrency(invoice.totalCredit, formatCurrencyOps));
        dataReturn.type = 1004;
        dataReturn.extra = {
          invoiceId: invoice._id,
          badge: '1'
        };
      }
      break;
    }
    case 'refund_from_his': {
      if (invoice.cashType == 'out') {
        var data = notification_message.refund_from_his;
        dataReturn.title = data.title;
        dataReturn.body = data.body.replace('@credit@', formatCurrency(invoice.totalCredit, formatCurrencyOps));
        dataReturn.type = 1003;
        dataReturn.extra = {
          invoiceId: invoice._id,
          badge: '1'
        };
      } else if (invoice.cashType == 'in') {
        var data = notification_message.refund_from_his;
        dataReturn.title = data.title;
        dataReturn.body = data.body.replace('@credit@', formatCurrency(invoice.totalCredit, formatCurrencyOps));
        dataReturn.type = 1003;
        dataReturn.extra = {
          invoiceId: invoice._id,
          badge: '1'
        };
      }
      break;
    }
    case 'refund_sale_prescription': {
      var data = notification_message.refund_prescription;
      dataReturn.title = data.title;
      dataReturn.body = data.body.replace('@credit@', formatCurrency(invoice.totalCredit, formatCurrencyOps));
      dataReturn.type = 700;
      dataReturn.extra = {
        presID: invoice.sale_prescription,
        badge: '1'
      };
      break;
    }
    case 'sale_prescription': {
      if (invoice.cashType == 'out') {
        var data = notification_message.prescription_pay;
        dataReturn.title = data.title;
        dataReturn.body = data.body.replace('@credit@', formatCurrency(invoice.totalCredit, formatCurrencyOps));
        dataReturn.type = 700;
        dataReturn.extra = {
          presID: invoice.sale_prescription,
          badge: '1'
        };
      } else if (invoice.cashType == 'in') {
        // Not used
      }
      break;
    }
    case 'prescription':
      if (invoice.cashType == 'out') {
        var data = notification_message.prescription_pay;
        dataReturn.title = data.title;
        dataReturn.body = data.body.replace('@credit@', formatCurrency(invoice.totalCredit, formatCurrencyOps));;
        dataReturn.type = 13;
        dataReturn.extra = {
          invoiceId: invoice._id,
          prescription: invoice.prescription
        };
      } else if (invoice.cashType == 'in') {
        // Not used
      }
      break;
    case 'appointment':
      if (invoice.cashType == 'out') {
      } else if (invoice.cashType == 'in') {
        var data = notification_message.success_appointment;
        dataReturn.title = data.title;
        dataReturn.body = data.body.replace('@credit@', formatCurrency(invoice.totalCredit, formatCurrencyOps));
        dataReturn.type = 26;
        dataReturn.extra = {
          invoiceId: invoice._id,
          appointment: {
            id: invoice.appointment
          }
        };
      }
      break;
    case 'paraclinical':
      if (invoice.cashType == 'out') {
        var data = notification_message.paraclinical_pay;
        dataReturn.title = data.title;
        dataReturn.body = data.body;
        dataReturn.type = 14;
      } else if (invoice.cashType == 'in') {
      }
      break;
    case 'service':
      if (invoice.cashType == 'out') {
        var data = notification_message.order_pay;
        dataReturn.title = data.title;
        dataReturn.body = data.body.replace('@credit@', formatCurrency(invoice.totalCredit, formatCurrencyOps));
        dataReturn.type = 30;
        dataReturn.extra = {
          invoiceId: invoice._id,
          order: invoice.order
        };
      } else if (invoice.cashType == 'in') {
        // Not used
      }
      break;
    case 'refund_presctiption':
      if (invoice.cashType == 'in') {
        var data = notification_message.refund;
        dataReturn.title = data.title;
        dataReturn.body = data.body.replace('@credit@', formatCurrency(invoice.totalCredit, formatCurrencyOps));
        dataReturn.body = dataReturn.body.replace('@reason@', 'Nhà thuốc hủy');
        dataReturn.type = 37;
        dataReturn.extra = {
          invoiceId: invoice._id,
          prescription: {
            id: invoice.prescription
          }
        };
      }
      break;
    case 'refund_appointment':
      if (invoice.cashType == 'in') {
        var data = notification_message.refund;
        dataReturn.title = data.title;
        dataReturn.body = data.body.replace('@credit@', formatCurrency(invoice.totalCredit, formatCurrencyOps));
        dataReturn.body = dataReturn.body.replace('@reason@', 'Hủy Lịch hẹn');
        dataReturn.type = 27;
        dataReturn.extra = {
          invoiceId: invoice._id,
          appointment: {
            id: invoice.appointment
          }
        };
      }
      break;
    case 'refund_paraclinical':
      if (invoice.cashType == 'in') {
        var data = notification_message.refund;
        dataReturn.title = data.title;
        dataReturn.body = data.body.replace('@credit@', formatCurrency(invoice.totalCredit, formatCurrencyOps));
        dataReturn.type = 27;
        dataReturn.body = dataReturn.body.replace('@reason@', 'Hủy cận lâm sàn');
      }
      break;
    case 'refund_service':
      if (invoice.cashType == 'in') {
        var data = notification_message.refund;
        dataReturn.title = data.title;
        dataReturn.body = data.body.replace('@credit@', formatCurrency(invoice.totalCredit, formatCurrencyOps));
        dataReturn.body = dataReturn.body.replace('@reason@', 'Hủy dịch vụ sức khỏe.');
        dataReturn.type = 27;
        dataReturn.extra = {
          invoiceId: invoice._id,
          order: invoice.order
        };
      }
      break;
    case 'napas':
      if (invoice.cashType == 'in') {
        data = notification_message.cash_in_napas;
        dataReturn.title = data.title;
        dataReturn.body =
          data.body.indexOf('@value@') > -1
            ? data.body.toString().replace('@value@', formatCurrency(invoice.totalCredit, formatCurrencyOps))
            : data.body;
        dataReturn.type = 6;
        dataReturn.extra = {
          invoiceId: invoice._id
        };
      }
      break;
    case 'epay_bank':
      if (invoice.cashType == 'in') {
        data = notification_message.cash_in_napas;
        dataReturn.title = data.title;
        dataReturn.body =
          data.body.indexOf('@value@') > -1
            ? data.body.toString().replace('@value@', formatCurrency(invoice.totalCredit, formatCurrencyOps))
            : data.body;
        dataReturn.type = 6;
        dataReturn.extra = {
          invoiceId: invoice._id
        };
      }
      break;
    case 'onepay_atm':
    case 'onepay_visa':
    case 'nganluong':
      if (invoice.cashType == 'in') {
        data = notification_message.cash_in_napas;
        dataReturn.title = data.title;
        dataReturn.body =
          data.body.indexOf('@value@') > -1
            ? data.body.toString().replace('@value@', formatCurrency(invoice.totalCredit, formatCurrencyOps))
            : data.body;
        dataReturn.type = 6;
        dataReturn.extra = {
          invoiceId: invoice._id
        };
      }
      break;

    case 'one_pay':
      if (invoice.cashType == 'in') {
        var data = notification_message.cash_in_card;
        dataReturn.title = data.title;
        dataReturn.body =
          data.body.indexOf('@value@') > -1
            ? data.body.replace('@value@', formatCurrency(invoice.totalCredit, formatCurrencyOps))
            : data.body;
        dataReturn.type = 17;
        dataReturn.extra = {
          invoiceId: invoice._id
        };
      }
      break;
    case 'top-up':
      if (invoice.cashType == 'in') {
        data = notification_message.cash_in_card;
        dataReturn.title = data.title;
        dataReturn.body =
          data.body.indexOf('@value@') > -1
            ? data.body.toString().replace('@value@', formatCurrency(invoice.totalCredit, formatCurrencyOps))
            : data.body;
        dataReturn.extra = {
          invoiceId: invoice._id
        };
      }
      break;
    case 'oh_card':
      if (invoice.cashType == 'in') {
        data = notification_message.cash_in_card;
        dataReturn.title = data.title;
        dataReturn.body =
          data.body.indexOf('@value@') > -1
            ? data.body.toString().replace('@value@', formatCurrency(invoice.totalCredit, formatCurrencyOps))
            : data.body;
        dataReturn.type = 21;
        dataReturn.extra = {
          invoiceId: invoice._id
        };
      }
      break;
    case 'oh_foundation':
      // notification_message.donation ={
      //     title : 'Bạn vừa quyên góp thành công cho quỹ từ thiện',
      //     body : `Bạn đã quyên góp @value@ cho qũy từ thiện.`
      // }
      if (invoice.cashType == 'out') {
        data = notification_message.donation;
        dataReturn.title = data.title;
        dataReturn.body =
          data.body.indexOf('@value@') > -1
            ? data.body.toString().replace('@value@', formatCurrency(invoice.totalCredit, formatCurrencyOps))
            : data.body;
        dataReturn.type = 21;
        dataReturn.extra = {
          invoiceId: invoice._id
        };
      }
      break;
    case 'schedule_appointment':
      // notification_message.donation ={
      //     title : 'Bạn vừa quyên góp thành công cho quỹ từ thiện',
      //     body : `Bạn đã quyên góp @value@ cho qũy từ thiện.`
      // }
      if (invoice.cashType == 'out') {
        let data = notification_message.schedule_appointment;
        dataReturn.title = data.title;
        dataReturn.body =
          data.body.indexOf('@value@') > -1
            ? data.body.toString().replace('@value@', formatCurrency(invoice.totalCredit, formatCurrencyOps))
            : data.body;
        dataReturn.type = 1;
        dataReturn.extra = {
          invoiceId: invoice._id
        };
      }
      break;
    case 'refund_schedule_appointment':
      if (invoice.cashType == 'in') {
        var data = notification_message.refund_schedule_appointment;
        dataReturn.title = data.title;
        dataReturn.body = data.body.replace('@credit@', formatCurrency(invoice.totalCredit, formatCurrencyOps));
        dataReturn.body = dataReturn.body.replace('@reason@', 'Hủy đặt khám.');
        dataReturn.type = 1;
        dataReturn.extra = {
          invoiceId: invoice._id,
          order: invoice.schedule_appointment_id
        };
      }
      break;
    case 'lixi':
      {
        if (invoice.cashType == 'out') {
          data = notification_message.lixi;
          dataReturn.title = 'Lì xì Tết';
          dataReturn.body = 'Bạn đã thực hiện lì xì thành công';
          // dataReturn.body =
          //   data.body.indexOf("@value@") > -1
          //     ? data.body
          //         .toString()
          //         .replace(
          //           "@value@",
          //           formatCurrency(invoice.totalCredit, formatCurrencyOps)
          //         )
          //     : data.body;
          dataReturn.type = 1;
          dataReturn.extra = {
            invoiceId: invoice._id
          };
        } else if (invoice.cashType == 'in') {
          data = notification_message.lixi;
          dataReturn.title = 'Lì xì Tết';
          dataReturn.body = 'Bạn đã nhận được 1 lì xì';
          // dataReturn.body =
          //   data.body.indexOf("@value@") > -1
          //     ? data.body
          //         .toString()
          //         .replace(
          //           "@value@",
          //           formatCurrency(invoice.totalCredit, formatCurrencyOps)
          //         )
          //     : data.body;
          dataReturn.type = 1;
          dataReturn.extra = {
            invoiceId: invoice._id
          };
        }
      }
      break;
  }

  return dataReturn;
};

var SendNoti = function(invoiceId) {
  var InvoiceModel = require('../models/invoice');
  var FirebaseModel = require('../models/firebase_token');
  var PushNotification = require('../helper/push_notification');
  return new Promise(function(resolve, reject) {
    try {
      return InvoiceModel.Model.findById(invoiceId)
        .then(function(invoice) {
          if (!invoice) {
            throw new Error('invoice not found id ', invoiceId);
          }
          console.log('=====> invoice info', invoice);
          return FirebaseModel.Model.findOne({
            user: invoice.user
          })
            .then(function(firebaseToken) {
              if (!firebaseToken) {
                throw new Error('not found token user id ', invoice.user);
              }

              var dataSend = DataSendNoti(invoice);
              dataSend.os = firebaseToken.os;
              console.log('DataSendNoti ', dataSend);
              return PushNotification.SendNotificationWithPromise(dataSend, firebaseToken.token)
                .then(function(result) {
                  // console.error('[SendNoti_result]', JSON.stringify(result, null, 2));
                  if (!result) {
                    return reject(new Error('SendNotificationWithPromise result ', result));
                  }
                  console.log('====> SEND NOTI RESULT', result);
                  return resolve(result);
                })
                .catch(function(err) {
                  console.error('[SendNoti5]', err);
                  return reject(err);
                });
            })
            .catch(function(err) {
              console.log(err);
              reject(err);
            });
        })
        .catch(function(err) {
          reject(err);
        });
    } catch (ex) {
      reject(ex);
    }
  });
};

var SendNotiForLiXi = function(userId, dataSend) {
  var FirebaseModel = require('../models/firebase_token');
  var PushNotification = require('../helper/push_notification');
  return new Promise(function(resolve, reject) {
    try {
      FirebaseModel.Model.findOne({
        user: userId
      })
        .then(function(firebaseToken) {
          if (!firebaseToken) {
            throw new Error('not found token user id ', userId);
            return;
          }
          dataSend.os = firebaseToken.os;
          PushNotification.SendNotificationWithPromise(dataSend, firebaseToken.token)
            .then(function(result) {
              if (!result) {
                reject(new Error('SendNotificationWithPromise result ', result));
                return;
              }

              resolve(result);
            })
            .catch(function(err) {
              console.log(err);
              reject(err);
            });
        })
        .catch(function(err) {
          console.log(err);
          reject(err);
        });
    } catch (ex) {
      reject(ex);
    }
  });
};

var CheckPromotionForInvoice = function(invoiceId, opt) {
  // Model
  var InvoiceModel = require('../models/invoice');
  var UserModel = require('../models/user');
  opt = opt || {};
  return new Promise(function(resolve, reject) {
    try {
      InvoiceModel.Model.findById(invoiceId)
        .then(function(self) {
          var showAllStatus = false;
          if (opt.showAllStatus) {
            showAllStatus = true;
          }

          if (opt.payment) {
            self.payment = opt.payment;
          }

          console.log('self == ', self);
          if (self && (self.status == 'new' || showAllStatus)) {
            if (!self.checkPromotion) {
              var url = Config.url_server + '/api/exchange/users/' + self.user;
              console.log('self ', self);
              UserModel.Model.findById(self.user)
                .then(function(result) {
                  self.phone = result.username;
                  var opt = {
                    method: 'GET',
                    url: url,
                    json: true,
                    headers: {
                      oh_token: result.token
                    }
                  };

                  console.log('call check promotion', opt);
                  // Check promotion
                  Helper.RequestPromise(opt)
                    .then(function(res) {
                      //console.log(res)
                      var result = res.one_health_msg;
                      // Check condition
                      console.log(result);
                      var invoice = CheckPromotion(self, result);
                      //console.log("result 2 == ",invoice)
                      // Update
                      var updateCon = {
                        totalMoney: invoice.totalMoney,
                        totalCredit: invoice.totalCredit,
                        discountMoney: invoice.discountMoney || 0,
                        discountCredit: invoice.discountCredit || 0,
                        promotion: invoice.promotion,
                        checkPromotion: true,
                        promotionCode: invoice.promotionCode || ''
                      };

                      console.log('update Condition ....', updateCon);
                      if (invoice.isDiscount && !opt.notUpdateExchange) {
                        InvoiceModel.Model.findOneAndUpdate(
                          {
                            _id: self._id
                          },
                          {
                            $set: updateCon
                          },
                          {
                            new: true
                          }
                        )
                          .then(function(result) {
                            console.log('update');
                            console.log(result);
                            resolve(result);
                            UpdateExchage(invoice.exchangeId, self._id)
                              .then(function(result) {
                                console.log('Update exchange == ', result);
                              })
                              .catch(function(err) {
                                console.log(err);
                              });
                          })
                          .catch(function(err) {
                            throw err;
                          });
                      } else {
                        resolve(invoice);
                      }
                    })
                    .catch(function(error) {
                      console.log(error);
                      throw error;
                    });
                })
                .catch(function(err) {
                  throw err;
                });
            } else {
              resolve(self);
            }
          } else {
            throw new Error('invoice ' + invoiceId + ' not found !');
          }
        })
        .catch(function(err) {
          reject(err);
        });
    } catch (ex) {
      console.log(ex);
      reject(ex);
    }
  });
};

var CheckPromotionAndFindPromotionInfo = async function(invoiceId, payment, notUpdateExchange) {
  var UserModel = require('../models/user');
  var url = '';
  try {
    var invoice = await CheckPromotionForInvoice(invoiceId, {
      showAllStatus: true,
      payment: payment,
      notUpdateExchange: notUpdateExchange
    });
    if (!invoice) {
      console.log('Invoice not found id', invoiceId);
      return false;
    }

    invoice = JSON.parse(JSON.stringify(invoice));
    var user = await UserModel.Model.findById(invoice.user);
    if (invoice.promotion) {
      var promotionId = typeof invoice.promotion == 'object' ? invoice.promotion._id : invoice.promotion;
      console.log('promotionId === ', promotionId);
      var url = Config.url_server + '/api/exchange/users/' + invoice.user;
      var resPromotion = await Helper.RequestPromise({
        method: 'GET',
        url: url,
        headers: {
          oh_token: user.oh_token
        },
        params: {
          promotionid: promotionId
        },
        json: true
      });

      invoice.promotion = resPromotion;
    }

    return invoice;
  } catch (ex) {
    console.log(ex);
    return false;
  }
};

var CheckPromotionForInvoiceData = async function(invoice, promotionList) {
  if (!invoice || !invoice.user || !invoice.payment || !invoice.cashType || !invoice.invoiceType) {
    return false;
  }

  var UserModel = require('../models/user');
  if (!promotionList || promotionList.length == 0) {
    var user = await UserModel.Model.findById(invoice.user);
    invoice.phone = user.username;
    console.log('user ', user);
    if (!user) return false;
    var resAPI = await Helper.RequestPromise({
      url: Config.url_server + '/api/exchange/users/' + user._id,
      method: 'GET',
      headers: {
        oh_token: user.token
      },
      json: true
    });

    console.log('ResAPI ', resAPI);
    promotionList = resAPI.one_health_msg || [];
  }
  invoice = await CheckPromotion(invoice, promotionList);
  return invoice;
};

var GetPromotionList = async function(userId) {
  var UserModel = require('../models/user');
  var user = await UserModel.Model.findById(userId);
  console.log('user ', user);
  if (!user) return false;
  var resAPI = await Helper.RequestPromise({
    url: Config.url_server + '/api/exchange/users/' + user._id,
    method: 'GET',
    headers: {
      oh_token: user.token
    },
    json: true
  });

  console.log('ResAPI ', resAPI);
  var promotionList = resAPI.one_health_msg || [];
  return promotionList;
};

var CheckAccountEnougthPaymentInvoice = async function(invoice) {
  try {
    var AccountModel = require('../models/account');
    var InvoiceModel = require('../models/invoice');
    if (!invoice) return false;
    if (!invoice._id) {
      invoice = await InvoiceModel.Model.findOne({
        _id: invoice
      });
    }

    var user = invoice.user;
    var account = await AccountModel.Model.findOne({
      user: user
    });
    if (account.balance < invoice.totalCredit) {
      return false;
    }

    return true;
  } catch (ex) {
    console.log(ex);
    return false;
  }
};

module.exports = {
  CheckPromotionForInvoice: CheckPromotionForInvoice,
  CheckPromotion: CheckPromotion,
  CheckExistInvoiceAndCreate: async function(invoice) {
    // Model
    try {
      var InvoiceModel = require('../models/invoice');
      var findCon = {};
      var result = null;
      if (invoice._id) {
        findCon._id = invoice._id;
      } else {
        for (var key in invoice) {
          if (invoice.hasOwnProperty(k)) {
            findCon[k.toString()] = invoice[k];
          }
        }
      }
      // Find
      if (findCon) result = await InvoiceModel.Model.findOne(findCon);

      if (result) return result;
      // Not exist and create this
      result = await InvoiceModel.Model.create(invoice);

      return result;
    } catch (ex) {
      console.log(ex);
      return false;
    }
  },
  UpdateExchage: UpdateExchage,
  PaymentInvoice: PaymentInvoice,
  SendNoti: SendNoti,
  CheckPromotionAndFindPromotionInfo: CheckPromotionAndFindPromotionInfo,
  checkPromotionForHealthService: checkPromotionForHealthService,
  checkPromotionForSchedule: checkPromotionForSchedule,
  CheckPromotionForInvoiceData: CheckPromotionForInvoiceData,
  GetPromotionList: GetPromotionList,
  CheckAccountEnougthPaymentInvoice: CheckAccountEnougthPaymentInvoice,
  SendNotiForLiXi: SendNotiForLiXi,
  checkPromotionForHealthServiceOverride
};
