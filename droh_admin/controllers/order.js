/**
 * Created by Admin on 6/13/2017.
 */
var moment = require('moment');
var request = require('request');
var formatCurrency = require('format-currency');
var fs = require('fs');
var Helper = require('../helper/helper');
var logger = require('../helper/logger');
var Validator = require('../helper/validator');
var OrderModel = require('../models/order');
var UserModel = require('../models/user');
var HealthServiceModel = require('../models/health_service');
var AccountModel = require('../models/account');
var FirebaseModel = require('../models/firebase_token');
var InvoiceModel = require('../models/invoice');
var InvoiceItemModel = require('../models/invoice_item');
var ParaclinicalModel = require('../models/paraclinical');
var ProfileModel = require('../models/profile');
var ServiceModel = require('../models/service');
var SerialModel = require('../models/series_exam');
var ProfileController = require('../controllers/profile');
var SerialExamModel = require('../models/series_exam');
var ErrUtil = require('../error_code');
// Helper
var Config = require('../config/config.json');
var OHCardHelper = require('../helper/oh_card');
var Transaction = require('../helper/transaction');
var PushNotification = require('../helper/push_notification');
var LogDebug = require('../helper/log_debug');
var CustomError = require('../helper/custom_error');
var ConstantHelper = require('../helper/constantHelper');
// Service
var InvoiceService = require('../service/invoice');
var UserService = require('../service/user');
var Error = require('../helper/error');
var mongoose = require('mongoose');
var logModel = {
  funcName: '',
  fileName: 'order',
  type: 'controller'
};
var logObj = '';
var nconf = require('nconf');
nconf
  .argv()
  .env()
  .file({
    file: appRoot + '/config/config.json'
  });

var cosntApp = require('../constant');
var formatCurrencyOps = {
  minimumFractionDigits: cosntApp.CURRENCY
};

const LixiHistoryModel = require('../models/lixihistory');

function CreateInvoice(invoiceType, cashType, payment, money, credit, creator, userId) {
  var invoiceChat = new InvoiceModel.Model();
  invoiceChat.invoiceType = invoiceType;
  invoiceChat.cashType = cashType;
  invoiceChat.payment = payment;
  invoiceChat.creator = creator;
  invoiceChat.user = userId;
  invoiceChat.originMoney = invoiceChat.totalMoney = money;
  invoiceChat.originCredit = invoiceChat.totalCredit = credit;
  return invoiceChat;
}

var OrderController = {
  GetList: async function(req, res) {
    logModel.funcName = 'GetList';
    logObj = Helper.NewObjLogType(logModel);
    logger.info('GetList!!!', logObj);
    try {
      var query = req.query;
      var options = {};
      if (query) {
        if (query.page) {
          options.page = query.page;
        }

        if (query.status) {
          options.status = query.status;
        }

        if (query.user) {
          options.user = query.user;
        }

        if (query.service) {
          options.service = query.service;
        }

        if (query.from) {
          options.from = query.from;
        }

        if (query.to) {
          options.to = query.to;
        }

        if (query.search) {
          options.search = query.search;
        }

        if (query.phone) {
          options.phone = query.phone;
          var userFind = await UserModel.Model.findOne({
            username: query.phone
          });
          if (!userFind) return Helper.ResponseFormat(res, true, []);
          options.user = userFind._id;
        }

        if (query.patient_code) {
          options.patient_code = query.patient_code;
          var profiles = await ProfileModel.Model.find({
            'his_profile.patient_code': query.patient_code
          });
          options.list_profile = [];
          if (!profiles || profiles.length == 0) return Helper.ResponseFormat(res, true, []);

          profiles.forEach(item => {
            if (options.list_profile.indexOf(item._id) == -1) options.list_profile.push(item._id);
          });
        }

        if (query.limit) {
          options.limit = parseInt(query.limit);
        }

        if (query.serial_code) {
          options.serial_code = query.serial_code;
          var serial = await SerialExamModel.Model.findOne(
            {
              code: query.serial_code
            },
            {
              _id: 1
            }
          );
          if (!serial) return Helper.ResponseFormat(res, true, []);
          options.serial = serial._id;
        }

        if (query.order_status) options.order_status = query.order_status;

        if (query.category_type) options.category_type = query.category_type;

        if (query.source && query.source != '') {
          options.source = query.source;
        }

        if (query.drkhoa_code) {
          options.drkhoa_code = query.drkhoa_code;
          var profiles = await ProfileModel.Model.find({
            'drkhoa.patient_code': query.drkhoa_code
          });
          options.list_profile = [];
          if (!profiles || profiles.length == 0) return Helper.ResponseFormat(res, true, []);

          profiles.forEach(item => {
            if (options.list_profile.indexOf(item._id) == -1) options.list_profile.push(item._id);
          });
        }
      }

      OrderModel.GetList(function(err, result) {
        if (err) {
          Helper.ResponseFormat(res, false, {}, Error.GetError('002', 'problem with data'));
          return;
        }

        if (result) {
          result = JSON.parse(JSON.stringify(result));
          result.forEach((item, index) => {
            if (item.profile) {
              result[index].last_name = item.profile.last_name;
              result[index].first_name = item.profile.first_name;
            }
          });
        }

        Helper.ResponseFormat(res, true, result);
      }, options);
    } catch (ex) {
      Helper.ConsoleLog(ex);
      logger.error(ex, logObj);
      Helper.ResponseFormat(res, false, {}, Error.GetError('003', 'Unknown error'));
    }
  },
  FindOneByID: function(req, res) {
    logModel.funcName = 'FindOneByID';
    logObj = Helper.NewObjLogType(logModel);
    logger.info('FindOneByID!!!', logObj);
    try {
      var param = req.params;
      var options = {};
      if (!param || !param.id) {
        Helper.ResponseFormat(res, false, {}, Error.GetError('001', 'Request invalid format'));
        return;
      }

      OrderModel.FindOneByID(param.id, async function(err, result) {
        if (err) {
          Helper.ResponseFormat(res, false, {}, Error.GetError('002', 'problem with data'));
          return;
        }

        if (result.length > 0) {
          result = JSON.parse(JSON.stringify(result));
          var invoice = await InvoiceService.FindInvoiceById(result[0].invoice);
          result[0].invoice = invoice;
          if (
            result[0].categoryType == 'examination' ||
            result[0].categoryType == 'request_paraclinical' ||
            result[0].categoryType == 'out_hospital'
          ) {
            var invItems = await InvoiceItemModel.Model.find({
              invoice: invoice._id,
              status: {
                $ne: 'cancel'
              }
            });
            //console.log(" invoice.sub_invs ", invoice.sub_invs)
            var subInv = await InvoiceModel.Model.find({
              _id: {
                $in: invoice.sub_invs
              }
            });
            result[0].paraclinicals = await ParaclinicalModel.Model.find({
              _id: {
                $in: result[0].paraclinicals
              }
            });
            result[0].paraclinicals = JSON.parse(JSON.stringify(result[0].paraclinicals));
            //console.log("subInv =", subInv);
            subInv.forEach(inv => {
              var invItem = {
                paraclinical: inv.paraclinical,
                amount_origin: inv.originMoney,
                amount_discount: inv.discountMoney,
                amount_total: inv.totalCredit
              };
              invItems.push(invItem);
            });

            console.log('result[0].paraclinicals count  ', result[0].paraclinicals.length);
            var tempArr = JSON.parse(JSON.stringify(result[0].paraclinicals));
            result[0].paraclinicals.forEach((paraclinical, index) => {
              console.log('abc ==', paraclinical._id);
              if (invItems && invItems.length > 0) {
                var indexFind = invItems.map(item => item.paraclinical.toString()).indexOf(paraclinical._id.toString());
                console.log('indexFind ==', indexFind);
                if (indexFind > -1) {
                  console.log('index ==', index);
                  //result[0].paraclinicals[index].inv_item = invItems[indexFind];
                  tempArr[index].inv_item = invItems[indexFind];
                  //console.log("result[0].paraclinicals[index].inv_item ", result[0].paraclinicals[index].inv_item)
                }
              }

              if (paraclinical.paraclinical_status == 'cancel') {
                tempArr[index] = null;
                //result[0].paraclinicals.splice(index, 1)
              }
            });

            result[0].paraclinicals = tempArr.filter(item => (item ? true : false));
          }

          console.log('result[0].profile ', result[0].profile);
          if (result[0].profile)
            result[0].profile = await ProfileModel.Model.findOne({
              _id: result[0].profile
            });
          if (result[0].profile && (!result[0].profile.phone || result[0].profile.phone == 'false'))
            result[0].profile.phone = result[0].profile.phones[0];
          console.log('profile == ', result[0].profile);
        }

        Helper.ResponseFormat(res, true, result);
      });
    } catch (ex) {
      Helper.ConsoleLog(ex);
      logger.error(ex, logObj);
      Helper.ResponseFormat(res, false, {}, Error.GetError('003', 'Unknown error'));
    }
  },
  Create: function(req, res) {
    logModel.funcName = 'Create';
    logObj = Helper.NewObjLogType(logModel);
    logger.info('Create!!!', logObj);
    try {
      var body = Helper.RequestFormatBody(req);
      var data = body.one_health_msg;
      var valid = Validator.ValidCreateOrder(data);
      if (!valid.status) {
        Helper.ResponseFormat(res, false, {}, valid.error);
        return;
      }
      // Check user Exist;
      UserModel.GetOneByID(data.user, function(err, result) {
        if (err) {
          Helper.ResponseFormat(res, false, {}, Error.GetError('002', 'problem with data'));
          return;
        }

        if (result.length == 0) {
          Helper.ResponseFormat(res, false, {}, Error.GetError('004', 'ID invalid'));
          return;
        }

        var userInfo = result[0];
        // Check exist service
        if (data.categoryType === 'prescription') {
          UserService.GetProvinceDistrictWard(data.province, data.district, data.ward, function(err, result) {
            if (err) {
              Helper.ResponseFormat(res, false, {}, Error.GetError('002', 'problem with data'));
              return;
            }

            if (result.province) {
              data.province = result.province;
            }

            if (result.district) {
              data.district = result.district;
            }

            if (result.ward) {
              data.ward = result.ward;
            }

            OHCardHelper.GenCodeBySeq('order', 'seq', 'SV-', function(err, result) {
              if (err) {
                Helper.ResponseFormat(res, false, {}, Error.GetError('002', 'problem with data'));
                return;
              }

              if (!result || !result.code || !result.seq) {
                Helper.ResponseFormat(res, false, {}, Error.GetError('002', 'problem with data'));
                return;
              }

              var codeInfo = result;
              var amount = data.amount;
              // var money_per_credit = cash_info.money_per_credit;
              // var credit = Math.floor(amount / money_per_credit);
              var credit = data.amount;
              var discount = 0;
              var total_money = amount - Math.round(amount * discount);
              var total_credit = credit - Math.round(credit * discount);
              var newOrder = {
                user: userInfo._id,
                note: '',
                code: codeInfo.code,
                seq: codeInfo.seq,
                status: 1,
                amount,
                credit: credit,
                discount: discount,
                total_money: total_money,
                total_credit: total_credit,
                categoryType: data.categoryType
              };
              if (data.first_name) {
                newOrder.first_name = data.first_name;
              }

              if (data.last_name) {
                newOrder.last_name = data.last_name;
              }

              if (data.phone) {
                newOrder.phone = data.phone;
              }

              var location = {};
              if (data.address) {
                location.address = data.address || '';
              }

              if (data.province && data.province.province_id) {
                location.province = data.province;
              }

              if (data.district && data.district.district_id) {
                location.district = data.district;
              }

              if (data.ward && data.ward.ward_id) {
                location.ward = data.ward;
              }

              Helper.ConsoleLog(location);

              newOrder.location = location;
              // Create order with payment = 1 - default
              newOrder.payment_type = 1;
              OrderModel.Create(newOrder, function(err, result) {
                if (err) {
                  Helper.ResponseFormat(res, false, {}, Error.GetError('002', 'problem with data'));
                  return;
                }

                var createOrder = result;
                if (data.payment_type == 2) {
                  // Find Account
                  AccountModel.FindOneByUserID(userInfo._id, function(err, result) {
                    if (err) {
                      Helper.ResponseFormat(res, false, {}, Error.GetError('002', 'problem with data'));
                      return;
                    }

                    if (result.length == 0) {
                      Helper.ResponseFormat(res, false, {}, Error.GetError('A001', 'Account is not exsited'));
                      return;
                    }

                    var accountInfo = result[0];
                    if (accountInfo.balance < newOrder.total_credit) {
                      Helper.ResponseFormat(
                        res,
                        false,
                        {},
                        Error.GetError('A005', 'Account balance not enought to pay for service please cash in credit.')
                      );
                      return;
                    }

                    var currentDate = Helper.GetCurrentDate();
                    var years = currentDate.getFullYear();
                    var month = currentDate.getMonth() + 1;
                    var strMonth = month.toString();
                    if (strMonth.length < 2) {
                      strMonth = '0' + strMonth;
                    }

                    OHCardHelper.GenCodeBySeq(
                      'payment_his',
                      'seq',
                      'OR-OUT-' + years.toString() + strMonth + '-',
                      function(err, result) {
                        if (err) {
                          Helper.ConsoleLog(err);
                          return;
                        }

                        Helper.ConsoleLog(result);
                        var cash_out = {
                          seq: result.seq,
                          cash: {
                            type: 8,
                            order: createOrder._id
                          },
                          value: createOrder.total_credit
                        };

                        var tran_id = result.code;
                        Transaction.CashInOut(accountInfo._id, cash_out, 'out', tran_id, 1, function(err, result) {
                          if (err) {
                            Helper.ConsoleLog('Cash Out fail !!!');
                            Helper.ConsoleLog(err);
                            Helper.ResponseFormat(res, false, {}, Error.GetError('002', 'problem with data'));
                            return;
                          }

                          Helper.ConsoleLog(result);
                          if (!result) {
                            //Helper.ResponseFormat(res, false, Error.GetError("T002", "Transaction fail."));
                            Helper.ConsoleLog('Cash Out fail please check data !!!');
                            return;
                          }

                          Helper.ConsoleLog('Cash Out success !!!');
                          // Cash out success update payment type
                          OrderModel.UpdateByID(
                            {
                              _id: createOrder._id
                            },
                            {
                              payment_type: 2
                            },
                            function(err, result) {
                              if (err) {
                                Helper.ConsoleLog(err);
                                return;
                              }
                            }
                          );

                          // Send notification
                          FirebaseModel.FindOneByUser(userInfo._id, function(err, result) {
                            if (err) {
                              return;
                            }

                            if (result.length == 0) {
                              logger.info('token not found', logObj);
                              Helper.ConsoleLog('Token not found.');
                              return;
                            }

                            var firebaseInfo = result[0];
                            var notificationData = {
                              title: 'Thanh toán thành công',
                              body: 'Bạn vừa thanh toán thành công. tài khoản của bạn bị trừ @credit@ credit.'
                            };

                            if (notificationData) {
                              if (notificationData.order_pay) {
                                var order_pay = notificationData.order_pay;
                                notificationData.title = order_pay.title;
                                notificationData.body = order_pay.body;
                              }
                            }

                            if (notificationData.body.toString().indexOf('@credit@') > -1) {
                              notificationData.body = notificationData.body.replace('@credit@', total_credit);
                            }

                            notificationData.type = 30;
                            notificationData.extra = {
                              order: createOrder._id
                            };

                            notificationData.os = firebaseInfo.os;
                            PushNotification.SendNotification(notificationData, firebaseInfo.token, function(
                              err,
                              result
                            ) {
                              if (err) {
                                Helper.ConsoleLog(err);
                                return;
                              }

                              Helper.ConsoleLog(result);
                            });
                          });
                        });
                      }
                    );
                  });
                }
                console.log('=====>log1', result);
                OrderModel.Model.aggregate([
                  {
                    $match: {
                      _id: result._id
                    }
                  },
                  {
                    $lookup: {
                      from: 'invoices',
                      localField: 'invoice',
                      foreignField: '_id',
                      as: 'invoice'
                    }
                  },
                  {
                    $unwind: {
                      path: '$invoice',
                      preserveNullAndEmptyArrays: true
                    }
                  }
                ])
                  .then(finalResult => {
                    // console.log("=====>log2", finalResult);
                    // if(finalResult.length){
                    //   return Helper.ResponseFormat(res, true, finalResult[0]._doc);
                    // }
                    Helper.ResponseFormat(res, true, finalResult);
                  })
                  .catch(err => {
                    Helper.ResponseFormat(res, false, {}, Error.GetError('002', 'problem with data'));
                    return;
                  });
                // OrderModel.Model.findById(result._id)
                //   .populate("invoice")
                //   .then(finalResult => {
                //     console.log("=====>log2", finalResult);
                //     Helper.ResponseFormat(res, true, finalResult._doc);
                //   })
                //   .catch(err => {
                //     Helper.ResponseFormat(
                //       res,
                //       false,
                //       {},
                //       Error.GetError("002", "problem with data")
                //     );
                //     return;
                //   });
              });
            });
          });
        } else {
          HealthServiceModel.FindOneByID(data.service, function(err, result) {
            if (err) {
              Helper.ResponseFormat(res, false, {}, Error.GetError('002', 'problem with data'));
              return;
            }

            if (result.length == 0) {
              Helper.ResponseFormat(res, false, {}, Error.GetError('004', 'ID invalid'));
              return;
            }

            var serviceInfo = result[0];
            /* 
                          var currentDate = Helper.GetCurrentDate();
                          if (currentDate < serviceInfo.active_time || currentDate > serviceInfo.expire_time){
                              Helper.ResponseFormat(res,false,{},Error.GetError("HS001","Service is not active"));
                              return;
                          }
                      */
            // check province,district, ward.
            UserService.GetProvinceDistrictWard(data.province, data.district, data.ward, function(err, result) {
              if (err) {
                Helper.ResponseFormat(res, false, {}, Error.GetError('002', 'problem with data'));
                return;
              }

              if (result.province) {
                data.province = result.province;
              }

              if (result.district) {
                data.district = result.district;
              }

              if (result.ward) {
                data.ward = result.ward;
              }

              OHCardHelper.GenCodeBySeq('order', 'seq', 'SV-', function(err, result) {
                if (err) {
                  Helper.ResponseFormat(res, false, {}, Error.GetError('002', 'problem with data'));
                  return;
                }

                if (!result || !result.code || !result.seq) {
                  Helper.ResponseFormat(res, false, {}, Error.GetError('002', 'problem with data'));
                  return;
                }

                var codeInfo = result;
                var amount = serviceInfo.price;
                var money_per_credit = cash_info.money_per_credit;
                var credit = Math.floor(amount / money_per_credit);
                var discount = 0;
                var total_money = amount - Math.round(amount * discount);
                var total_credit = credit - Math.round(credit * discount);
                var newOrder = {
                  user: userInfo._id,
                  service: serviceInfo._id,
                  note: '',
                  code: codeInfo.code,
                  seq: codeInfo.seq,
                  status: 1,
                  amount: amount,
                  credit: credit,
                  discount: discount,
                  total_money: total_money,
                  total_credit: total_credit
                };
                if (data.first_name) {
                  newOrder.first_name = data.first_name;
                }

                if (data.last_name) {
                  newOrder.last_name = data.last_name;
                }

                if (data.phone) {
                  newOrder.phone = data.phone;
                }

                var location = {};
                if (data.address) {
                  location.address = data.address;
                }

                if (data.province && data.province.province_id) {
                  location.province = data.province;
                }

                if (data.district && data.district.district_id) {
                  location.district = data.district;
                }

                if (data.ward && data.ward.ward_id) {
                  location.ward = data.ward;
                }

                Helper.ConsoleLog(location);

                newOrder.location = location;
                // Create order with payment = 1 - default
                newOrder.payment_type = 1;
                OrderModel.Create(newOrder, function(err, result) {
                  if (err) {
                    Helper.ResponseFormat(res, false, {}, Error.GetError('002', 'problem with data'));
                    return;
                  }

                  var createOrder = result;
                  if (data.payment_type == 2) {
                    // Find Account
                    AccountModel.FindOneByUserID(userInfo._id, function(err, result) {
                      if (err) {
                        Helper.ResponseFormat(res, false, {}, Error.GetError('002', 'problem with data'));
                        return;
                      }

                      if (result.length == 0) {
                        Helper.ResponseFormat(res, false, {}, Error.GetError('A001', 'Account is not exsited'));
                        return;
                      }

                      var accountInfo = result[0];
                      if (accountInfo.balance < newOrder.total_credit) {
                        Helper.ResponseFormat(
                          res,
                          false,
                          {},
                          Error.GetError(
                            'A005',
                            'Account balance not enought to pay for service please cash in credit.'
                          )
                        );
                        return;
                      }

                      var currentDate = Helper.GetCurrentDate();
                      var years = currentDate.getFullYear();
                      var month = currentDate.getMonth() + 1;
                      var strMonth = month.toString();
                      if (strMonth.length < 2) {
                        strMonth = '0' + strMonth;
                      }

                      OHCardHelper.GenCodeBySeq(
                        'payment_his',
                        'seq',
                        'OR-OUT-' + years.toString() + strMonth + '-',
                        function(err, result) {
                          if (err) {
                            Helper.ConsoleLog(err);
                            return;
                          }

                          Helper.ConsoleLog(result);
                          var cash_out = {
                            seq: result.seq,
                            cash: {
                              type: 8,
                              order: createOrder._id
                            },
                            value: createOrder.total_credit
                          };

                          var tran_id = result.code;
                          Transaction.CashInOut(accountInfo._id, cash_out, 'out', tran_id, 1, function(err, result) {
                            if (err) {
                              Helper.ConsoleLog('Cash Out fail !!!');
                              Helper.ConsoleLog(err);
                              Helper.ResponseFormat(res, false, {}, Error.GetError('002', 'problem with data'));
                              return;
                            }

                            Helper.ConsoleLog(result);
                            if (!result) {
                              //Helper.ResponseFormat(res, false, Error.GetError("T002", "Transaction fail."));
                              Helper.ConsoleLog('Cash Out fail please check data !!!');
                              return;
                            }

                            Helper.ConsoleLog('Cash Out success !!!');
                            // Cash out success update payment type
                            OrderModel.UpdateByID(
                              {
                                _id: createOrder._id
                              },
                              {
                                payment_type: 2
                              },
                              function(err, result) {
                                if (err) {
                                  Helper.ConsoleLog(err);
                                  return;
                                }
                              }
                            );

                            // Send notification
                            FirebaseModel.FindOneByUser(userInfo._id, function(err, result) {
                              if (err) {
                                return;
                              }

                              if (result.length == 0) {
                                logger.info('token not found', logObj);
                                Helper.ConsoleLog('Token not found.');
                                return;
                              }

                              var firebaseInfo = result[0];
                              var notificationData = {
                                title: 'Thanh toán thành công',
                                body: 'Bạn vừa thanh toán thành công. tài khoản của bạn bị trừ @credit@ credit.'
                              };

                              if (notificationData) {
                                if (notificationData.order_pay) {
                                  var order_pay = notificationData.order_pay;
                                  notificationData.title = order_pay.title;
                                  notificationData.body = order_pay.body;
                                }
                              }

                              if (notificationData.body.toString().indexOf('@credit@') > -1) {
                                notificationData.body = notificationData.body.replace('@credit@', total_credit);
                              }

                              notificationData.type = 30;
                              notificationData.extra = {
                                order: createOrder._id
                              };

                              notificationData.os = firebaseInfo.os;
                              PushNotification.SendNotification(notificationData, firebaseInfo.token, function(
                                err,
                                result
                              ) {
                                if (err) {
                                  Helper.ConsoleLog(err);
                                  return;
                                }

                                Helper.ConsoleLog(result);
                              });
                            });
                          });
                        }
                      );
                    });
                  }

                  Helper.ResponseFormat(res, true, {
                    _id: result._id
                  });
                });
              });
            });
          });
        }
      });
    } catch (ex) {
      Helper.ConsoleLog(ex);
      logger.error(ex, logObj);
      Helper.ResponseFormat(res, false, {}, Error.GetError('003', 'Unknown error'));
    }
  },
  PatientUpdate: function(req, res) {
    logModel.funcName = 'PatientUpdate';
    logObj = Helper.NewObjLogType(logModel);
    logger.info('PatientUpdate!!!', logObj);
    try {
      var param = req.params;
      if (!param || !param.id) {
        Helper.ResponseFormat(res, false, {}, Error.GetError('001', 'Request invalid format'));
        return;
      }
      var body = Helper.RequestFormatBody(req);
      var data = body.one_health_msg;
      var valid = Validator.ValidUpdateOrderByPatient(data);
      if (!valid.status) {
        Helper.ResponseFormat(res, false, {}, valid.error);
        return;
      }

      var updateInfo = {};
      if (data.status) {
        if (data.status != 3) {
          Helper.ResponseFormat(res, false, {}, Error.GetError('Q010', 'Status invalid'));
          return;
        }

        updateInfo.status = data.status;
      }

      if (data.first_name) {
        updateInfo.first_name = data.first_name;
      }

      if (data.last_name) {
        updateInfo.last_name = data.last_name;
      }

      if (data.address) {
        updateInfo['location.address'] = data.address;
      }

      // Check valid Order
      OrderModel.FindOneByID(data.order, function(err, result) {
        if (err) {
          Helper.ResponseFormat(res, false, {}, Error.GetError('002', 'problem with data'));
          return;
        }

        if (result.length == 0) {
          Helper.ResponseFormat(res, false, {}, Error.GetError('004', 'ID invalid'));
          return;
        }

        var orderInfo = result[0];
        if (data.status == orderInfo.status) {
          Helper.ResponseFormat(res, false, {}, Error.GetError('Q010', 'Status invalid'));
          return;
        }

        if (orderInfo.user._id != param.id) {
          Helper.ResponseFormat(res, false, {}, Error.GetError('U011', 'User invalid please check id again'));
          return;
        }

        Helper.ConsoleLog(updateInfo);
        Helper.ConsoleLog(data.order);
        OrderModel.UpdateByID(data.order, updateInfo, function(err, result) {
          if (err) {
            Helper.ResponseFormat(res, false, {}, Error.GetError('002', 'problem with data'));
            return;
          }

          Helper.ResponseFormat(res, true, result);
          Helper.ConsoleLog(orderInfo.payment_type);
          if (data.status && data.status == 3 && orderInfo.payment_type == 2) {
            // Find Account
            AccountModel.FindOneByUserID(param.id, function(err, result) {
              if (err) {
                Helper.ResponseFormat(res, false, {}, Error.GetError('002', 'problem with data'));
                return;
              }

              if (result.length == 0) {
                Helper.ResponseFormat(res, false, {}, Error.GetError('A001', 'Account is not exsited'));
                return;
              }

              var accountPatient = result[0];
              var credit_refund = orderInfo.total_credit;
              var default_rate = 1;
              credit_refund = Math.floor(credit_refund * default_rate);
              var cash = {
                seq: result.seq,
                cash: {
                  type: 9,
                  description: 'Cancel Order.',
                  order: orderInfo._id
                },
                value: credit_refund
              };

              Transaction.CashInOutAutoGenTransactionID(accountPatient._id, cash, 'in', 1, 'OR-IN', function(
                err,
                result
              ) {
                if (err) {
                  Helper.ConsoleLog(err);
                  return;
                }

                if (!result) {
                  Helper.ConsoleLog('Refund transaction fail');
                  logger.error('Refund transaction fail');
                  return;
                }

                Helper.ConsoleLog('Refund transaction success');
                logger.error('Refund transaction success');
                // Send notification to patient;
                FirebaseModel.FindOneByUser(param.id, function(err, result) {
                  if (err) {
                    logger.error(err, logObj);
                    Helper.ConsoleLog(err);
                    return;
                  }

                  if (result.length == 0) {
                    logger.error('Token not found.', logObj);
                    Helper.ConsoleLog('Token not found.');
                    return;
                  }

                  var tokenInfo = result[0];
                  var noficationInfo = {
                    title: 'Gữi lại số tiền đã thanh toán',
                    body: 'Bạn đã dược gữi lại ' + credit_refund + 'credit' + 'lí do:' + 'Hủy gói khám.'
                  };

                  if (notification_message && notification_message.refund) {
                    var dataNoti = notification_message.refund;
                    noficationInfo.title = dataNoti.title;
                    noficationInfo.body = dataNoti.body.replace('@credit@', credit_refund);
                    noficationInfo.body = noficationInfo.body.replace('@reason@', 'Hủy gói khám.');
                  }

                  noficationInfo.type = 27;
                  noficationInfo.extra = {
                    order: orderInfo._id
                  };
                  if (tokenInfo.os) {
                    noficationInfo.os = tokenInfo.os;
                  }

                  // Send Notification
                  PushNotification.SendNotification(noficationInfo, tokenInfo.token, function(err, result) {
                    if (err) {
                      logger.error(err);
                      Helper.ConsoleLog(err);
                      return;
                    }

                    Helper.ConsoleLog(result);
                  });
                });
              });
            });
          }
        });
      });
    } catch (ex) {
      Helper.ConsoleLog(ex);
      logger.error(ex, logObj);
      Helper.ResponseFormat(res, false, {}, Error.GetError('003', 'Unknown error'));
    }
  },
  UpdateStatus: function(req, res) {
    logModel.funcName = 'UpdateStatus';
    logObj = Helper.NewObjLogType(logModel);
    logger.info('UpdateStatus!!!', logObj);
    try {
      var param = req.params;
      if (!param || !param.id) {
        Helper.ResponseFormat(res, false, {}, Error.GetError('001', 'Request invalid format'));
        return;
      }
      var body = Helper.RequestFormatBody(req);
      var data = body.one_health_msg;

      var updateInfo = {};
      if (data.status) {
        if (data.status == 3) {
          Helper.ResponseFormat(res, false, {}, Error.GetError('Q010', 'Status invalid'));
          return;
        }

        if (data.status == 4) {
          updateInfo.cancel_by = 'droh';
        }
        updateInfo.status = data.status;
      }

      if (data.first_name) {
        updateInfo.first_name = data.first_name;
      }

      if (data.last_name) {
        updateInfo.last_name = data.last_name;
      }

      if (data.address) {
        updateInfo['location.address'] = data.address;
      }

      if (data.phone) {
        updateInfo['location.address'] = data.address;
      }

      // Check valid Order
      OrderModel.FindOneByID(param.id, function(err, result) {
        if (err) {
          Helper.ResponseFormat(res, false, {}, Error.GetError('002', 'problem with data'));
          return;
        }

        if (result.length == 0) {
          Helper.ResponseFormat(res, false, {}, Error.GetError('004', 'ID invalid'));
          return;
        }

        var orderInfo = result[0];
        if (data.status == orderInfo.status) {
          Helper.ResponseFormat(res, false, {}, Error.GetError('Q010', 'Status invalid'));
          return;
        }

        if (data.status == 5 && orderInfo.status != 2) {
          Helper.ResponseFormat(res, false, {}, Error.GetError('Q010', 'Status invalid'));
          return;
        }

        OrderModel.UpdateByID(param.id, updateInfo, async function(err, result) {
          if (err) {
            Helper.ResponseFormat(res, false, {}, Error.GetError('002', 'problem with data'));
            return;
          }

          console.log(result);

          if (updateInfo.status == 5 && result.nModified > 0) {
            var result = await InvoiceModel.Model.update(
              {
                _id: orderInfo.invoice,
                payment: 'postpaid'
              },
              {
                $set: {
                  status: 'paid'
                }
              }
            );
            var invoice = await InvoiceModel.Model.findOne({
              _id: orderInfo.invoice
            });
            if (invoice && invoice.sub_invs && invoice.sub_invs.length > 0 && invoice.payment == 'postpaid')
              result = await InvoiceModel.Model.update(
                {
                  _id: {
                    $in: invoice.sub_invs
                  }
                },
                {
                  $set: {
                    status: 'paid'
                  }
                }
              );
          }

          var updateUser = await OrderModel.Model.update(
            {
              _id: param.id
            },
            {
              $push: {
                update: {
                  user: req.user._id,
                  time: new Date()
                }
              }
            }
          );

          Helper.ResponseFormat(res, true, result);
          Helper.ConsoleLog(orderInfo.payment_type);
          if (data.status) {
            if (data.status == 2) {
              // Confirm
              FirebaseModel.FindOneByUser(orderInfo.user._id, function(err, result) {
                if (err) {
                  logger.error(err, logObj);
                  Helper.ConsoleLog(err);
                  return;
                }

                if (result.length == 0) {
                  logger.error('Token not found.', logObj);
                  Helper.ConsoleLog('Token not found.');
                  return;
                }

                var tokenInfo = result[0];
                var noficationInfo = {
                  title: 'Dịch vụ của bạn đã được xác nhận.',
                  body:
                    'Dịch vụ bạn đăng kí của bạn đã được xác nhận.Vui lòng chờ bộ phận hổ trợ liên lạc để hoàn thành quá trình đăng kí.'
                };

                if (notification_message && notification_message.confirm_order) {
                  var dataNoti = notification_message.confirm_order;
                  noficationInfo.title = dataNoti.title;
                  noficationInfo.body = dataNoti.body;
                }

                noficationInfo.type = 31;
                noficationInfo.extra = {
                  order: orderInfo._id
                };
                if (tokenInfo.os) {
                  noficationInfo.os = tokenInfo.os;
                }

                // Send Notification
                PushNotification.SendNotification(noficationInfo, tokenInfo.token, function(err, result) {
                  if (err) {
                    logger.error(err);
                    Helper.ConsoleLog(err);
                    return;
                  }

                  Helper.ConsoleLog(result);
                });
              });
            }

            if (data.status == 4) {
              // Cancel From Web
              if (orderInfo.categoryType == 'examination' || orderInfo.categoryType == 'request_paraclinical')
                var result = await CancelParaclincal(
                  orderInfo._id,
                  orderInfo.payment_type == 2 ? 'prepay' : 'postpaid'
                );

              if (orderInfo.payment_type == 2) {
                // Find Account
                if (orderInfo.invoice) {
                  console.log('orderInfo.invoice ', orderInfo.invoice);
                  var invoice = await InvoiceModel.Model.findOne({
                    _id: orderInfo.invoice
                  });
                  if (invoice && invoice.status == 'paid' && invoice.cashType == 'out') {
                    var refundInvoice = CreateInvoice(
                      'refund_service',
                      'in',
                      'prepay',
                      invoice.totalMoney,
                      invoice.totalCredit,
                      req.user._id,
                      orderInfo.user._id
                    );
                    refundInvoice.invoiceRefund = invoice._id;
                    refundInvoice.service = invoice.service;
                    refundInvoice.order = invoice.order;
                    console.log('refundInvoice == ', refundInvoice);
                    var newInvoice = await InvoiceModel.Model.create(refundInvoice);
                    if (newInvoice) {
                      var result = await InvoiceService.PaymentInvoice(newInvoice._id);
                      if (result) {
                        console.log('result == ', result);
                        result = await InvoiceModel.Model.update(
                          {
                            _id: invoice._id
                          },
                          {
                            $set: {
                              isRefund: true
                            }
                          }
                        );

                        console.log(result);
                      }
                    }
                  }
                }
              }

              FirebaseModel.FindOneByUser(orderInfo.user._id, function(err, result) {
                if (err) {
                  logger.error(err, logObj);
                  Helper.ConsoleLog(err);
                  return;
                }

                if (result.length == 0) {
                  logger.error('Token not found.', logObj);
                  Helper.ConsoleLog('Token not found.');
                  return;
                }

                var tokenInfo = result[0];
                var noficationInfo = {
                  title: 'Phiếu đăng kí của bạn bị hủy',
                  body: 'Phiếu đăng kí của bạn đã bị hủy. Vui lòng liên hệ hổ trợ khách hàng để biết chi tiết.'
                };

                if (notification_message && notification_message.cancel_order) {
                  var dataNoti = notification_message.cancel_order;
                  noficationInfo.title = dataNoti.title;
                  noficationInfo.body = dataNoti.body;
                }

                noficationInfo.type = 32;
                noficationInfo.extra = {
                  order: orderInfo._id
                };
                if (tokenInfo.os) {
                  noficationInfo.os = tokenInfo.os;
                }

                // Send Notification
                PushNotification.SendNotification(noficationInfo, tokenInfo.token, function(err, result) {
                  if (err) {
                    logger.error(err);
                    Helper.ConsoleLog(err);
                    return;
                  }

                  Helper.ConsoleLog(result);
                });
              });
            }

            if (data.status == 5) {
              // Done
              FirebaseModel.FindOneByUser(orderInfo.user._id, function(err, result) {
                if (err) {
                  logger.error(err, logObj);
                  Helper.ConsoleLog(err);
                  return;
                }

                if (result.length == 0) {
                  logger.error('Token not found.', logObj);
                  Helper.ConsoleLog('Token not found.');
                  return;
                }

                var tokenInfo = result[0];
                var noficationInfo = {
                  title: 'Chúc mừng bạn đã hoàn thành dịch vụ.',
                  body:
                    'Bạn vừa hoàn thành một dịch vụ nếu có ý kiến góp ý vui lòng liên hệ bộ phận chăm sóc và tiếp nhận ý kiến khách hàng.'
                };

                if (notification_message && notification_message.complete_order) {
                  var dataNoti = notification_message.complete_order;
                  noficationInfo.title = dataNoti.title;
                  noficationInfo.body = dataNoti.body;
                }

                noficationInfo.type = 33;
                noficationInfo.extra = {
                  order: orderInfo._id
                };
                if (tokenInfo.os) {
                  noficationInfo.os = tokenInfo.os;
                }

                // Send Notification
                PushNotification.SendNotification(noficationInfo, tokenInfo.token, function(err, result) {
                  if (err) {
                    logger.error(err);
                    Helper.ConsoleLog(err);
                    return;
                  }

                  Helper.ConsoleLog(result);
                });
              });
            }
          }
        });
      });
    } catch (ex) {
      Helper.ConsoleLog(ex);
      logger.error(ex, logObj);
      Helper.ResponseFormat(res, false, {}, Error.GetError('003', 'Unknown error'));
    }
  },
  GetPageCount: async function(req, res) {
    logModel.funcName = 'GetPageCount';
    logObj = Helper.NewObjLogType(logModel);
    logger.info('GetPageCount!!!', logObj);
    try {
      var options = {};
      var query = req.query;
      if (query) {
        var query = req.query;
        var options = {};
        if (query) {
          if (query.page) {
            options.page = query.page;
          }

          if (query.status) {
            options.status = query.status;
          }

          if (query.user) {
            options.user = query.user;
          }

          if (query.service) {
            options.service = query.service;
          }

          if (query.from) {
            options.from = query.from;
          }

          if (options.to) {
            options.to = query.to;
          }

          if (query.search) {
            options.search = query.search;
          }

          if (query.phone) {
            options.phone = query.phone;
            var userFind = await UserModel.Model.findOne({
              username: query.phone
            });
            if (!userFind) return Helper.ResponseFormat(res, true, []);
            options.user = userFind._id;
          }

          if (query.patient_code) {
            options.patient_code = query.patient_code;
            var profiles = await ProfileModel.Model.find({
              'his_profile.patient_code': query.patient_code
            });
            options.list_profile = [];
            if (!profiles || profiles.length == 0) return Helper.ResponseFormat(res, true, []);

            profiles.forEach(item => {
              if (options.list_profile.indexOf(item._id) == -1) options.list_profile.push(item._id);
            });
          }

          if (query.serial_code) {
            options.serial_code = query.serial_code;
            var serial = await SerialExamModel.Model.findOne(
              {
                code: query.serial_code
              },
              {
                _id: 1
              }
            );
            if (!serial) return Helper.ResponseFormat(res, true, []);
            options.serial = serial._id;
          }

          if (query.order_status) options.order_status = query.order_status;
          if (query.category_type) options.category_type = query.category_type;

          if (query.source && query.source != '') {
            options.source = query.source;
          }

          if (query.drkhoa_code) {
            options.drkhoa_code = query.drkhoa_code;
            var profiles = await ProfileModel.Model.find({
              'drkhoa.patient_code': query.drkhoa_code
            });
            options.list_profile = [];
            if (!profiles || profiles.length == 0) return Helper.ResponseFormat(res, true, []);

            profiles.forEach(item => {
              if (options.list_profile.indexOf(item._id) == -1) options.list_profile.push(item._id);
            });
          }
        }
      }
      OrderModel.GetPageCount(function(err, result) {
        if (err) {
          Helper.ResponseFormat(res, false, {}, Error.GetError('002', 'problem with data'));
          return;
        }

        Helper.ResponseFormat(res, true, result);
      }, options);
    } catch (ex) {
      Helper.ConsoleLog(ex);
      logger.error(ex, logObj);
      Helper.ResponseFormat(res, false, {}, Error.GetError('003', 'Unknown error'));
    }
  },
  SearchReport: async function(req, res) {
    try {
      var query = req.query || {};
      var existSearchDate = false;
      var condtion = {
        // $and : [ {
        //     created_time : { $gte : new Date("2018-08-12 17:00:00.000Z") },
        // },
        // {
        //     created_time : { $lte : new Date("2018-08-13 17:00:00.000Z") },
        // }
        // ],
        categoryType: {
          $in: ['examination', 'request_paraclinical']
        },
        status: {
          $gte: 2
        },
        order_status: {
          $in: ['registed', 'done']
        }
      };
      var condtion3 = {};

      if (query.category && query.category != 'all') {
        condtion.categoryType = {
          $in: [query.category]
        };
      }
      if (query.from) {
        existSearchDate = true;
        if (!condtion['$and']) {
          condtion['$and'] = [];
        }

        // condtion["$and"].push({
        //     modified_time: { $gte: new Date(query.from) }
        // })
        condtion['$and'].push({
          confirm_time: {
            $gte: new Date(query.from)
          }
        });
      }

      if (query.to) {
        console.log('query.to 1', query.to);
        existSearchDate = true;
        if (!condtion['$and']) {
          condtion['$and'] = [];
        }

        // condtion["$and"].push({
        //     modified_time: { $lte: new Date(query.to) }
        // })
        condtion['$and'].push({
          confirm_time: {
            $lte: new Date(query.to)
          }
        });

        console.log('query.to 2', query.to);
      }

      if (!existSearchDate) {
        if (!condtion['$and']) {
          condtion['$and'] = [];
        }

        var fromDate = moment().format('YYYY-MM-DD');
        var from = moment(fromDate);
        var to = moment(fromDate).add(1439, 'minutes');
        // condtion["$and"].push({ created_time: { $gte: new Date(from) } });
        // condtion["$and"].push({ created_time: { $lte: new Date(to) } })

        condtion['$and'].push({
          confirm_time: {
            $gte: new Date(from)
          }
        });
        condtion['$and'].push({
          confirm_time: {
            $lte: new Date(to)
          }
        });
      }

      if (query.patient_code) {
        condtion3['profile.his_profile.patient_code'] = query.patient_code;
      }

      if (query.order_code) {
        condtion['code'] = query.order_code;
      }

      if (query.phone) {
        condtion3['profile.his_profile.phone'] = query.phone;
      }

      if (query.healthService) {
        condtion['service'] = mongoose.Types.ObjectId(query.healthService);
      }

      if (query.username_confirm) {
        var listUsername = [];
        if (query.username_confirm.indexOf(',') > -1) {
          var arrUser = query.username_confirm.split(',');

          arrUser.forEach(item => {
            if (item.trim() != '') listUsername.push(item.trim());
          });
        } else listUsername.push(query.username_confirm);
        var users = await UserModel.Model.find({ username: { $in: listUsername } });

        var listUserID = [];

        users.forEach(item => {
          listUserID.push(item._id);
        });

        if (listUserID) {
          condtion['user_confirm'] = { $in: listUserID };
        }
      }

      if (query.serial_code) {
        var serialExam = await SerialExamModel.Model.findOne({ code: query.serial_code });

        if (serialExam) condtion.serial_exam = serialExam._id;
      }

      if (query.order_code) {
        condtion['code'] = query.order_code;
      }

      if (query.source) {
        condtion.source = query.source;
      }

      var condtion4 = { invoiceType: { $in: ['service', 'paraclinical'] } };
      if (query.payment) {
        //var invCheck = await OrderModel.Model.find(condtion,{ invoice :  })
        condtion4.payment = query.payment;
      }

      console.log('condition 1', JSON.stringify(condtion));
      console.log('condition 3', condtion3);

      var feilds = {
        _id: 0,
        code: '$code',
        name: { $concat: ['$profile.last_name', ' ', '$profile.first_name'] },
        phone: '$profile.phone',
        username: '$user.username',
        device_id : '$user.device_id',
        birthday: '$profile.birthday',
        patient_address: '$profile.location.address',
        patient_code: '$profile.his_profile.patient_code',
        sex: '$profile.sex',
        exam_code: '$his_service_pack_code',
        service_code: '$paraclinical.services.code',
        send_patient: '$paraclinical.send_patient',
        paraclinical_status: '$paraclinical.paraclinical_status',
        his_price: '$paraclinical.services.his_price',
        oh_price: '$paraclinical.services.normal_price',
        amount: {
          $cond: [
            '$paraclinical.invoice_exam.amount_total',
            '$paraclinical.invoice_exam.amount_total',
            '$paraclinical.invoice.totalCredit'
          ]
        },
        payment: {
          $cond: ['$invoice.payment', '$invoice.payment', '$paraclinical.invoice.payment']
        },
        invoiceType: {
          $cond: ['$invoice.invoiceType', '$invoice.invoiceType', '$paraclinical.invoice.invoiceType']
        },
        created_time: '$created_time',
        user_confirm: '$user_confirm.username',
        confirm_time: '$confirm_time',
        series_exam_name: '$serial_exams.name',
        series_exam_code: '$serial_exams.code',
        source : '$source'
      };
      let group = {
        _id: '$code',
        name: { $last: '$name' },
        code: { $last: '$code' },
        username: { $last: '$username' },
        patient_code: { $last: '$patient_code' },
        total: { $sum: '$amount' },
        confirm_time: { $last: '$confirm_time' },
        address: { $last: '$patient_address' },
        device_id : { $last : '$device_id'},
        services: {
          $push: {
            service_code: '$service_code',
            his_price: '$his_price',
            oh_price: '$oh_price',
            amount: '$amount',
            order_code: '$code',
            exam_code: '$exam_code',
            send_patient: '$send_patient',
            paraclinical_status: '$paraclinical_status',
            user_confirm: '$user_confirm',
            phone: '$phone',
            confirm_time: '$confirm_time',
            payment: '$payment',
            invoiceType: '$invoiceType'
          }
        },
        sex: { $last: '$sex' },
        birthday: { $last: '$birthday' },
        list_user_confirm: { $addToSet: '$user_confirm' },
        series_exam_name: { $last: "$series_exam_name" },
        series_exam_code: { $last: "$series_exam_code" },
        source : { $last: "$source"}
      };
      let aggregate = [
        { $match: condtion },
        { $lookup: { from: 'paraclinical', localField: 'paraclinicals', foreignField: '_id', as: 'paraclinical' } },
        { $unwind: { path: '$paraclinical', preserveNullAndEmptyArrays: true } },
        { $lookup: { from: 'users', localField: 'user_confirm', foreignField: '_id', as: 'user_confirm' } },
        { $unwind: { path: '$user_confirm', preserveNullAndEmptyArrays: true } },
        {
          $match :{  $or: [{ 'paraclinical.paraclinical_status': 'registed' }, { 'paraclinical.paraclinical_status': 'done' }] }
        },
        { $lookup: { from: 'invoices', localField: 'invoice', foreignField: '_id', as: 'invoice' } },
        { $unwind: { path: '$invoice', preserveNullAndEmptyArrays: true } },
        { $lookup: { from: 'invoice_items', localField: 'paraclinical._id', foreignField: 'paraclinical', as: 'paraclinical.invoice_exam' } },
        { $lookup: { from: 'invoices', localField: 'paraclinical.invoice', foreignField: '_id', as: 'paraclinical.invoice' } },
        { $unwind: { path: '$paraclinical.invoice_exam', preserveNullAndEmptyArrays: true } },
        { $unwind: { path: '$paraclinical.invoice', preserveNullAndEmptyArrays: true } },
        { $unwind: { path: '$paraclinical.services' } },
        { $lookup: { from: 'profiles', localField: 'profile', foreignField: '_id', as: 'profile' } },
        { $unwind: { path: '$profile' } },
        { $match: condtion3 },
        { $lookup: { from: 'users', localField: 'user', foreignField: '_id', as: 'user' } },
        { $unwind: { path: '$user', preserveNullAndEmptyArrays: true } },
        { $lookup: { from: 'series_exam', localField: 'serial_exam', foreignField: '_id', as: 'serial_exams' } },
        { $unwind: { path: '$serial_exams', preserveNullAndEmptyArrays: true } },
        { $project: feilds },
        { $match: condtion4 },
        { $group: group },
        { $project: { _id: 0 } }
      ]

      var records = await OrderModel.Model.aggregate(aggregate);

      console.log('end connection =', records.length);
      if (records) {

        records.forEach(item => {
          item.count_done = 0;
          item.count_sent = 0;
          for (var i = 0; i < item.services.length; i++) {
            if (item.services[i].paraclinical_status) {
              item.count_done++;
            }
            if (item.services[i].send_patient) item.count_sent++;
          }

          item.user_confirm = '';
          var symbol = '';
          for (var i = 0; i < item.list_user_confirm.length; i++) {
            item.user_confirm += symbol + item.list_user_confirm[i];
            symbol = ',';
          }

          return item;
        });

        records.sort(function(pre, after) {
          return pre.patient_code - after.patient_code;
        });

        var results = [];
        if (query.group == 'patient_code') {
          records.forEach(item => {});
        } else {
          results = records;
        }

        if (query.export) {
          var route = '';
          if (query.export == 'excel') {
            route = '/ex/bytemplatedata';

            var dataExport = { user_confirm: '', date_from: '', data_to: '', total: 0, list: [] };

            var template = 'exam_his';
            // if (query.export_template) {
            //   template = query.export_template;
            // }

            if (query.export_template && query.export_template == 'oh_order_excel_2') {
              dataExport = {
                date: moment().format('DD/MM/YYYY hh:mm'),
                date_from: '',
                date_to: '',
                total: 0,
                count_service: 0,
                list: []
              };

              if (query.from) {
                dataExport.date_from = moment(query.from).format('DD/MM/YYYY');
              } else {
                dataExport.date_from = moment().format('DD/MM/YYYY');
              }

              if (query.to) {
                // console.log("");
                dataExport.date_to = moment(query.to).format('DD/MM/YYYY');
              } else {
                dataExport.date_to = moment().format('DD/MM/YYYY');
              }

              for (var i = 0; i < records.length; i++) {
                var item = records[i];
                dataExport.total += item.total;
                for (var j = 0; j < item.services.length; j++) {
                  dataExport.count_service++;
                  var service = item.services[j];
                  dataExport.list.push({
                    seq: dataExport.list.length + 1,
                    patient_code: item.patient_code,
                    address: item.address,
                    sex: (item.sex && item.sex) == 'male' ? 'Nam' : 'Nữ',
                    device_id : item.device_id,
                    oh_price: formatCurrency(service.oh_price, formatCurrencyOps),
                    his_price: formatCurrency(service.his_price, formatCurrencyOps),
                    amount: formatCurrency(service.amount, formatCurrencyOps),
                    name: item.name,
                    exam_code: service.exam_code,
                    service: service.service_code,
                    order_code: service.order_code,
                    confirm: service.user_confirm,
                    confirm_time: moment(service.confirm_time).format('DD/MM/YYYY'),
                    phone: service.phone,
                    exam_name: item.series_exam_name,
                    exam_code: item.series_exam_code,
                    source : ConstantHelper.AppointSource(item.source)
                  });
                }
              }

              //fs.writeFileSync('./test.json', JSON.stringify(dataExport),'utf8');
            } else {
              if (query.from) {
                dataExport.date_from = moment(new Date(query.from)).format('DD/MM/YYYY');
              } else {
                dataExport.date_from = moment().format('DD/MM/YYYY');
              }

              console.log('query.to 4', query.to);
              if (query.to) {
                console.log('query.to 1', query.to);
                existSearchDate = true;
                if (!condtion['$and']) {
                  condtion['$and'] = [];
                }

                // condtion["$and"].push({
                //     modified_time: { $lte: new Date(query.to) }
                // })
                // condtion["$and"].push({ confirm_time: { $lte: new Date(query.to) } });

                console.log('query.to 2', query.to);
              }

              if (!existSearchDate) {
                if (!condtion['$and']) {
                  condtion['$and'] = [];
                }

                var fromDate = moment().format('YYYY-MM-DD');
                var from = moment(fromDate);
                var to = moment(fromDate).add(1439, 'minutes');
                // condtion["$and"].push({ created_time: { $gte: new Date(from) } });
                // condtion["$and"].push({ created_time: { $lte: new Date(to) } })

                condtion['$and'].push({ confirm_time: { $gte: new Date(from) } });
                condtion['$and'].push({ confirm_time: { $lte: new Date(to) } });
              }

              if (query.patient_code) {
                condtion3['profile.his_profile.patient_code'] = query.patient_code;
              }

              if (query.order_code) {
                condtion['code'] = query.order_code;
              }

              if (query.phone) {
                condtion3['profile.his_profile.phone'] = query.phone;
              }

              if (query.username_confirm) {
                var listUsername = [];
                if (query.username_confirm.indexOf(',') > -1) {
                  var arrUser = query.username_confirm.split(',');

                  arrUser.forEach(item => {
                    if (item.trim() != '') listUsername.push(item.trim());
                  });
                } else {
                  listUsername.push(query.username_confirm);
                }
                var users = await UserModel.Model.find({ username: { $in: listUsername } });

                var listUserID = [];

                users.forEach(item => {
                  listUserID.push(item._id);
                });

                if (listUserID) {
                  condtion['user_confirm'] = { $in: listUserID };
                }
              }

              if (query.serial_code) {
                var serialExam = await SerialExamModel.Model.findOne({ code: query.serial_code });

                if (serialExam) condtion.serial_exam = serialExam._id;
              }

              if (query.payment) {
                condtion4.payment = query.payment;
              }

              console.log('condition 1', JSON.stringify(condtion));
              console.log('condition 3', condtion3);

              if (query.username_confirm) dataExport.user_confirm = query.username_confirm;

              var feilds = {
                _id: 0,
                code: '$code',
                name: { $concat: ['$profile.last_name', ' ', '$profile.first_name'] },
                phone: '$profile.phone',
                username: '$user.username',
                device_id: '$user.device_id',
                birthday: '$profile.birthday',
                address: '$profile.location.address',
                patient_code: '$profile.his_profile.patient_code',
                sex: '$profile.sex',
                his_service_pack_code: '$his_service_pack_code',
                service_code: '$paraclinical.services.code',
                send_patient: '$paraclinical.send_patient',
                paraclinical_status: '$paraclinical.paraclinical_status',
                amount: {
                  $cond: [
                    '$paraclinical.invoice_exam.amount_total',
                    '$paraclinical.invoice_exam.amount_total',
                    '$paraclinical.invoice.totalCredit'
                  ]
                },
                payment: {
                  $cond: ['$invoice.payment', '$invoice.payment', '$paraclinical.invoice.payment']
                },
                invoiceType: {
                  $cond: ['$invoice.invoiceType', '$invoice.invoiceType', '$paraclinical.invoice.invoiceType']
                },
                created_time: '$created_time',
                user_confirm: '$user_confirm.username',
                confirm_time: '$confirm_time',
                series_exam_name: '$serial_exams.name',
                series_exam_code: '$serial_exams.code',
                source : '$source'
              };
              let groupExportExcel = {
                _id: '$patient_code',
                name: { $last: '$name' },
                username: { $last: '$username' },
                patient_code: { $last: '$patient_code' },
                total: { $sum: '$amount' },
                services: {
                  $push: {
                    service_code: '$service_code',
                    amount: '$amount',
                    order_code: '$code',
                    send_patient: '$send_patient',
                    paraclinical_status: '$paraclinical_status',
                    user_confirm: '$user_confirm',
                    phone: '$phone',
                    confirm_time: '$confirm_time'
                  }
                },
                sex: {
                  $last: '$sex'
                },
                birthday: {
                  $last: '$birthday'
                },
                address: {
                  $last: '$address'
                },
                list_user_confirm: {
                  $addToSet: '$user_confirm'
                },
                his_service_pack_code: { $last: "$his_service_pack_code" },
                series_exam_name: { $last: "$series_exam_name" },
                series_exam_code: { $last: "$series_exam_code" },
                source : { $last: '$source'},
                device_id : { $last : "$device_id" }
              }
              let aggregateExportExcel = [
                { $match: condtion },
                { $lookup: { from: 'paraclinical', localField: 'paraclinicals', foreignField: '_id', as: 'paraclinical' } },
                { $unwind: { path: '$paraclinical', preserveNullAndEmptyArrays: true } },
                { $lookup: { from: 'users', localField: 'user_confirm', foreignField: '_id', as: 'user_confirm' } },
                { $unwind: { path: '$user_confirm', preserveNullAndEmptyArrays: true } },
                { $lookup: { from: 'users', localField: 'user', foreignField: '_id', as: 'user' } },
                { $unwind: { path: '$user', preserveNullAndEmptyArrays: true } },
                { $lookup: { from: 'series_exam', localField: 'serial_exam', foreignField: '_id', as: 'serial_exams' } },
                { $unwind: { path: '$serial_exams', preserveNullAndEmptyArrays: true } },
                { $lookup: { from: 'invoices', localField: 'invoice', foreignField: '_id', as: 'invoice' } },
                { $unwind: { path: '$invoice', preserveNullAndEmptyArrays: true } },
                {
                  $match :{  $or: [{ 'paraclinical.paraclinical_status': 'registed' }, { 'paraclinical.paraclinical_status': 'done' }] }
                },
                { $lookup: { from: 'invoice_items', localField: 'paraclinical._id', foreignField: 'paraclinical', as: 'paraclinical.invoice_exam' } },
                { $lookup: { from: 'invoices', localField: 'paraclinical.invoice', foreignField: '_id', as: 'paraclinical.invoice' } },
                { $unwind: { path: '$paraclinical.invoice_exam', preserveNullAndEmptyArrays: true } },
                { $unwind: { path: '$paraclinical.invoice', preserveNullAndEmptyArrays: true } },
                { $unwind: { path: '$paraclinical.services' } },
                { $lookup: { from: 'profiles', localField: 'profile', foreignField: '_id', as: 'profile' } },
                { $unwind: { path: '$profile' } },
                { $match: condtion3 },
                { $project: feilds },
                { $match: condtion4 },
                { $group : groupExportExcel },
                { $project: { _id: 0 } }
              ];
              var records = await OrderModel.Model.aggregate(aggregateExportExcel);

              if (records) {
                records.forEach(item => {
                  item.count_done = 0;
                  item.count_sent = 0;
                  for (var i = 0; i < item.services.length; i++) {
                    if (item.services[i].paraclinical_status) {
                      item.count_done++;
                    }
                    if (item.services[i].send_patient) item.count_sent++;
                  }

                  item.user_confirm = '';
                  var symbol = '';
                  for (var i = 0; i < item.list_user_confirm.length; i++) {
                    item.user_confirm += symbol + item.list_user_confirm[i];
                    symbol = ',';
                  }

                  return item;
                });

                records.sort(function(pre, after) {
                  return pre.patient_code - after.patient_code;
                });

                var results = [];
                if (query.group == 'patient_code') {
                  records.forEach(item => {});
                } else {
                  results = records;
                }

                if (query.export) {
                  var route = '';
                  if (query.export == 'excel') {
                    route = '/ex/bytemplatedata';

                    var dataExport = { user_confirm: '', date_from: '', date_to: '', total: 0, list: [] };

                    if (query.from) {
                      dataExport.date_from = moment(new Date(query.from)).format('DD/MM/YYYY');
                    } else {
                      dataExport.date_from = moment().format('DD/MM/YYYY');
                    }

                    console.log('query.to 4', query.to);
                    if (query.to) {
                      console.log('query.to == ', query.to);
                      dataExport.date_to = moment(new Date(query.to)).format('DD/MM/YYYY');
                    } else {
                      dataExport.date_to = moment().format('DD/MM/YYYY');
                    }

                    if (query.username_confirm) dataExport.user_confirm = query.username_confirm;

                    console.log('record excel ', records);
                    records.forEach(item => {
                      dataExport.list.push({
                        patient_code: item.patient_code,
                        address: item.address,
                        amount: item.total.toLocaleString(),
                        name: item.name,
                        phone: item.username || '',
                        user_confirm: item.user_confirm,
                        exam_name: item.series_exam_name,
                        sex: item.sex ? (item.sex === 'female' ? 'Nữ' : 'Nam') : 'Không xác định',
                        service_name: item.his_service_pack_code || "",
                        source : ConstantHelper.AppointSource(item.source),
                        device_id : item.device_id
                      });

                      dataExport.total += item.total;
                    });
                    
                    var template = 'exam_report';
                    if (query.export_template) {
                      template = query.export_template;
                    }
                    // name Export file
                    // @param template (String) template export
                    // @param type (String) Excel or PDF('excel','pdf')
                    dataExport.total = dataExport.total.toLocaleString();
                    var bodyData = { template: 'EXAM', data: dataExport };

                    var filename = 'bao_cao_goi_kham_' + moment().format('DD_MM_YYYY');
                    res.setHeader('Content-Type', 'application/vnd.ms-excel');
                    res.setHeader('Content-disposition', `attachment; filename=${filename}.xls`);
                    return request({
                      url: cosntApp.SERVER_REPORT + route,
                      method: 'POST',
                      body: bodyData,
                      json: true
                    }).pipe(res);
                  } else if (query.export == 'pdf') {
                    route = '/pdf';
                    var dataExport = {
                      date: moment().format('DD/MM/YYYY hh:mm'),
                      date_from: '',
                      data_to: '',
                      total: 0,
                      count_service: 0,
                      list: []
                    };
                    
                    if (query.from) {
                      dataExport.date_from = moment(query.from).format('DD/MM/YYYY');
                    } else {
                      dataExport.date_from = moment().format('DD/MM/YYYY');
                    }

                    if (query.to) {
                      console.log('');
                      dataExport.date_to = moment(query.to).format('DD/MM/YYYY');
                    } else {
                      dataExport.date_to = moment().format('DD/MM/YYYY');
                    }

                    for (var i = 0; i < records.length; i++) {
                      var item = records[i];
                      dataExport.total += item.total;
                      for (var j = 0; j < item.services.length; j++) {
                        dataExport.count_service++;
                        var service = item.services[j];
                        dataExport.list.push({
                          seq: dataExport.list.length + 1,
                          patient_code: item.patient_code,
                          amount: formatCurrency(service.amount, formatCurrencyOps),
                          name: item.name,
                          service: service.service_code,
                          order_code: service.order_code,
                          confirm: service.user_confirm,
                          confirm_time: moment(service.confirm_time).format('DD/MM/YYYY'),
                          phone: service.phone,
                          device_id : item.device_id
                        });
                      }
                    }

                    dataExport.total = formatCurrency(dataExport.total, formatCurrencyOps);

                    dataExport.total = formatCurrency(dataExport.total, formatCurrencyOps);

                    // name Export file
                    // @param template (String) template export
                    // @param type (String) Excel or PDF('excel','pdf')
                    var bodyData = {
                      template: 'exam_pdf',
                      data: dataExport
                    };

                    request({
                      url: cosntApp.SERVER_REPORT + route,
                      method: 'POST',
                      body: bodyData,
                      timeout: 240000,
                      json: true
                    }).pipe(res);
                  }
                } else {
                  Helper.successHandler(res, true, 200, records);
                }
              } else {
                dataExport.date_to = moment().format('DD/MM/YYYY');
              }
              console.log('template =  ==', template);
              records.forEach(item => {
                dataExport.list.push({
                  patient_code: item.patient_code,
                  address: item.address,
                  amount: item.total,
                  name: item.name,
                  exam_name: item.exam_name,
                  user_confirm: item.user_confirm
                });

                dataExport.total += item.total;
              });
            }

            // name Export file
            // @param template (String) template export
            // @param type (String) Excel or PDF('excel','pdf')
            var bodyData = { template: template, data: dataExport };
            res.setHeader('Content-Type', 'application/vnd.ms-excel');
            res.setHeader('Content-disposition', 'attachment; filename=response.xlsx');
            return request({ url: cosntApp.SERVER_REPORT + route, method: 'POST', body: bodyData, json: true }).pipe(res);
          } else if (query.export == 'pdf') {
            route = '/pdf';
            var dataExport = {
              date: moment().format('DD/MM/YYYY hh:mm'),
              date_from: '',
              data_to: '',
              total: 0,
              count_service: 0,
              list: []
            };

            if (query.from) {
              dataExport.date_from = moment(query.from).format('DD/MM/YYYY');
            } else {
              dataExport.date_from = moment().format('DD/MM/YYYY');
            }

            if (query.to) {
              console.log('');
              dataExport.date_to = moment(query.to).format('DD/MM/YYYY');
            } else {
              dataExport.date_to = moment().format('DD/MM/YYYY');
            }

            for (var i = 0; i < records.length; i++) {
              var item = records[i];
              dataExport.total += item.total;
              for (var j = 0; j < item.services.length; j++) {
                dataExport.count_service++;
                var service = item.services[j];
                dataExport.list.push({
                  seq: dataExport.list.length + 1,
                  address: item.address,
                  patient_code: item.patient_code,
                  amount: formatCurrency(service.amount, formatCurrencyOps),
                  name: item.name,
                  service: service.service_code,
                  order_code: service.order_code,
                  confirm: service.user_confirm,
                  confirm_time: moment(service.confirm_time).format('DD/MM/YYYY hh:mm'),
                  phone: service.phone
                });
              }
            }

            dataExport.total = formatCurrency(dataExport.total, formatCurrencyOps);

            // name Export file
            // @param template (String) template export
            // @param type (String) Excel or PDF('excel','pdf')
            var bodyData = { template: 'exam_pdf', data: dataExport };

            return request({ url: cosntApp.SERVER_REPORT + route, method: 'POST', body: bodyData, json: true }).pipe(
              res
            );
          }
        } else {
          Helper.successHandler(res, true, 200, records);
        }
      } else {
        Helper.successHandler(res, false, 500, {}, { name: 'ProblemData', status: 500, message: 'Problem with data' });
      }
    } catch (ex) {
      console.error(ex);
      Helper.successHandler(res, false, 500, {}, { name: 'ProblemData', status: 500, message: 'Problem with data' });
    }
  },
  StatOrderStatus: async function(req, res) {
    try {
      var query = req.query;
      var condition = {};
      var existSearchDate = false;
      if (query.from) {
        if (!condition['$and']) {
          condition['$and'] = [];
        }
        existSearchDate = true;
        condition['$and'].push({
          created_time: {
            $gte: new Date(query.from)
          }
        });
      }

      if (query.search && query.search != '') {
        condition['$text'] = {
          $search: '"' + query.search + '"'
        };
      }

      if (query.to) {
        if (!condition['$and']) {
          condition['$and'] = [];
        }
        existSearchDate = true;
        condition['$and'].push({
          created_time: {
            $lte: new Date(query.to)
          }
        });
      }

      if (query.phone) {
        var userFind = await UserModel.Model.findOne({
          username: query.phone
        });
        if (!userFind)
          return Helper.ResponseFormat(res, true, {
            draft: 0,
            wait_regis: 0,
            registed: 0,
            total: 0,
            service_count: 0
          });
        condition.user = userFind._id;
      }

      if (query.patient_code) {
        var profiles = await ProfileModel.Model.find({
          'his_profile.patient_code': query.patient_code
        });
        var list_profile = [];
        if (!profiles || profiles.length == 0)
          return Helper.ResponseFormat(res, true, {
            draft: 0,
            wait_regis: 0,
            registed: 0,
            total: 0,
            service_count: 0
          });

        profiles.forEach(item => {
          if (list_profile.indexOf(item._id) == -1) list_profile.push(item._id);
        });

        condition.profile = {
          $in: list_profile
        };
      }

      if (query.serial_code) {
        var serial = await SerialExamModel.Model.findOne(
          {
            code: query.serial_code
          },
          {
            _id: 1
          }
        );
        if (!serial)
          return Helper.ResponseFormat(res, true, {
            draft: 0,
            wait_regis: 0,
            registed: 0,
            total: 0,
            service_count: 0
          });
        condition['serial_exam'] = serial._id;
      }

      if (query.order_status) {
        existSearchDate = true;
        condition['order_status'] = query.order_status;
      }

      if (query.source && query.source != '') {
        options.source = query.source;
      }

      if (query.drkhoa_code) {
        options.drkhoa_code = query.drkhoa_code;
        var profiles = await ProfileModel.Model.find({
          'drkhoa.patient_code': query.drkhoa_code
        });
        options.list_profile = [];
        if (!profiles || profiles.length == 0) return Helper.ResponseFormat(res, true, []);

        profiles.forEach(item => {
          if (options.list_profile.indexOf(item._id) == -1) options.list_profile.push(item._id);
        });
      }

      if (!existSearchDate) {
        if (!condition['$and']) {
          condition['$and'] = [];
        }

        var fromDate = moment().format('YYYY-MM-DD');
        var from = moment(fromDate);
        var to = moment(fromDate).add(1439, 'minutes');
        condition['$and'].push({
          created_time: {
            $gte: new Date(from)
          }
        });
        condition['$and'].push({
          created_time: {
            $lte: new Date(to)
          }
        });
      }

      console.log('condition ', JSON.stringify(condition));
      var records = await OrderModel.Model.aggregate([
        {
          $match: condition
        },

        {
          $lookup: {
            from: 'invoices',
            localField: 'invoice',
            foreignField: '_id',
            as: 'invoice'
          }
        },
        {
          $unwind: {
            path: '$invoice',
            preserveNullAndEmptyArrays: true
          }
        },
        {
          $project: {
            status: 1,
            order_status: 1,
            amount: '$invoice.totalCredit',
            paraclinicals: 1
          }
        }
      ]);

      var resp = {
        draft: 0,
        wait_regis: 0,
        registed: 0,
        total: 0,
        service_count: 0
      };

      // console.log("records ", records);
      records.forEach(item => {
        if (item.order_status == 'draft') resp.draft++;
        if (item.order_status == 'wait_regis') resp.wait_regis++;
        if (item.order_status == 'registed') resp.registed++;
        if (item.order_status == 'registed' || item.order_status == 'wait_regis') {
          resp.total += item.amount;
          resp.service_count += item.paraclinicals.length;
        }
      });

      Helper.successHandler(res, true, 200, resp);
    } catch (ex) {
      console.error(ex);
      Helper.successHandler(
        res,
        false,
        500,
        {},
        {
          name: 'ProblemData',
          status: 200,
          message: 'Problem with data'
        }
      );
    }
  },
  UpdateByID: async function(req, res, next) {
    try {
      var params = req.params;
      var data = req.body.one_health_msg;
      var user = req.user;
      var root = false;
      if (user && user.username == 'sysadmin') {
        root = true;
      }

      if (!params.id || !data)
        return Helper.successHandler(
          res,
          false,
          403,
          {},
          {
            name: 'InvalidFormat',
            status: 403,
            message: 'Request invalid format'
          }
        );

      var order = await OrderModel.Model.findById(params.id);
      if (!order)
        return Helper.successHandler(
          res,
          false,
          500,
          {},
          {
            name: 'IDInvalid',
            status: 500,
            message: 'IDInvalid'
          }
        );

      var currentProfile = await ProfileModel.Model.findOne({
        _id: order.profile
      });

      if (
        order.source &&
        order.source == 'drkhoa' &&
        (!currentProfile.drkhoa ||
          !currentProfile.drkhoa.patient_code ||
          currentProfile.drkhoa.patient_code.trim() == '')
      ) {
        return Helper.successHandler(
          res,
          false,
          403,
          {},
          {
            name: 'PatientCodeInvalid',
            status: 403,
            message: 'Patient code is invalid'
          }
        );
      } else {
        if (
          (order.categoryType == 'examination' || order.categoryType == 'request_paraclinical') &&
          data.status == 2 &&
          (!currentProfile.his_profile ||
            !currentProfile.his_profile.patient_code ||
            currentProfile.his_profile.patient_code.trim() == '')
        )
          return Helper.successHandler(
            res,
            false,
            403,
            {},
            {
              name: 'PatientCodeInvalid',
              status: 403,
              message: 'Patient code is invalid'
            }
          );
      }

      console.log('data =', {
        data,
        order
      });
      if (data.serial) {
        var serial = await SerialExamModel.Model.findOne({
          _id: data.serial,
          deleted: {
            $ne: true
          }
        });
        if (!serial)
          return Helper.successHandler(
            res,
            false,
            403,
            {},
            {
              name: 'InvalidFormat',
              status: 403,
              message: 'Request invalid format'
            }
          );

        if (serial.lock)
          return Helper.successHandler(
            res,
            false,
            403,
            {},
            {
              name: 'SerialLocked',
              status: 403,
              message: 'Serial is locked.'
            }
          );

        if (!root && order.order_status != 'draft' && order.order_status != 'wait_regis')
          return Helper.successHandler(
            res,
            false,
            403,
            {},
            {
              name: 'UpdateSerialFail',
              status: 403,
              message: 'Serial not allow update.'
            }
          );

        order.serial_exam = data.serial;
        console.log('order.serial_exam  ', order.serial_exam);
      }

      if (data.status == 2) {
        order.user_confirm = user._id;
        order.confirm_time = new Date();
      }

      if (order.status == 2 || order.status >= 5) {
        if (data.status == 4 && order.order_status == 'registed') {
          if (!root)
            return Helper.successHandler(
              res,
              false,
              406,
              {},
              {
                name: 'NotAllow',
                status: 406,
                message: 'Invalid Status'
              }
            );
        }

        if (data.status == 1) {
          if (!root)
            return Helper.successHandler(
              res,
              false,
              406,
              {},
              {
                name: 'NotAllow',
                status: 406,
                message: 'Invalid Status'
              }
            );
        }
      }

      if (data.status == 6 && order.status != 6)
        if (!root)
          return Helper.successHandler(
            res,
            false,
            406,
            {},
            {
              name: 'NotAllow',
              status: 406,
              message: 'Invalid Status'
            }
          );

      if (order.status == 3 && order.status == 4) {
        if (!root && (data.status == 2 || data.status == 1))
          return Helper.successHandler(
            res,
            false,
            406,
            {},
            {
              name: 'NotAllow',
              status: 406,
              message: 'Invalid Status'
            }
          );
      }
      var invoice = await InvoiceModel.Model.findById(order.invoice);
      // Update profile
      var nameInfo = ConvertNameToLastFrist(data.profile.name);
      data.profile.last_name = nameInfo.last_name;
      data.profile.first_name = nameInfo.first_name;
      data.profile.modified_time = new Date();
      console.log('data.profile ', data.profile);
      data.profile.birthday = new Date(data.profile.birthday);
      if (data.phone && data.phone > '') {
        data.phones = [data.phone];
      }

      if (data.name && data.name > '') {
        data.names = [data.name.toUpperCase()];
      }

      var sameProfile = await ProfileController.CheckProfile(data.profile, true);
      // if (sameProfile)
      //   return Helper.successHandler(
      //     res,
      //     false,
      //     500,
      //     {},
      //     {
      //       name: "SameProfile",
      //       status: 500,
      //       message: "Same Profile"
      //     }
      //   );

      var updatedProfile = await ProfileModel.Model.update(
        {
          _id: data.profile._id
        },
        {
          $set: data.profile
        }
      );

      // Update Main profile
      if (data.profile.relationship == 'owner') {
        var updateMain = await ProfileController.UpdateOwner(null, data.profile._id);
      }

      var service = await HealthServiceModel.Model.findById(order.service);
      console.log('service ==', service);
      // Update Service
      if (invoice.payment != 'prepay' && order.status != 2 && service && service.categoryType != 'normal') {
        var paraclinicals = data.paraclinicals;
        for (var i = 0; i < paraclinicals.length; i++) {
          var para = paraclinicals[i];
          if (para.edit) {
            console.log('para.inv_item ', para.inv_item);
            var invItem = await InvoiceItemModel.Model.findById(para.inv_item._id);
            invItem.amount_origin = para.inv_item.amount_origin;
            invItem.amount_discount = para.inv_item.amount_discount;
            invItem.amount_total = para.inv_item.amount_total;
            var invItemId = invItem._id;
            delete invItem._id;
            var updated = await InvoiceItemModel.Model.update(
              {
                _id: invItemId
              },
              {
                $set: invItem
              }
            );
            console.log('updated invocie item', updated);
            var updateParaclinical = await ParaclinicalModel.Model.update(
              {
                _id: para._id
              },
              {
                $set: {
                  services: para.services
                }
              }
            );
          }

          if (para.add) {
            var serviceFind = await ServiceModel.FindOneByIDWithPromise(para.services[0].service_id);
            console.log('serviceFind ', serviceFind ? true : false);
            var newParaclinical = new ParaclinicalModel.Model();
            newParaclinical.services = [serviceFind[0]];
            newParaclinical.total = para.inv_item.amount_origin;
            newParaclinical.profile = data.profile._id;
            newParaclinical.patient = order.user;
            newParaclinical.categoryType = 'examination';
            newParaclinical.order = order._id;
            var createdParac = await ParaclinicalModel.Model.create(newParaclinical);
            console.log('screatedParac  ', createdParac ? true : false);
            var newInvItem = new InvoiceItemModel.Model();
            newInvItem.order = order._id;
            newInvItem.invoice = invoice._id;
            newInvItem.paraclinical = createdParac._id;
            newInvItem.amount_origin = para.inv_item.amount_origin;
            newInvItem.amount_discount = para.inv_item.amount_discount;
            newInvItem.amount_total = para.inv_item.amount_total;
            var createdInv = await InvoiceItemModel.Model.create(newInvItem);
            console.log(' createdInv  ', createdInv);
            order.paraclinicals.push(createdParac._id);
            invoice.inv_items.push(createdInv._id);
          }

          if (para.delete) {
            var updateParaclinical = await ParaclinicalModel.Model.update(
              {
                _id: para._id
              },
              {
                $set: {
                  deleted: true
                },
                addToSet: {
                  update: {
                    user: user._id,
                    time: new Date()
                  }
                }
              }
            );

            console.log('updateParaclinical ', updateParaclinical);
            order.paraclinicals.splice(order.paraclinicals.indexOf(para._id), 1);
            var cancel = await ParaclinicalModel.Model.update(
              {
                _id: para._id
              },
              {
                $set: {
                  paraclinical_status: 'cancel',
                  cancel_by: 'droh'
                }
              }
            );
            var updatedInvItem = await InvoiceItemModel.Model.update(
              {
                _id: para.inv_item._id
              },
              {
                $set: {
                  status: 'cancel'
                },
                $addToSet: {
                  update: {
                    user: user.id,
                    time: new Date()
                  }
                }
              }
            );

            if (invoice.inv_items.indexOf(para.inv_item._id) > -1) {
              invoice.inv_items.splice(invoice.inv_items.indexOf(para.inv_item._id), 1);
            }
          }
        }
      }

      console.log('invoice.inv_items ', invoice.inv_items);

      var invItem = await InvoiceItemModel.Model.find({
        _id: {
          $in: invoice.inv_items
        },
        status: {
          $ne: 'cancel'
        }
      });

      var subInv = await InvoiceItemModel.Model.find({
        _id: {
          $in: invoice.sub_invs
        }
      });

      var originMoney = 0;
      var discount = 0;

      invItem.forEach(item => {
        originMoney += item.amount_origin;
        discount += item.amount_discount;
      });

      console.log('invItem ', invItem);

      subInv.forEach(item => {
        originMoney += item.originMoney;
        discount += item.discountMoney;
      });

      if (service && service.categoryType != 'normal') {
        invoice.originCredit = invoice.originMoney = originMoney;
        invoice.discountMoney = invoice.discountCredit = discount;
        invoice.totalCredit = invoice.totalMoney = originMoney - discount;
      }

      var invoiceId = invoice._id;
      delete invoice._id;

      invoice.modified_time = new Date();
      var updatedInvoice = await InvoiceModel.Model.update(
        {
          _id: invoiceId
        },
        {
          $set: invoice
        }
      );
      if (data.status == 2) {
        order.user_confirm = user._id;
        order.confirm_time = new Date();
      }
      if (data.status == 4) order.cancel_by = 'droh';
      if (data.order_status) {
        order.order_status = data.order_status;
      }

      if (root && order.status == 2 && data.status == 1 && invoice.payment != 'prepay') {
        // Change
        var changeStatusWait = await OrderModel.Model.findOneAndUpdate(
          {
            _id: order._id
          },
          {
            $set: {
              status: 1
            }
          },
          {
            new: true
          }
        );
        var changePara = await ParaclinicalModel.Model.update(
          {
            order: order._id
          },
          {
            $set: {
              status: 3
            }
          },
          {
            multi: true
          }
        );
      } else {
        order.status = data.status;

        var id = order._id;
        delete order.update._id;
        console.log('order.confirm_time ==', order.confirm_time);
        var updateOrder = await OrderModel.Model.findOneAndUpdate(
          {
            _id: id
          },
          {
            $set: order
          },
          {
            new: true
          }
        );
        if (order.status == 2)
          var paraclinical = await ParaclinicalModel.Model.update(
            {
              order: id
            },
            {
              $set: {
                paraclinical_status: 'wait_regis'
              }
            },
            {
              multi: true
            }
          );
        else if (order.status == 4)
          var paraclinical = await ParaclinicalModel.Model.update(
            {
              order: id
            },
            {
              $set: {
                paraclinical_status: 'cancel'
              }
            },
            {
              multi: true
            }
          );
      }
      // Check change paid invoice
      if (
        data.paid == true &&
        invoice.status == 'new' &&
        order.order_status != 'registed' &&
        order.order_status != 'cancel'
      ) {
        var updatePaid = await InvoiceModel.Model.update(
          {
            _id: invoice._id
          },
          {
            status: 'paid',
            user_paid: user._id,
            paid_from_admin: true
          }
        );
        console.log('updatePaid ==', updatePaid);
      }

      if (data.status == 3 || data.status == 4) {
        if (invoice.payment == 'postpaid') {
          if (invoice.status != 'cancel') {
            var updatePaid = await InvoiceModel.Model.update(
              {
                _id: invoice._id
              },
              {
                status: 'cancel'
              }
            );
            console.log('updatePaid cancel ==', updatePaid);
          }
        } else {
          if (invoice && invoice.status == 'paid' && invoice.cashType == 'out' && !invoice.isRefund) {
            var refundInvoice = CreateInvoice(
              'refund_service',
              'in',
              'prepay',
              invoice.totalMoney,
              invoice.totalCredit,
              req.user._id,
              order.user
            );
            refundInvoice.invoiceRefund = invoice._id;
            refundInvoice.service = invoice.service;
            refundInvoice.order = invoice.order;
            let tempOrder = {
              ...order._doc
            };
            // refundInvoice.lixiRefund = tempOrder.is_lixi ? true : false;
            // let historyInfo = await LixiHistoryModel.findOne({
            //   _id: tempOrder.historyId
            // });
            // refundInvoice.lixiFromUser = historyInfo.fromUser;
            var newInvoice = await InvoiceModel.Model.create(refundInvoice);
            if (newInvoice) {
              var result = await InvoiceService.PaymentInvoice(newInvoice._id);
              if (result) {
                console.log('result == ', result);
                result = await InvoiceModel.Model.update(
                  {
                    _id: invoice._id
                  },
                  {
                    $set: {
                      isRefund: true
                    }
                  }
                );

                console.log(result);
              }
            }
          }
        }
      }
      //console.log("update -===",updateOrder)
      if (updateOrder.sendNotiData && typeof updateOrder.sendNotiData === 'object') {
        try {
          const { dataSendNoti, token } = updateOrder.sendNotiData;
          await PushNotification.SendNotificationWithPromise(dataSendNoti, token);
        } catch (error) {
          console.error('[push_noti] fail with error: ', error.message, error);
        }
      }
      Helper.successHandler(res, true, 200, updateOrder);
    } catch (ex) {
      console.error(ex);
      Helper.successHandler(
        res,
        false,
        500,
        {},
        {
          name: 'ProblemData',
          status: 500,
          message: 'Problem with data'
        }
      );
    }
  },
  OutHospitalUpdateByID: async function(req, res, next) {
    try {
      var params = req.params;
      var data = req.body.one_health_msg;
      var user = req.user;
      var root = false;
      if (user && user.username == 'sysadmin') {
        root = true;
      }

      if (!params.id || !data)
        return Helper.successHandler(
          res,
          false,
          403,
          {},
          {
            name: 'InvalidFormat',
            status: 403,
            message: 'Request invalid format'
          }
        );

      var order = await OrderModel.Model.findById(params.id);
      if (!order)
        return Helper.successHandler(
          res,
          false,
          500,
          {},
          {
            name: 'IDInvalid',
            status: 500,
            message: 'IDInvalid'
          }
        );

      var currentProfile = await ProfileModel.Model.findOne({
        _id: order.profile
      });
      if (
        (order.categoryType == 'examination' || order.categoryType == 'request_paraclinical') &&
        data.status == 2 &&
        (!currentProfile.his_profile ||
          !currentProfile.his_profile.patient_code ||
          currentProfile.his_profile.patient_code.trim() == '')
      )
        return Helper.successHandler(
          res,
          false,
          403,
          {},
          {
            name: 'PatientCodeInvalid',
            status: 403,
            message: 'Patient code is invalid'
          }
        );

      console.log('data =', {
        data,
        order
      });
      if (data.serial) {
        var serial = await SerialExamModel.Model.findOne({
          _id: data.serial,
          deleted: {
            $ne: true
          }
        });
        if (!serial)
          return Helper.successHandler(
            res,
            false,
            403,
            {},
            {
              name: 'InvalidFormat',
              status: 403,
              message: 'Request invalid format'
            }
          );

        if (serial.lock)
          return Helper.successHandler(
            res,
            false,
            403,
            {},
            {
              name: 'SerialLocked',
              status: 403,
              message: 'Serial is locked.'
            }
          );

        if (!root && order.order_status != 'draft' && order.order_status != 'wait_regis')
          return Helper.successHandler(
            res,
            false,
            403,
            {},
            {
              name: 'UpdateSerialFail',
              status: 403,
              message: 'Serial not allow update.'
            }
          );

        order.serial_exam = data.serial;
        console.log('order.serial_exam  ', order.serial_exam);
      }

      if (data.status == 2) {
        order.user_confirm = user._id;
        order.confirm_time = new Date();
      }

      if (order.status == 2 || order.status >= 5) {
        if (data.status == 4 && order.order_status == 'registed') {
          if (!root)
            return Helper.successHandler(
              res,
              false,
              406,
              {},
              {
                name: 'NotAllow',
                status: 406,
                message: 'Invalid Status'
              }
            );
        }

        if (data.status == 1) {
          if (!root)
            return Helper.successHandler(
              res,
              false,
              406,
              {},
              {
                name: 'NotAllow',
                status: 406,
                message: 'Invalid Status'
              }
            );
        }
      }

      if (data.status == 6 && order.status != 6)
        if (!root)
          return Helper.successHandler(
            res,
            false,
            406,
            {},
            {
              name: 'NotAllow',
              status: 406,
              message: 'Invalid Status'
            }
          );

      if (order.status == 3 && order.status == 4) {
        if (!root && (data.status == 2 || data.status == 1))
          return Helper.successHandler(
            res,
            false,
            406,
            {},
            {
              name: 'NotAllow',
              status: 406,
              message: 'Invalid Status'
            }
          );
      }
      var invoice = await InvoiceModel.Model.findById(order.invoice);
      // Update profile
      var nameInfo = ConvertNameToLastFrist(data.profile.name);
      data.profile.last_name = nameInfo.last_name;
      data.profile.first_name = nameInfo.first_name;
      data.profile.modified_time = new Date();
      console.log('data.profile ', data.profile);
      data.profile.birthday = new Date(data.profile.birthday);
      if (data.phone && data.phone > '') {
        data.phones = [data.phone];
      }

      if (data.name && data.name > '') {
        data.names = [data.name.toUpperCase()];
      }

      var sameProfile = await ProfileController.CheckProfile(data.profile, true);
      // if (sameProfile)
      //   return Helper.successHandler(
      //     res,
      //     false,
      //     500,
      //     {},
      //     {
      //       name: "SameProfile",
      //       status: 500,
      //       message: "Same Profile"
      //     }
      //   );

      var updatedProfile = await ProfileModel.Model.update(
        {
          _id: data.profile._id
        },
        {
          $set: data.profile
        }
      );

      // Update Main profile
      if (data.profile.relationship == 'owner') {
        var updateMain = await ProfileController.UpdateOwner(null, data.profile._id);
      }

      var service = await HealthServiceModel.Model.findById(order.service);
      console.log('service ==', service);
      // Update Service
      if (invoice.payment != 'prepay' && order.status != 2 && service && service.categoryType != 'normal') {
        var paraclinicals = data.paraclinicals;
        for (var i = 0; i < paraclinicals.length; i++) {
          var para = paraclinicals[i];
          if (para.edit) {
            console.log('para.inv_item ', para.inv_item);
            var invItem = await InvoiceItemModel.Model.findById(para.inv_item._id);
            invItem.amount_origin = para.inv_item.amount_origin;
            invItem.amount_discount = para.inv_item.amount_discount;
            invItem.amount_total = para.inv_item.amount_total;
            var invItemId = invItem._id;
            delete invItem._id;
            var updated = await InvoiceItemModel.Model.update(
              {
                _id: invItemId
              },
              {
                $set: invItem
              }
            );
            console.log('updated invocie item', updated);
            var updateParaclinical = await ParaclinicalModel.Model.update(
              {
                _id: para._id
              },
              {
                $set: {
                  services: para.services
                }
              }
            );
          }

          if (para.add) {
            var serviceFind = await ServiceModel.FindOneByIDWithPromise(para.services[0].service_id);
            console.log('serviceFind ', serviceFind ? true : false);
            var newParaclinical = new ParaclinicalModel.Model();
            newParaclinical.services = [serviceFind[0]];
            newParaclinical.total = para.inv_item.amount_origin;
            newParaclinical.profile = data.profile._id;
            newParaclinical.patient = order.user;
            newParaclinical.categoryType = 'examination';
            newParaclinical.order = order._id;
            var createdParac = await ParaclinicalModel.Model.create(newParaclinical);
            console.log('screatedParac  ', createdParac ? true : false);
            var newInvItem = new InvoiceItemModel.Model();
            newInvItem.order = order._id;
            newInvItem.invoice = invoice._id;
            newInvItem.paraclinical = createdParac._id;
            newInvItem.amount_origin = para.inv_item.amount_origin;
            newInvItem.amount_discount = para.inv_item.amount_discount;
            newInvItem.amount_total = para.inv_item.amount_total;
            var createdInv = await InvoiceItemModel.Model.create(newInvItem);
            console.log(' createdInv  ', createdInv);
            order.paraclinicals.push(createdParac._id);
            invoice.inv_items.push(createdInv._id);
          }

          if (para.delete) {
            var updateParaclinical = await ParaclinicalModel.Model.update(
              {
                _id: para._id
              },
              {
                $set: {
                  deleted: true
                },
                addToSet: {
                  update: {
                    user: user._id,
                    time: new Date()
                  }
                }
              }
            );

            console.log('updateParaclinical ', updateParaclinical);
            order.paraclinicals.splice(order.paraclinicals.indexOf(para._id), 1);
            var cancel = await ParaclinicalModel.Model.update(
              {
                _id: para._id
              },
              {
                $set: {
                  paraclinical_status: 'cancel',
                  cancel_by: 'droh'
                }
              }
            );
            var updatedInvItem = await InvoiceItemModel.Model.update(
              {
                _id: para.inv_item._id
              },
              {
                $set: {
                  status: 'cancel'
                },
                $addToSet: {
                  update: {
                    user: user.id,
                    time: new Date()
                  }
                }
              }
            );

            if (invoice.inv_items.indexOf(para.inv_item._id) > -1) {
              invoice.inv_items.splice(invoice.inv_items.indexOf(para.inv_item._id), 1);
            }
          }
        }
      }

      console.log('invoice.inv_items ', invoice.inv_items);

      var invItem = await InvoiceItemModel.Model.find({
        _id: {
          $in: invoice.inv_items
        },
        status: {
          $ne: 'cancel'
        }
      });

      var subInv = await InvoiceItemModel.Model.find({
        _id: {
          $in: invoice.sub_invs
        }
      });

      var originMoney = 0;
      var discount = 0;

      invItem.forEach(item => {
        originMoney += item.amount_origin;
        discount += item.amount_discount;
      });

      console.log('invItem ', invItem);

      subInv.forEach(item => {
        originMoney += item.originMoney;
        discount += item.discountMoney;
      });

      if (service && service.categoryType != 'normal') {
        invoice.originCredit = invoice.originMoney = originMoney;
        invoice.discountMoney = invoice.discountCredit = discount;
        invoice.totalCredit = invoice.totalMoney = originMoney - discount;
      }

      var invoiceId = invoice._id;
      delete invoice._id;

      invoice.modified_time = new Date();
      var updatedInvoice = await InvoiceModel.Model.update(
        {
          _id: invoiceId
        },
        {
          $set: invoice
        }
      );
      if (data.status == 2) {
        order.user_confirm = user._id;
        order.confirm_time = new Date();
      }
      if (data.status == 4) order.cancel_by = 'droh';
      if (data.order_status) {
        order.order_status = data.order_status;
      }

      if (root && order.status == 2 && data.status == 1 && invoice.payment != 'prepay') {
        // Change
        var changeStatusWait = await OrderModel.Model.update(
          {
            _id: order._id
          },
          {
            $set: {
              status: 1
            }
          }
        );
        var changePara = await ParaclinicalModel.Model.update(
          {
            order: order._id
          },
          {
            $set: {
              status: 3
            }
          },
          {
            multi: true
          }
        );
      } else {
        order.status = data.status;

        var id = order._id;
        delete order.update._id;
        console.log('order.confirm_time ==', order.confirm_time);
        var updateOrder = await OrderModel.Model.update(
          {
            _id: id
          },
          {
            $set: order
          }
        );
        if (order.status == 2)
          var paraclinical = await ParaclinicalModel.Model.update(
            {
              order: id
            },
            {
              $set: {
                paraclinical_status: 'registed',
                status: 4
              }
            },
            {
              multi: true
            }
          );
        else if (order.status == 4)
          var paraclinical = await ParaclinicalModel.Model.update(
            {
              order: id
            },
            {
              $set: {
                paraclinical_status: 'cancel'
              }
            },
            {
              multi: true
            }
          );
      }
      // Check change paid invoice
      if (
        data.paid == true &&
        invoice.status == 'new' &&
        order.order_status != 'registed' &&
        order.order_status != 'cancel'
      ) {
        var updatePaid = await InvoiceModel.Model.update(
          {
            _id: invoice._id
          },
          {
            status: 'paid',
            user_paid: user._id,
            paid_from_admin: true
          }
        );
        console.log('updatePaid ==', updatePaid);
      }

      if (data.status == 3 || data.status == 4) {
        if (invoice.payment == 'postpaid') {
          if (invoice.status != 'cancel') {
            var updatePaid = await InvoiceModel.Model.update(
              {
                _id: invoice._id
              },
              {
                status: 'cancel'
              }
            );
            console.log('updatePaid cancel ==', updatePaid);
          }
        } else {
          if (invoice && invoice.status == 'paid' && invoice.cashType == 'out' && !invoice.isRefund) {
            var refundInvoice = CreateInvoice(
              'refund_service',
              'in',
              'prepay',
              invoice.totalMoney,
              invoice.totalCredit,
              req.user._id,
              order.user
            );
            refundInvoice.invoiceRefund = invoice._id;
            refundInvoice.service = invoice.service;
            refundInvoice.order = invoice.order;
            let tempOrder = {
              ...order._doc
            };
            refundInvoice.lixiRefund = tempOrder.is_lixi ? true : false;
            let historyInfo = await LixiHistoryModel.findOne({
              _id: tempOrder.historyId
            });
            refundInvoice.lixiFromUser = historyInfo.fromUser;
            var newInvoice = await InvoiceModel.Model.create(refundInvoice);
            if (newInvoice) {
              var result = await InvoiceService.PaymentInvoice(newInvoice._id);
              if (result) {
                console.log('result == ', result);
                result = await InvoiceModel.Model.update(
                  {
                    _id: invoice._id
                  },
                  {
                    $set: {
                      isRefund: true
                    }
                  }
                );

                console.log(result);
              }
            }
          }
        }
      }
      //console.log("update -===",updateOrder)
      Helper.successHandler(res, true, 200, updateOrder);
    } catch (ex) {
      console.error(ex);
      Helper.successHandler(
        res,
        false,
        500,
        {},
        {
          name: 'ProblemData',
          status: 500,
          message: 'Problem with data'
        }
      );
    }
  },

  CreateV2: async function(req, res, next) {
    try {
      var data = req.body.one_health_msg;
      if (!data || !data.user) return Helper.successHandler(res, false, 403, {}, ErrUtil.GetERR('InvalidFormat', 'en'));
      // Update profile

      var user = await UserModel.Model.findById(data.user);
      var profileId = data.profile._id;
      delete data.profile._id;
      var routeUpdateProfile = '/profiles/:id';
      if (data.profile.name) {
        var updatedProile = await Helper.RequestPromise({
          url: Config.url_server + routeUpdateProfile.replace(':id', profileId),
          method: 'PUT',
          body: {
            one_health_msg: data.profile
          },
          json: true,
          headers: {
            oh_token: user.token
          }
        });

        console.log('updateProfile == ', updatedProile);
        if (!updatedProile || updatedProile.result == 'false')
          return Helper.successHandler(res, false, 500, {}, updatedProile.error);
      }

      // Find newest profile
      var profile = await ProfileModel.Model.findOne({
        _id: profileId
      });
      //console.log("profile before == ",profile);
      if (data.source && data.source == 'drkhoa') {
        if (profile && (!profile.drkhoa || !profile.drkhoa.patient_code || profile.drkhoa.patient_code == '')) {
          //============= Check HIS old profiles ============
          if (data.check_his_profiles) {
            var his_profiles = null;
            if (data.source && data.source == 'drkhoa') {
              console.log('DRKHOA === RUNNing');
              var HIS_SERVER = cosntApp.ENV == 'dev' ? cosntApp.DRKHOA_DEV : cosntApp.DRKHOA_LIVE;
              his_profiles = await Helper.RequestPromise({
                url: HIS_SERVER + cosntApp.HIS_PROFILES_FIND,
                method: 'POST',
                body: {
                  name: profile.last_name + ' ' + profile.first_name,
                  date_of_birth: moment(profile.birthday).format('YYYY/MM/DD'),
                  gender: profile.sex,
                  phone_number: profile.phone ? profile.phone : '',
                  bhyt_number: '',
                  cmnd: ''
                },
                json: true,
                headers: {
                  appKey: cosntApp.DRKHOA_TOKEN
                }
              });
            }

            if (!his_profiles || his_profiles.success == 'false' || !his_profiles.success)
              return Helper.successHandler(
                res,
                false,
                500,
                {},
                {
                  name: 'HIS_ERROR',
                  message: his_profiles.error.message
                }
              );

            if (his_profiles.data.length > 0)
              return Helper.successHandler(
                res,
                false,
                500,
                {},
                {
                  name: 'HIS_PROFILES',
                  message: '',
                  data: his_profiles.data
                }
              );
          }
          //=================================================

          console.log('Reg HIS there');
          console.log("data.hasOwnProperty('check_his_profiles') =====", data.hasOwnProperty('check_his_profiles'));
          console.log('data.check_his_profiles =====', data.check_his_profiles);
          var regHisRoute = '/profiles/:id/patient_code';
          var updatedProile = await Helper.RequestPromise({
            url: Config.url_server + regHisRoute.replace(':id', profile.id),
            method: 'POST',
            body: {
              one_health_msg: {
                profile: profile,
                not_check_exist: data.hasOwnProperty('check_his_profiles') && !data.check_his_profiles ? true : false,
                source: data.source
              }
            },
            qs: {
              source: 'drkhoa'
            },
            json: true,
            headers: {
              oh_token: user.token
            }
          });

          console.log('reg HIS ', updatedProile);
        }
      } else {
        if (
          profile &&
          (!profile.his_profile || !profile.his_profile.patient_code || profile.his_profile.patient_code == '')
        ) {
          //============= Check HIS old profiles ============
          if (data.check_his_profiles) {
            var his_profiles = null;

            var HIS_SERVER = cosntApp.ENV == 'dev' ? cosntApp.HIS_DEV : cosntApp.HIS_LIVE;
            his_profiles = await Helper.RequestPromise({
              url: HIS_SERVER + cosntApp.HIS_PROFILES_FIND,
              method: 'POST',
              body: {
                name: profile.last_name + ' ' + profile.first_name,
                date_of_birth: moment(profile.birthday).format('YYYY/MM/DD'),
                gender: profile.sex,
                phone_number: profile.phone ? profile.phone : '',
                bhyt_number: '',
                cmnd: ''
              },
              json: true,
              headers: {
                appKey: cosntApp.HIS_TOKEN
              }
            });

            if (!his_profiles || his_profiles.success == 'false' || !his_profiles.success)
              return Helper.successHandler(
                res,
                false,
                500,
                {},
                {
                  name: 'HIS_ERROR',
                  message: his_profiles.error.message
                }
              );

            if (his_profiles.data.length > 0)
              return Helper.successHandler(
                res,
                false,
                500,
                {},
                {
                  name: 'HIS_PROFILES',
                  message: '',
                  data: his_profiles.data
                }
              );
          }
          //=================================================

          console.log('Reg HIS there');
          console.log("data.hasOwnProperty('check_his_profiles') =====", data.hasOwnProperty('check_his_profiles'));
          console.log('data.check_his_profiles =====', data.check_his_profiles);
          var regHisRoute = '/profiles/:id/patient_code';
          var updatedProile = await Helper.RequestPromise({
            url: Config.url_server + regHisRoute.replace(':id', profile.id),
            method: 'POST',
            body: {
              one_health_msg: {
                profile: profile,
                not_check_exist: data.hasOwnProperty('check_his_profiles') && !data.check_his_profiles ? true : false
              }
            },
            qs: {
              source: 'hongduc'
            },
            json: true,
            headers: {
              oh_token: user.token
            }
          });

          console.log('reg HIS ', updatedProile);
        }
      }

      if (profile && profile.user.toString() != user._id.toString()) {
        let log = {
          type: '1_[Order_CreateV2]_PROFILE_DIFF_USER',
          data: {
            user: {
              _id: user._id,
              username: user.username
            },
            profile: {
              _id: profile._id,
              user: profile.user
            },
            creator: {
              _id: req.user._id
            }
          }
        };
        LogDebug.monitor(log);
        return Helper.successHandler(
          res,
          false,
          500,
          {},
          ErrUtil.GetERR('ProblemData', 'vi', 'Hồ sơ không khớp với tài khoản. Vui lòng F5 và thử lại')
        );
      }

      var route = '/order';
      var server = Config.droh_api;
      var data = {
        user: user._id,
        service: data.service,
        payment_type: 1,
        profile: profileId,
        services_reg: data.services_reg,
        serial_exam: data.serial_exam,
        source: data.source
      };

      var createOrder = await Helper.RequestPromise({
        url: server + route,
        method: 'POST',
        body: {
          one_health_msg: data
        },
        headers: {
          oh_token: user.token
        },
        json: true
      });

      if (createOrder && createOrder.result == 'true')
        return Helper.successHandler(res, true, 200, createOrder.one_health_msg);

      console.log(createOrder);
      return Helper.successHandler(res, false, 500, {}, createOrder.error);
    } catch (ex) {
      LogDebug.error(ex);
      Helper.successHandler(res, false, 500, {}, ErrUtil.GetERR('ProblemData', 'en'));
    }
  },
  SaveConlusionExam: async function(req, res, next) {
    try {
      var params = req.params;
      var data = req.body.one_health_msg;
      if (!params || !params.id || !data)
        return Helper.successHandler(res, false, 500, {}, ErrUtil.GetERR('InvalidFormat', 'en'));

      //var hisConclusion = ObjectConlusionToArray(data.his_conclusion);
      console.log('data ?', data);
      // Find Conclusion
      var para = await ParaclinicalModel.Model.find(
        {
          'services.item_type': 'consultation',
          order: params.id
        },
        {
          order: 1,
          code: 1,
          services: 1
        }
      );

      if (para && para.length > 0) {
        para = JSON.parse(JSON.stringify(para));
        para.forEach(item => {
          item.services[0].status_his = 'complete';
          his_conclude = item.services[0].his_conclude || {};
          his_conclude.data = his_conclude.data || [];
          his_conclude.data = UpdateNewConclusion(his_conclude.data, data.his_conclusion);
          his_conclude.report = {
            url: 'paraclinical/his/conclude/' + item._id
          };
          // his_conclusion['data'] = hisConclusion;
          // Valid edit or add new

          item.services[0].his_conclude = his_conclude;
          if (item.services[0].type != 'primary') {
            // Action for services primary
          }
        });

        for (var i = 0; i < para.length; i++) {
          var item = para[i];
          // Update
          console.log('item.services[0].his_conclude', item.services[0].his_conclude);
          var update = await ParaclinicalModel.Model.update(
            {
              _id: item._id
            },
            {
              $set: {
                status: 5,
                modified_time: new Date(),
                services: [item.services[0]]
              }
            }
          );

          console.log('update data ', update);
        }
      }

      var updateExam = {
        modified_time: new Date()
      };

      if (data.close) {
        updateExam.close = data.close;
      }

      var orderUpdateTime = await OrderModel.Model.update(
        {
          _id: params.id
        },
        {
          $set: updateExam,
          $addToSet: {
            noti_conclude: {
              time: new Date()
            }
          }
        }
      );

      Helper.successHandler(res, true, 200, {});
    } catch (ex) {
      console.error(ex);
      Helper.successHandler(res, false, 500, {}, ErrUtil.GetERR('ProblemData', 'en'));
    }
  },
  GET_CONCLUSION: async function(req, res, next) {
    try {
      var params = req.params;
      var query = req.query || {};
      if (!params || !params.id) return Helper.successHandler(res, false, 500, {}, ErrUtil.GetERR('InvalidFormat'));

      var order = await OrderModel.Model.findOne(
        {
          _id: params.id
        },
        {
          close: 1
        }
      );

      var para = await ParaclinicalModel.Model.findOne({
        order: params.id,
        'services.status_his': 'complete',
        'services.type': 'primary'
      });

      var resp = {
        close: order.close || false
      };
      if (para) {
        console.log('para.services[0].his_conclude ', para.services[0]);
        var service = JSON.parse(JSON.stringify(para.services[0]));
        resp.his_conclusion = service.his_conclude.data;
      }

      Helper.successHandler(res, true, 200, resp);
    } catch (ex) {
      console.error(ex);
      Helper.successHandler(res, false, 500, {}, ErrUtil.GetERR('ProblemData'));
    }
  },
  ReportService: async function(req, res, next) {
    try {
      let query = req.query || {};
      let condition = {
        categoryType: 'normal',
        status: 2
      };
      query = Helper.DefaultListOption(query);
      if (query.code) condition.code = query.code;
      if (query.inv_code) {
        let inv = await InvoiceModel.Model.findOne({
          code: query.inv_code.toUpperCase()
        });
        if (!inv)
          return Helper.successHandler(res, false, 500, ErrUtil.GetERR('ProblemData', 'vi', 'Mã hóa đơn không đúng'));

        condition.invoice = inv._id;
      }

      if (query.username_confirm) {
        let userConfrim = await UserModel.Model.findOne({
          username: query.username_confirm
        });
        if (!userConfrim)
          return Helper.successHandler(
            res,
            false,
            500,
            ErrUtil.GetERR('ProblemData', 'vi', 'tài khoản xác nhận không đúng')
          );

        condition.user_confirm = userConfrim._id;
      }

      if (query.username) {
        let userFind = await UserModel.Model.findOne({
          username: query.username
        });
        if (!userFind)
          return Helper.successHandler(res, false, 500, ErrUtil.GetERR('ProblemData', 'vi', 'Tài khoản không đúng'));

        condition.user = userFind._id;
      }

      if (query.service_code) {
        let service = await HealthServiceModel.Model.findOne(
          {
            code: query.service_code
          },
          {
            _id: 1
          }
        );
        if (!service)
          return Helper.successHandler(res, false, 500, ErrUtil.GetERR('ProblemData', 'vi', 'Dịch vụ không đúng.'));

        condition.service = service._id;
      }

      if (query.from) {
        if (!condition['$and']) {
          condition['$and'] = [];
        }
        condition['$and'].push({
          confirm_time: {
            $gte: new Date(query.from)
          }
        });
      }

      if (query.to) {
        if (!condition['$and']) {
          condition['$and'] = [];
        }
        condition['$and'].push({
          confirm_time: {
            $lte: new Date(query.to)
          }
        });
      }

      if (query.serial_code) {
        var serial = await SerialExamModel.Model.findOne({ code: query.serial_code });
        if (!serial)
          return Helper.successHandler(res, false, 500, ErrUtil.GetERR('ProblemData', 'vi', 'Mã đợt không đúng.'));

        condition.serial_exam = serial._id;
      }

      console.log('DEBUG query.payment ', query.payment);
      if (query.payment) {
        if (query.payment == 'postpaid') {
          condition['payment_type'] = 1;
        } else if (query.payment == 'prepay') {
          condition['payment_type'] = 2;
        }
      }

      if (query.export) {
        query.offset = 0;
        query.limit = 10000;
      }

      console.log('DEBUG query condition[payment_type] 2', condition['payment_type']);

      console.log('DEBUG ReportService ', condition);

      var list = await OrderModel.Model.aggregate([
        {
          $match: condition
        },
        {
          $sort: {
            confirm_time: -1
          }
        },
        {
          $skip: query.offset
        },
        {
          $limit: query.limit
        },
        {
          $lookup: {
            from: 'invoices',
            localField: 'invoice',
            foreignField: '_id',
            as: 'invoice'
          }
        },
        {
          $unwind: {
            path: '$invoice',
            preserveNullAndEmptyArrays: true
          }
        },
        {
          $lookup: {
            from: 'health_service',
            localField: 'service',
            foreignField: '_id',
            as: 'service'
          }
        },
        {
          $unwind: {
            path: '$service',
            preserveNullAndEmptyArrays: true
          }
        },
        {
          $lookup: {
            from: 'users',
            localField: 'user',
            foreignField: '_id',
            as: 'user'
          }
        },
        {
          $unwind: {
            path: '$user',
            preserveNullAndEmptyArrays: true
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
        },
        {
          $lookup: {
            from: 'users',
            localField: 'user_confirm',
            foreignField: '_id',
            as: 'user_confirm'
          }
        },
        {
          $unwind: {
            path: '$user_confirm',
            preserveNullAndEmptyArrays: true
          }
        },
        {
          $lookup: {
            from: 'series_exam',
            localField: 'serial_exam',
            foreignField: '_id',
            as: 'serial'
          }
        },
        {
          $unwind: {
            path: '$serial',
            preserveNullAndEmptyArrays: true
          }
        },
        {
          $unwind: {
            path: '$service',
            preserveNullAndEmptyArrays: true
          }
        },
        {
          $project: {
            code: 1,
            'service._id': 1,
            'service.code': 1,
            'service.title': 1,
            status: 1,
            created_time: 1,
            'user._id': 1,
            'user.username': 1,
            'user.first_name': 1,
            'user.last_name': 1,
            'profile.first_name': 1,
            'profile.last_name': 1,
            'profile.sex': 1,
            'profile.name': 1,
            'profile.birthday': 1,
            'user_confirm._id': 1,
            'user_confirm.username': 1,
            'invoice._id': 1,
            'invoice.code': 1,
            'invoice.totalCredit': 1,
            'invoice.payment': 1,
            'invoice.discountCredit': 1,
            'invoice.originCredit': 1,
            'invoice.status': 1,
            serial: 1
          }
        }
      ]);

      var count = await OrderModel.Model.count(condition);
      console.log(count);
      var reportService = await OrderModel.Model.aggregate([
        {
          $match: condition
        },
        {
          $lookup: {
            from: 'invoices',
            localField: 'invoice',
            foreignField: '_id',
            as: 'inv_payment'
          }
        },
        {
          $lookup: {
            from: 'invoices',
            localField: 'invoice',
            foreignField: 'invoiceRefund',
            as: 'inv_refund'
          }
        },
        {
          $unwind: {
            path: '$inv_payment',
            preserveNullAndEmptyArrays: true
          }
        },
        {
          $unwind: {
            path: '$inv_refund',
            preserveNullAndEmptyArrays: true
          }
        },
        {
          $group: {
            _id: null,
            origin: {
              $sum: '$inv_payment.originCredit'
            },
            discount: {
              $sum: '$inv_payment.discountCredit'
            },
            total: {
              $sum: '$inv_payment.totalCredit'
            },
            refund: {
              $sum: '$inv_refund.totalCredit'
            }
          }
        }
      ]);
      var listIdsInv = [];
      list.forEach(item => {
        if (item.invoice && item.invoice._id) listIdsInv.push(item.invoice._id);
      });

      let report = {
        count: count,
        origin: 0,
        discount: 0,
        total: 0,
        refund: 0,
        cash_basic: 0
      };

      if (reportService && reportService.length > 0) {
        report.origin = reportService[0].origin;
        report.discount = reportService[0].discount;
        report.total = reportService[0].total;
        report.refund = reportService[0].refund || 0;
        report.cash_basic = reportService[0].total - report.refund;
      }

      var invRefund = await InvoiceModel.Model.find({
        invoiceRefund: {
          $in: listIdsInv
        }
      });
      if (list && list.length > 0) list = JSON.parse(JSON.stringify(list));

      list.forEach(item => {
        let refund = invRefund.filter(i => {
          if (i.invoiceRefund && i.invoiceRefund.toString() == item.invoice._id.toString()) return true;
          else return false;
        });

        item.invoice.refund_code = [];
        item.invoice.refund_amount = 0;
        if (refund.length > 0) {
          refund.forEach(j => {
            item.invoice.refund_code.push(j.code);
            item.invoice.refund_amount += j.totalCredit;
          });
        }
      });

      list.forEach(item => {
        item.invoice.cash_basic = item.invoice.totalCredit - item.invoice.refund_amount;
      });

      if (query.export == 'excel') {
        var dataExport = {
          list: [],
          from: query.from,
          to: query.to,
          total: report.total
        };
        for (let i = 0; i < list.length; i++) {
          let item = list[i];
          dataExport.list.push({
            stt: i + 1,
            cus_username: item.user.username,
            cus_name: item.profile.name,
            cus_sex: item.profile.sex == 'male' ? 'Nam' : 'Nữ',
            cus_birthday: moment(item.profile.birthday).format('DD/MM/YYYY'),
            order_code: item.code,
            invoice_code: item.invoice.code,
            service_code: item.service.code,
            service_name: item.service.title,
            created_time: moment(item.created_time).format('DD/MM/YYYY HH:mm:ss'),
            price: item.invoice.originCredit,
            discount: item.invoice.discountCredit,
            refund: item.invoice.refund_amount,
            payment: item.invoice.totalCredit,
            user_confirm: item.user_confirm.username,
            serial_code: item.serial ? item.serial.code : '',
            serial_name: item.serial ? item.serial.name : ''
          });
        }
        console.log('This is a test ');
        console.log(JSON.stringify(dataExport));
        var filename = 'bao_cao_dv_' + moment().format('DD_MM_YYYY');
        res.setHeader('Content-Type', 'application/vnd.ms-excel');
        res.setHeader('Content-disposition', `attachment; filename=${filename}.xls`);

        var url = cosntApp.SERVER_REPORT + '/ex/bytemplatedata';
        return request({
          url: url,
          method: 'POST',
          body: { template: 'service_report_excel', data: dataExport },
          json: true
        }).pipe(res);
      }

      Helper.successHandler(res, true, 200, {
        list: list,
        count: count,
        report: report
      });
    } catch (ex) {
      console.error(ex);
      Helper.successHandler(res, false, 500, {}, ErrUtil.GetERR('ProblemData', 'vi'));
    }
  },
  CheckServiceRegisted: async function(req, res, next) {
    try {
      var { profile, user, service } = req.query;
      if (!profile || !user || !service) {
        return Helper.successHandler(res, false, 500, {}, ErrUtil.GetERR('InvalidFormat'));
      }
      var preday = moment(new Date())
        .subtract('d', 1)
        .format('YYYY-MM-DD');
      var today = moment(new Date()).format('YYYY-MM-DD');

      var options = {
        service,
        profile,
        user,
        $and: [
          { created_time: { $gte: new Date(preday + 'T17:00:00.000Z') } },
          { created_time: { $lt: new Date(today + 'T17:00:00.000Z') } }
        ],
        status: { $in: [1, 2] }
      };
      console.log('options', options);
      var result = await OrderModel.Model.find(options)
        .sort({ created_time: -1 })
        .limit(1);

      console.log('=================== RESULT ====================');
      console.log(result);
      console.log('============');

      if (result.length > 0) {
        return Helper.successHandler(res, true, 200, result);
      }

      return Helper.successHandler(res, true, 200, false);
    } catch (ex) {
      console.error(ex);
      Helper.successHandler(res, false, 500, {}, ErrUtil.GetERR('ProblemData'));
    }
  },
  CheckHisServicesRegisted: async function(req, res, next) {
    try {
      let data = req.body.one_health_msg;
      let search_date = moment(new Date()).format('YYYY/MM/DD');
      if (!data.profile || !data.list_service || data.list_service.length == 0) {
        throw new CustomError('InvalidFormat');
      }

      let profile = await ProfileModel.Model.findById(data.profile);
      if (!profile) {
        throw new CustomError('ProblemData', 'vi', 'Không tìm thấy hồ sơ');
      }

      var HIS_SERVER = cosntApp.ENV == 'dev' ? cosntApp.HIS_DEV : cosntApp.HIS_LIVE;
      if (data.source && data.source == 'drkhoa')
        HIS_SERVER = cosntApp.ENV == 'dev' ? cosntApp.DRKHOA_DEV : cosntApp.DRKHOA_LIVE;
      //========= Get Patient Id ======
      var his_profile = await Helper.RequestPromise({
        url: HIS_SERVER + cosntApp.HIS_PROFILES_FIND,
        method: 'POST',
        body: {
          patient_code: profile.his_profile.patient_code
        },
        json: true,
        headers: {
          appKey: cosntApp.HIS_TOKEN
        }
      });

      if (!his_profile || !his_profile.data[0]) {
        throw new CustomError('ProblemData', 'vi', 'Không tìm thấy thông tin hồ sơ từ hệ thống HIS');
      }

      if (!his_profile.success) {
        throw new CustomError('ProblemData', 'vi', 'Lỗi từ HIS: ' + patient.error.message);
      }

      his_profile = his_profile.data[0];
      //===============================

      //============= Check HIS old profiles ============
      var his_services = await Helper.RequestPromise({
        url: HIS_SERVER + cosntApp.HIS_SERVICES_HISTORY,
        method: 'POST',
        body: {
          patient_id: his_profile.person_id,
          // service_code: "CT-bung" ,   // [Option]
          create_date: search_date // YYYY/MM/DD // [Option]
        },
        json: true,
        headers: {
          appKey: cosntApp.HIS_TOKEN
        }
      });
      //=================================================

      // his_services =  {
      //   success: true,
      //   data: [
      //     {
      //       cancel: 0,
      //       code: "Do ?i?n tim (ECG)",
      //       created: "2019-10-09T09:51:36.000Z",
      //       doctor_id: 0,
      //       enum_examination_type: 1,
      //       enum_patient_type: 2,
      //       examination_type_id: 1,
      //       is_today: false,
      //       item_id: 10565,   // service_id
      //       name: null,
      //       paid: 1,
      //       paid_ins: 0,
      //       s_name: "?i?n t?m ??",
      //       s_type: "tdcn_dt",
      //       selected_service_id: 0,
      //       third_party_item_id: "",
      //       ti_create_date: "2019-10-09T10:51:20.000Z",
      //       ti_examination_type_id: 1,
      //       ti_status: "open",
      //       ticket_id: 43937681,
      //       ticket_item_id: 43941503,
      //       tk_name: "PDV 2019-10-09",
      //       yeu_cau: 0,
      //     },
      //   ],
      //   error: {
      //     code: 200,
      //     message: "Success"
      //   }
      // }

      console.log('his_services =====');
      console.log(JSON.stringify(his_services));

      if (!his_services || !his_services.success || !his_services.data || his_services.data.length == 0) {
        return Helper.successHandler(res, true, 200, true);
      }

      his_services = his_services.data;
      let list_registed = [];
      for (var i = 0; i < his_services.length; i++) {
        let service = his_services[i];
        if (data.list_service.includes(service.item_id)) {
          list_registed.push(service);
        }
      }

      return Helper.successHandler(
        res,
        false,
        500,
        {},
        {
          name: 'HIS_SERVICE_REGISTED',
          message: '',
          data: his_services
        }
      );
    } catch (ex) {
      LogDebug.error(ex);
      Helper.exceptionHandler(res, ex);
    }
  },
  CancelByAdmin: async function(req, res, next) {
    try {
      var params = req.params || {};
      var data = req.body.one_health_msg || {};
      //{"one_health_msg":{"cancel_all":false , list_para : []}}
      if (!params.id) return Helper.successHandler(res, false, 500, {}, ErrUtil.GetERR('InvalidFormat', 'vi'));

      var order = await OrderModel.Model.findOne({ _id: params.id });
      var inv = await InvoiceModel.Model.findOne({ order: order._id });
      if (inv.payment == 'prepay')
        return Helper.successHandler(
          res,
          false,
          500,
          {},
          ErrUtil.GetERR('ProblemData', 'vi', 'Thanh toán trả trước cần phải hoàn tiền.')
        );
      if (
        order.categoryType == 'examination' ||
        order.categoryType == 'request_paraclinical' ||
        order.categoryType == 'out_hospital'
      ) {
        if (data.cancel_all) {
          // Update cancel
          var updateCancel = await InvoiceModel.Model.update(
            { order: order._id, status: 'paid' },
            {
              $set: {
                status: 'cancel'
              }
            }
          );

          var updateOrder = await OrderModel.Model.update(
            { _id: order._id },
            {
              $set: {
                order_status: 'cancel',
                status: 4
              }
            }
          );

          var paraclinicalUpdate = await ParaclinicalModel.Model.updateMany(
            { order: order._id },
            {
              $set: {
                paraclinical_status: 'cancel',
                status: 6
              }
            }
          );
        } else {
          // Update cancel
          var invItems = await InvoiceItemModel.Model.find({
            paraclinical: {
              $in: data.list_para
            }
          });

          var total = 0;
          var discount = 0;
          var origin = 0;
          invItems.forEach(i => {
            total += i.amount_total;
            discount += i.amount_discount;
            origin += i.amount_origin;
          });

          var invoice = await InvoiceModel.Model.findOne({ order: order._id });
          invoice.totalCredit = invoice.totalMoney = invoice.totalCredit - total;

          invoice.discountMoney = invoice.discountCredit = invoice.discountCredit - discount;
          invoice.originCredit = invoice.originMoney = invoice.originCredit - origin;
          delete invoice._id;
          var updateInv = await InvoiceModel.Model.update({ _id: invoice._id }, { $set: invoice });

          var paraclinicalUpdate = await ParaclinicalModel.Model.updateMany(
            {
              order: order._id,
              _id: {
                $in: data.list_para
              }
            },
            {
              $set: {
                paraclinical_status: 'cancel',
                status: 6
              }
            }
          );
        }
      } else {
      }

      Helper.successHandler(res, true, 200, {});
    } catch (ex) {
      LogDebug.error(ex);
      Helper.successHandler(res, false, 500, {}, ErrUtil.GetERR('ProblemData', 'en'));
    }
  }
};

async function CancelParaclincal(orderId, payment_type) {
  try {
    var status = 'cancel';
    if (payment_type == 'prepay') status = 'refund';
    var result = await ParaclinicalModel.Model.update(
      {
        order: orderId
      },
      {
        $set: {
          paraclinical_status: status
        }
      },
      {
        multi: true
      }
    );
  } catch (ex) {
    console.log(ex);
    return false;
  }

  return true;
}

function ConvertNameToLastFrist(name) {
  var arrName = name.split(' ');
  var firstName = arrName[arrName.length - 1].trim();
  var lastName = '';
  var symbol = '';
  for (var i = 0; i < arrName.length - 1; i++) {
    lastName += symbol + arrName[i];
    symbol = ' ';
  }

  return {
    last_name: lastName,
    first_name: firstName
  };
}

function ObjectConlusionToArray(data) {
  var dataReturn = [];
  if (data.tieu_su) {
    dataReturn.push({
      type: 'tieu_su',
      doctor_name: data.tieu_su.doctor_name,
      doctor_id: data.tieu_su.doctor_id ? data.tieu_su.doctor_id : null,
      droh_id: mongoose.Types.ObjectId(data.tieu_su.doctor_id),
      droh: data.droh ? true : false, // if true is doctor OH,
      content: JSON.stringify(data.tieu_su)
    });
  }

  if (data.kham_noi) {
    dataReturn.push({
      type: 'kham_noi',
      doctor_name: data.kham_noi.doctor_name,
      doctor_id: data.kham_noi.doctor_id ? data.kham_noi.doctor_id : null,
      droh_id: mongoose.Types.ObjectId(data.kham_noi.doctor_id),
      droh: data.droh ? true : false, // if true is doctor OH,
      content: JSON.stringify(data.kham_noi)
    });
  }

  if (data.kham_ngoai) {
    dataReturn.push({
      type: 'kham_ngoai',
      doctor_name: data.kham_ngoai.doctor_name,
      doctor_id: data.kham_ngoai.doctor_id ? data.kham_ngoai.doctor_id : null,
      droh_id: mongoose.Types.ObjectId(data.kham_ngoai.doctor_id),
      droh: data.droh ? true : false, // if true is doctor OH,
      content: JSON.stringify(data.kham_ngoai)
    });
  }

  if (data.kham_tl) {
    dataReturn.push({
      type: 'kham_tl',
      doctor_name: data.kham_tl.doctor_name,
      doctor_id: data.kham_tl.doctor_id ? data.kham_tl.doctor_id : null,
      droh_id: mongoose.Types.ObjectId(data.kham_tl.doctor_id),
      droh: data.droh ? true : false, // if true is doctor OH,
      content: JSON.stringify(data.kham_tl)
    });
  }

  if (data.kham_mat) {
    dataReturn.push({
      type: 'kham_mat',
      doctor_name: data.kham_mat.doctor_name,
      doctor_id: data.kham_mat.doctor_id ? data.kham_mat.doctor_id : null,
      droh_id: mongoose.Types.ObjectId(data.mat.doctor_id),
      droh: data.droh ? true : false, // if true is doctor OH,
      content: JSON.stringify(data.kham_mat)
    });
  }

  if (data.kham_san) {
    dataReturn.push({
      type: 'kham_san',
      doctor_name: data.kham_san.doctor_name,
      doctor_id: data.kham_san.doctor_id ? data.kham_san.doctor_id : null,
      droh_id: mongoose.Types.ObjectId(data.kham_san.doctor_id),
      droh: data.droh ? true : false, // if true is doctor OH,
      content: JSON.stringify(data.kham_san)
    });
  }

  if (data.kham_tmh) {
    dataReturn.push({
      type: 'kham_tmh',
      doctor_name: data.kham_tmh.doctor_name,
      doctor_id: data.kham_tmh.doctor_id ? data.kham_tmh.doctor_id : null,
      droh_id: mongoose.Types.ObjectId(data.kham_tmh.doctor_id),
      droh: data.droh ? true : false, // if true is doctor OH,
      content: JSON.stringify(data.kham_tmh)
    });
  }

  if (data.kham_rhm) {
    dataReturn.push({
      type: 'kham_rhm',
      doctor_name: data.kham_rhm.doctor_name,
      doctor_id: data.kham_rhm.doctor_id ? data.kham_rhm.doctor_id : null,
      droh_id: mongoose.Types.ObjectId(data.kham_rhm.doctor_id),
      droh: data.droh ? true : false, // if true is doctor OH,
      content: JSON.stringify(data.kham_rhm)
    });
  }

  if (data.can_lam_san) {
    dataReturn.push({
      type: 'can_lam_san',
      doctor_name: data.can_lam_san.doctor_name,
      doctor_id: data.can_lam_san.doctor_id ? data.can_lam_san.doctor_id : null,
      droh_id: mongoose.Types.ObjectId(data.can_lam_san.doctor_id),
      droh: data.droh ? true : false, // if true is doctor OH,
      content: JSON.stringify(data.can_lsam_san)
    });
  }

  if (data.ket_luan) {
    dataReturn.push({
      type: 'ket_luan',
      doctor_name: data.ket_luan.doctor_name,
      doctor_id: data.ket_luan.doctor_id ? data.ket_luan.doctor_id : null,
      droh_id: mongoose.Types.ObjectId(data.ket_luan.doctor_id),
      droh: data.droh ? true : false, // if true is doctor OH,
      content: JSON.stringify(data.ket_luan)
    });
  }

  return dataReturn;
}

function UpdateNewConclusion(data, conclude) {
  try {
    let conclusion = {
      ...conclude
    };
    // data Array conclusion
    if (data.length > 0) {
      for (var i = 0; i < data.length; i++) {
        var item = data[i];
        if (conclusion[item.type]) {
          // Edit
          var pushData = {
            type: item.type,
            doctor_name: conclusion[item.type].doctor_name,
            doctor_id: conclusion[item.type].doctor_id ? conclusion[item.type].doctor_id : null,
            droh_id: mongoose.Types.ObjectId(conclusion[item.type].doctor_id),
            droh: conclusion[item.type].droh ? true : false, // if true is doctor OH,
            content: JSON.stringify(conclusion[item.type])
          };
          data[i] = pushData;
          delete conclusion[item.type];
        }
      }
      // Add
      for (var key in conclusion) {
        var pushData = {
          type: key,
          doctor_name: conclusion[key].doctor_name,
          doctor_id: conclusion[key].doctor_id ? conclusion[key].doctor_id : null,
          droh_id: mongoose.Types.ObjectId(conclusion[key].doctor_id),
          droh: conclusion[key].droh ? true : false, // if true is doctor OH,
          content: JSON.stringify(conclusion[key])
        };

        data.push(pushData);
      }
    } else {
      data = ObjectConlusionToArray(conclusion);
    }
  } catch (ex) {
    console.error(ex);
  }
  return data;
}

module.exports = OrderController;
