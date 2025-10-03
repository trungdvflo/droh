/**
 * Created by Admin on 4/13/2017.
 */
var Helper = require('../helper/helper');
var PaymentHisModel = require('../models/payment_his');
var listModels = require('../schema');
var AccountModel = require('../models/account');
var InvoiceModel = require('../models/invoice');
var InvoiceItemModel = require('../models/invoice_item');
var CallHistoryModel = require('../models/call_history');
var mongoose = require('mongoose');
var OHHelper = require('./oh_card');
var MongoClient = require('mongodb').MongoClient;
var InvoiceService = require('../service/invoice');
const hisTypes = require('../HIS_API/collect_pay/his_config').hisInvoiceType;
//var async = require('asyncawait/async');
//var await = require('asyncawait/await');

var logger = require('./logger');
var logHelper = {
  funcName: '',
  fileName: 'transaction',
  type: 'transaction'
};
var logObj = '';

var recalFindInvoice = function(condition, time) {
  return new Promise(function(resolve, reject) {
    time = time | 1000;
    setTimeout(function() {
      return InvoiceModel.Model.findOne(condition)
        .then(function(result) {
          resolve(result);
        })
        .catch(function(error) {
          reject(error);
        });
    }, time);
  });
};

async function funcWaitPending(condition, time) {
  return await recalFindInvoice(condition, time);
}

async function createInvoice(condition, user) {
  console.log(' createInvoice user ', user);
  var newInvoice = new InvoiceModel.Model();
  newInvoice.user = user._id || user;
  newInvoice.creator = user._id || user;
  newInvoice.payment = 'prepay';
  if (condition.cashType == 'out') {
    switch (condition.invoiceType) {
      case 'service':
        var info = await listModels['order'].findById(condition.service);
        console.log('info id  === ', info);
        if (!info) return false;
        newInvoice.service = info.service;
        newInvoice.order = info._id;
        newInvoice.cashType = condition.cashType;
        newInvoice.invoiceType = 'service';
        newInvoice.originCredit = newInvoice.totalCredit = info.credit;
        newInvoice.originMoney = newInvoice.totalMoney = info.amount;
        break;
      case 'prescription':
        var info = await listModels['prescription'].findById(condition.prescription);
        console.log('info id  === ', info);
        if (!info) return false;
        newInvoice.prescription = info._id;
        newInvoice.cashType = condition.cashType;
        newInvoice.invoiceType = 'prescription';
        newInvoice.originCredit = newInvoice.totalCredit = info.total_credit || info.total;
        newInvoice.originMoney = newInvoice.totalMoney = info.total;
        break;
      case 'paraclinical':
        var info = await listModels['paraclinical'].findById(condition.paraclinical);
        console.log('info id  === ', info);
        if (!info) return false;
        newInvoice.paraclinical = info._id;
        newInvoice.cashType = condition.cashType;
        newInvoice.invoiceType = 'paraclinical';
        newInvoice.originCredit = newInvoice.totalCredit = info.total_credit || info.total;
        newInvoice.originMoney = newInvoice.totalMoney = info.total;
        break;
      case 'appointment':
        var info = await listModels['appointment'].findById(condition.appointment);
        console.log('info id  === ', info);
        if (!info) return false;
        newInvoice.appointment = info._id;
        newInvoice.cashType = condition.cashType;
        newInvoice.invoiceType = 'appointment';
        newInvoice.originCredit = newInvoice.totalCredit = info.total_credit || info.total;
        newInvoice.originMoney = newInvoice.totalMoney = info.total;
        break;
      case 'chat':
        var payForChat = 30;
        if (cash_info && cash_info.chat && cash_info.chat.cash_out) {
          payForChat = cash_info.chat.cash_out;
        }
        var info = await listModels['room_list'].findById(condition.chat);
        console.log('info id  === ', info);
        if (!info) return false;
        newInvoice.chat = info._id;
        newInvoice.cashType = condition.cashType;
        newInvoice.invoiceType = 'chat';
        newInvoice.originCredit = newInvoice.totalCredit = payForChat;
        newInvoice.originMoney = newInvoice.totalMoney = payForChat;
        break;
      case 'call_his':
        var info = await listModels['call_history'].findById(condition.callHistory);
        console.log('info id  === ', info);
        if (!info) return false;
        var payForCallVideo = info.duration * cash_info.video_call.credit_per_secord;
        newInvoice.callHistory = info._id;
        newInvoice.cashType = condition.cashType;
        newInvoice.invoiceType = 'call_his';
        newInvoice.originCredit = newInvoice.totalCredit = payForCallVideo;
        newInvoice.originMoney = newInvoice.totalMoney = payForCallVideo;
        break;
    }
  } else if (condition.cashType == 'in') {
    switch (condition.invoiceType) {
      case 'appointment':
        var default_rate = 1;
        if (cash_info.appointment) {
          if (cash_info.appointment.refund) {
            default_rate = cash_info.appointment.refund;
          }
        }
        var info = await listModels['appointment'].findById(condition.appointment);
        console.log('info id  === ', info);
        if (!info) return false;
        newInvoice.appointment = info._id;
        newInvoice.cashType = condition.cashType;
        newInvoice.invoiceType = 'appointment';
        newInvoice.originCredit = newInvoice.totalCredit = Math.floor((info.total_credit || info.total) * default_rate);
        newInvoice.originMoney = newInvoice.totalMoney = Math.floor(info.total * default_rate);
        break;
      case 'chat':
        var creditCash = cash_info.chat.cash_in;
        var info = await listModels['room-list'].findById(condition.chat);
        console.log('info id  === ', info);
        if (!info) return false;
        newInvoice.chat = info._id;
        newInvoice.cashType = condition.cashType;
        newInvoice.invoiceType = 'chat';
        newInvoice.originCredit = newInvoice.totalCredit = creditCash;
        newInvoice.originMoney = newInvoice.totalMoney = creditCash;
        break;
      case 'call_his':
        var info = await listModels['call_history'].findById(condition.callHistory);
        console.log('info id  === ', info);
        if (!info) return false;
        var payForCallVideo = info.duration * cash_info.video_call.credit_per_secord;

        var result = await CallHistoryModel.StatInMonthMinByDoctorIDV2(paymentCashIn.user._id);
        var rate = 40;
        if (result.length > 0 && cash_info.video_call.limit) {
          for (var i = 0; i < cash_info.video_call.limit.length; i++) {
            if (
              result[0].total_sec >= cash_info.video_call.limit[i].min &&
              result[0].total_sec <= cash_info.video_call.limit[i].max
            ) {
              rate = cash_info.video_call.limit[i].rate;
            }
          }
        }

        credit = Math.floor((credit * rate) / 100);
        newInvoice.callHistory = info._id;
        newInvoice.cashType = condition.cashType;
        newInvoice.invoiceType = 'call_his';
        newInvoice.originCredit = newInvoice.totalCredit = credit;
        newInvoice.originMoney = newInvoice.totalMoney = credit;
        break;
    }
  }

  if (newInvoice.invoiceType) {
    var invoice = await InvoiceModel.Model.create(newInvoice);
    return invoice;
  }

  return false;
}
var ReturnInvoice = async function(in_out, cash, accountid) {
  console.log('ReturnInvoice call ', in_out, cash, accountid);
  try {
    var accountInfo = await AccountModel.Model.findOne({
      _id: accountid
    });

    if (cash.cash.invoice)
      return await InvoiceModel.Model.findOne({
        _id: cash.cash.invoice
      });

    var condition = {
      status: 'new'
    };

    if (in_out == 'out') {
      if (cash.cash.sale_prescription)
        condition = {
          sale_prescription: cash.cash.sale_prescription,
          invoiceType: 'sale_prescription'
        };

      if (cash.cash.order)
        condition = {
          service: cash.cash.order,
          invoiceType: 'service'
        };

      if (cash.cash.paraclinical)
        condition = {
          paraclinical: cash.cash.paraclinical,
          invoiceType: 'paraclinical'
        };

      if (cash.cash.room_chat)
        condition = {
          chat: cash.cash.room_chat,
          invoiceType: 'chat'
        };
      if (cash.cash.call_history)
        condition = {
          callHistory: cash.cash.call_history,
          invoiceType: 'call_his'
        };

      if (cash.cash.appointment)
        condition = {
          appointment: cash.cash.appointment,
          invoiceType: 'appointment'
        };
      condition.cashType = 'out';
    } else {
      if (cash.type == 9) {
        // Refund
        condition.isRefund = true;
        if (cash.cash.prescription)
          condition = {
            prescription: cash.cash.prescription,
            invoiceType: 'prescription'
          };

        if (cash.cash.order)
          condition = {
            service: cash.cash.order,
            invoiceType: 'service'
          };

        if (cash.cash.paraclinical)
          condition = {
            paraclinical: cash.cash.paraclinical,
            invoiceType: 'paraclinical'
          };

        if (cash.cash.room_chat)
          condition = {
            chat: cash.cash.room_chat,
            invoiceType: 'chat'
          };
      } else {
        if (cash.cash.serial)
          condition = {
            ohSerial: cash.cash.serial,
            invoiceType: 'oh_card'
          };

        if (cash.cash.napas)
          condition = {
            napas: cash.cash.napas,
            invoiceType: 'napas'
          };

        if (cash.cash.order)
          condition = {
            service: cash.cash.order,
            invoiceType: 'service'
          };

        if (cash.cash.room_chat)
          condition = {
            chat: cash.cash.room_chat,
            invoiceType: 'chat'
          };

        if (cash.cash.call_history)
          condition = {
            callHistory: cash.cash.call_history,
            invoiceType: 'call_his'
          };

        if (cash.cash.one_pay)
          condition = {
            callHistory: cash.cash.one_pay,
            invoiceType: 'one_pay'
          };

        if (cash.cash.appointment)
          condition = {
            appointment: cash.cash.appointment,
            invoiceType: 'appointment'
          };
      }
      condition.cashType = 'in';
    }

    condition.status = 'new';
    console.log('call invoice ', condition);
    if (cash.cash.sale_prescription) {
      const newCond = {
        invoiceType: 'sale_prescription',
        status: cash.cash.status,
        $or: [
          {
            sale_prescription: cash.cash.sale_prescription
          },
          {
            order: cash.cash.order
          }
        ]
      };
      let result = await InvoiceModel.Model.findOne(newCond);
      if (!result) {
        result = await funcWaitPending(newCond, 2000);
      }
      // Create invoice
      if (!result) {
        result = await createInvoice(newCond, accountInfo.user);
      }
      // console.log("======>test123", { newCond, result });
      // console.log("result invoice", result);
      if (result && result._id) {
        await InvoiceModel.Model.update(
          {
            _id: result._id
          },
          {
            $set: {
              user: accountInfo.user
            }
          }
        );

        return result;
      }
      return result;
    } else if (condition.invoiceType) {
      var result = await InvoiceModel.Model.findOne(condition);
      if (!result) {
        result = await funcWaitPending(condition, 500);
      }

      // Create invoice
      if (!result) {
        result = await createInvoice(condition, accountInfo.user);
      }

      console.log('result invoice', result);
      if (result && result._id) {
        var updateResult = await InvoiceModel.Model.update(
          {
            _id: result._id
          },
          {
            $set: {
              user: accountInfo.user
            }
          }
        );

        return result;
      }
    } else {
      return false;
    }
  } catch (ex) {
    console.log('ReturnInvoice ', ex);
    return false;
  }
};

var ExeScripServerWithPromise = function(func) {
  return new Promise(function(resolve, reject) {
    try {
      return mongoose.connection.db.eval(func, function(err, result) {
        if (err) {
          logger.error(err);
          reject(err);
          return;
        }
        resolve(result);
      });
    } catch (ex) {
      console.log(ex);
      reject(ex);
    }
  });
};

var PushInvoiceToRefund = function(invoice) {
  return new Promise(function(resolve, reject) {
    try {
      if (!invoice) {
        throw new Error('invoice invalid');
        return;
      }

      if (invoice.cashType != 'out' || invoice.status != 'paid') {
        return resolve(true);
      }

      switch (invoice.invoiceType) {
        case 'prescription':
          return listModels['prescription']
            .update(
              {
                _id: invoice.prescription
              },
              {
                $set: {
                  hasPaidInvoice: true
                }
              }
            )
            .then(function(result) {
              resolve(result);
            })
            .catch(function(err) {
              throw err;
            });
          break;
        case 'paraclinical':
          return listModels['paraclinical']
            .update(
              {
                _id: invoice.paraclinical
              },
              {
                $set: {
                  hasInvoice: true,
                  invoice: invoice._id
                }
              }
            )
            .then(function(result) {
              resolve(result);
            })
            .catch(function(err) {
              throw err;
            });
          break;
        case 'service':
          return listModels['order']
            .update(
              {
                _id: invoice.order
              },
              {
                $set: {
                  hasInvoice: true,
                  invoice: invoice._id
                }
              }
            )
            .then(function(result) {
              resolve(result);
            })
            .catch(function(err) {
              throw err;
            });
        case 'appointment':
          return listModels['appointment']
            .update(
              {
                _id: invoice.order
              },
              {
                $set: {
                  hasInvoice: true,
                  invoice: invoice._id
                }
              }
            )
            .then(function(result) {
              resolve(result);
            })
            .catch(function(err) {
              throw err;
            });
      }
    } catch (ex) {
      console.log(ex);
      reject(ex);
    }
  });
};

var Transaction = {
  CashIn: function(account, cash_in, callback) {
    logHelper.funcName = 'CashIn';
    logObj = Helper.NewObjLogType(logHelper);
    logger.info('call CashIn!!!', logObj);
    try {
      // Create payment state = initial
      var payment_his = {
        tran_id: cash_in.tran_id,
        user: account.tran_id,
        in_out: 1,
        cash_in: {
          type: 1
        },
        status: 1,
        balance_before: account.balance,
        value: cash_in.value,
        balance_after: account.balance + cash_in.value,
        state: 'initial'
      };
      PaymentHisModel.Create(payment_his, function(err, result) {
        if (err) {
          callback(false);
          return false;
        }

        var payment_current = result;
        // Create Payment Success -- Change state to pending
        PaymentHisModel.UpdateByID(
          payment_current._id,
          {
            state: 'pending'
          },
          function(err, result) {
            if (err) {
              PaymentHisModel.UpdateByID(
                payment_current._id,
                {
                  state: 'cancelled'
                },
                function(err, result) {
                  if (err) {
                    return false;
                  }
                }
              );
              callback(false);
              return false;
            }

            AccountModel.UpdateBalanceByID(account._id, payment_current, function(err, result) {
              if (err) {
                PaymentHisModel.UpdateByID(
                  payment_current._id,
                  {
                    state: 'cancelled'
                  },
                  function(err, result) {
                    if (err) {
                      callback(false);
                      return false;
                    }
                  }
                );
                callback(false);
                return false;
              }

              if (result.nModified == 0) {
                PaymentHisModel.UpdateByID(
                  payment_current._id,
                  {
                    state: 'cancelled'
                  },
                  function(err, result) {
                    if (err) {
                      return false;
                    }
                  }
                );
                callback(false);
                return false;
              }

              PaymentHisModel.UpdateByID(
                payment_current._id,
                {
                  state: 'applied'
                },
                function(err, result) {
                  if (err) {
                    var payment_revert = payment_current;
                    payment_revert.value = -payment_revert.value;
                    AccountModel.UpdateBalanceByID(account._id, payment_revert, function(err, result) {
                      if (err) {
                        callback(false);
                        return false;
                      }

                      if (result.nModified == 0) {
                        callback(false);
                        return false;
                      }

                      PaymentHisModel.UpdateByID(
                        payment_current._id,
                        {
                          state: 'cancelled'
                        },
                        function(err, result) {
                          if (err) {
                            return false;
                          }
                        }
                      );
                    });
                    callback(false);
                    return false;
                  }

                  var condition = {
                    _id: account.id,
                    pendingPayments: payment_current._id
                  };

                  var update_option = {
                    $pull: {
                      pendingPayments: payment_current._id
                    }
                  };

                  AccountModel.UpdateByOption(condition, update_option, function(err, result) {
                    if (err) {
                      callback(false);
                      return false;
                    }
                    if (result.nModified == 0) {
                      callback(false);
                      return false;
                    }

                    PaymentHisModel.UpdateByID(
                      payment_current._id,
                      {
                        state: 'done'
                      },
                      function(err, result) {
                        if (err) {
                          return false;
                        }
                        Helper.ConsoleLog(result.nModified);
                        if (result.nModified == 0) {
                          return false;
                        }
                        callback(true);
                        return true;
                      }
                    );
                  });
                }
              );
            });
          }
        );
      });
    } catch (ex) {
      logger.error(ex);
      callback(ex);
    }
  },
  CashInOut: async function(accountid, cash, type, tran_id, status, callback) {
    logHelper.funcName = 'CashInOut';
    logObj = Helper.NewObjLogType(logHelper);
    logger.info('call CashInOut!!!', logObj);
    try {
      // Find invoice
      var finalInvoice = null;
      var invoiceResult = await ReturnInvoice(type, cash, accountid);
      console.log('invoiceResult ', invoiceResult);
      // Check Promotion
      if (invoiceResult) {
        if (invoiceResult.status === 'paid') {
          finalInvoice = invoiceResult;
        } else {
          finalInvoice = await InvoiceService.CheckPromotionForInvoice(invoiceResult._id);
        }
      }
      console.log('finalInvoice ', finalInvoice);
      if (finalInvoice) {
        cash = {
          cash: {
            invoice: finalInvoice._id,
            invoiceCode: finalInvoice.code
          },
          value: finalInvoice.totalCredit
        };
      } else {
        return callback('Payment fail');
      }

      var func =
        'CashInOut(ObjectId("' + accountid + '"),' + JSON.stringify(cash) + ',"in","' + tran_id + '",' + status + ')';
      if (type == 'out') {
        func =
          'CashInOut(ObjectId("' +
          accountid +
          '"),' +
          JSON.stringify(cash) +
          ',"out","' +
          tran_id +
          '",' +
          status +
          ')';
      }

      Helper.ConsoleLog(func);
      mongoose.connection.db.eval(func, function(err, result) {
        if (err) {
          logger.error(err);
          callback(err);
          return;
        }
        callback(null, result);
        // Case payment with invoice
        console.log(result);
        if (result._id && cash.cash.invoice) {
          // Payment Success then update status invoice
          InvoiceModel.Model.findOneAndUpdate(
            {
              _id: cash.cash.invoice
            },
            {
              $set: {
                status: 'paid',
                modified_time: new Date(),
                useCreditPayment: true
              }
            }
          ).then(function(result) {
            console.log('Update invoice result ', result);
            InvoiceModel.Model.findOneAndUpdate(
              {
                _id: cash.cash.invoice
              },
              {
                $set: {
                  status: 'paid',
                  modified_time: new Date(),
                  useCreditPayment: true
                }
              },
              {
                new: true
              }
            ).then(function(result) {
              console.log('Update invoice result ', result);
              PushInvoiceToRefund(result)
                .then(function(result) {
                  console.log('Push invoice === ', result);
                })
                .catch(function(error) {
                  console.log(error);
                });
            });
          });
        }
      });
    } catch (ex) {
      logger.error(ex);
      callback(ex);
    }
  },
  UpdateBalancePayment: function(paymentid, balance, callback) {
    logHelper.funcName = 'UpdateBalancePayment';
    logObj = Helper.NewObjLogType(logHelper);
    logger.info('call UpdateBalancePayment!!!', logObj);
    try {
      var func = 'UpdatePaymentHistory("' + paymentid + '",' + balance + ')';
      Helper.ConsoleLog(func);
      mongoose.connection.db.eval(func, function(err, result) {
        if (err) {
          logger.error(err);
          callback(err);
          return;
        }
        callback(null, result);
      });
    } catch (ex) {
      logger.error(ex);
      callback(ex);
    }
  },
  CashInOutAutoGenTransactionID: async function(accountid, cash, type, status, formatTranID, callback) {
    logHelper.funcName = 'CashInOutAutoGenTransactionID';
    logObj = Helper.NewObjLogType(logHelper);
    logger.info('call CashInOutAutoGenTransactionID!!!', logObj);
    try {
      var currentDate = Helper.GetCurrentDate();
      var years = currentDate.getFullYear();
      var month = currentDate.getMonth() + 1;
      var strMonth = month.toString();
      if (strMonth.length < 2) {
        strMonth = '0' + strMonth;
      }

      if (!formatTranID || formatTranID == '') {
        formatTranID = 'GD';
      }
      var finalInvoice = null;
      var invoiceResult = await ReturnInvoice(type, cash, accountid);
      if (invoiceResult) finalInvoice = await InvoiceService.CheckPromotionForInvoice(invoiceResult._id);
      console.log('finalInvoice ', finalInvoice);
      console.log(formatTranID + '-' + years.toString() + strMonth + '-');
      OHHelper.GenCodeBySeq('payment_his', 'seq', formatTranID + '-' + years.toString() + strMonth + '-', function(
        err,
        result
      ) {
        if (err) {
          callback(err);
          return;
        }
        Helper.ConsoleLog(result);
        var tran_id = '';
        cash.seq = result.seq;
        tran_id = result.code;

        console.log('invoiceResult ', invoiceResult);

        if (finalInvoice) {
          cash = {
            cash: {
              invoice: finalInvoice._id,
              invoiceCode: finalInvoice.code
            },
            value: finalInvoice.totalCredit
          };
        } else {
          return callback('Payment fail');
        }
        var func =
          'CashInOut(ObjectId("' + accountid + '"),' + JSON.stringify(cash) + ',"in","' + tran_id + '",' + status + ')';
        if (type == 'out') {
          func =
            'CashInOut(ObjectId("' +
            accountid +
            '"),' +
            JSON.stringify(cash) +
            ',"out","' +
            tran_id +
            '",' +
            status +
            ')';
        }

        Helper.ConsoleLog(func);
        mongoose.connection.db.eval(func, function(err, result) {
          if (err) {
            logger.error(err);
            callback(err);
            return;
          }
          callback(null, result);

          console.log(result);
          if (result._id && cash.cash.invoice) {
            // Payment Success then update status invoice
            InvoiceModel.Model.findOneAndUpdate(
              {
                _id: cash.cash.invoice
              },
              {
                $set: {
                  status: 'paid',
                  modified_time: new Date(),
                  useCreditPayment: true
                }
              },
              {
                new: true
              }
            ).then(function(result) {
              console.log('Update invoice result ', result);
              PushInvoiceToRefund(result)
                .then(function(result) {
                  console.log('Push invoice === ', result);
                })
                .catch(function(error) {
                  console.log(error);
                });
            });
          }
        });
      });
    } catch (ex) {
      logger.error(ex);
      callback(ex);
    }
  },
  CashWithOrder: function(accountid, cash, type, status, formatTranID, callback) {
    logHelper.funcName = 'CashInOutAutoGenTransactionID';
    logObj = Helper.NewObjLogType(logHelper);
    logger.info('call CashInOutAutoGenTransactionID!!!', logObj);
    try {
      var currentDate = Helper.GetCurrentDate();
      var years = currentDate.getFullYear();
      var month = currentDate.getMonth() + 1;
      var strMonth = month.toString();
      if (strMonth.length < 2) {
        strMonth = '0' + strMonth;
      }

      if (!formatTranID || formatTranID == '') {
        formatTranID = 'GD';
      }

      console.log(formatTranID + '-' + years.toString() + strMonth + '-');
      OHHelper.GenCodeBySeq('payment_his', 'seq', formatTranID + '-' + years.toString() + strMonth + '-', function(
        err,
        result
      ) {
        if (err) {
          callback(err);
          return;
        }
        Helper.ConsoleLog(result);
        var tran_id = '';
        cash.seq = result.seq;
        tran_id = result.code;

        var func =
          'CashWithOrder(ObjectId("' +
          accountid +
          '"),' +
          JSON.stringify(cash) +
          ',"in","' +
          tran_id +
          '",' +
          status +
          ')';
        if (type == 'out') {
          func =
            'CashWithOrder(ObjectId("' +
            accountid +
            '"),' +
            JSON.stringify(cash) +
            ',"out","' +
            tran_id +
            '",' +
            status +
            ')';
        }

        Helper.ConsoleLog(func);
        mongoose.connection.db.eval(func, function(err, result) {
          if (err) {
            logger.error(err);
            callback(err);
            return;
          }
          callback(null, result);
        });
      });
    } catch (ex) {
      logger.error(ex);
      callback(ex);
    }
  },
  PaymentInvoice: function(invoiceId, amountPay) {
    return new Promise(function(resolve, reject) {
      try {
        InvoiceModel.Model.findById(invoiceId)
          .then(function(invoice) {
            if (!invoice) {
              throw new Error('invoice not found');
              return;
            }

            AccountModel.Model.findOne({
              user: mongoose.Types.ObjectId(invoice.user)
            }).then(function(account) {
              if (!account) {
                throw new Error('account not found');
                return;
              }

              if (hisTypes.includes(invoice.invoiceType)) {
                let cash = {
                  cash: {
                    invoice: invoice._id,
                    invoiceCode: invoice.code
                  },
                  value: invoice.totalCredit
                };
                var tran_id = new Date().getTime();
                var status = 1;
                var type = invoice.cashType;
                var func =
                  'CashInOut(ObjectId("' +
                  account._id +
                  '"),' +
                  JSON.stringify(cash) +
                  ',"in","' +
                  tran_id +
                  '",' +
                  status +
                  ')';
                if (type == 'out') {
                  func =
                    'CashInOut(ObjectId("' +
                    account._id +
                    '"),' +
                    JSON.stringify(cash) +
                    ',"out","' +
                    tran_id +
                    '",' +
                    status +
                    ')';
                }
                ExeScripServerWithPromise(func)
                  .then(function(result) {
                    if (!result) {
                      return reject('Payment fail')
                    }

                    if (invoice.inv_items && invoice.inv_items.length > 0)
                      return InvoiceItemModel.Model.update(
                        {
                          _id: {
                            $in: invoice.inv_items
                          }
                        },
                        {
                          $set: {
                            status: 'paid'
                          }
                        }
                      )
                        .then(updateSuccess => {
                          console.log('invoice item change status');
                          resolve(updateSuccess);
                        })
                        .catch(error => {
                          console.log(error);
                        });

                    var paymentHis = result;
                    if (result && result._id && cash.cash.invoice) {
                      // Payment Success then update status invoice
                      var update = {
                        status: 'paid',
                        modified_time: new Date(),
                        useCreditPayment: true,
                        amount_unpay: 0,
                        amount_paid: invoice.totalCredit
                      };
                      return InvoiceModel.Model.update(
                        {
                          _id: cash.cash.invoice
                        },
                        {
                          $set: update
                        }
                      ).then(function(result) {
                        console.log('Update invoice result ', result);
                        resolve(paymentHis);
                      });
                    }
                  })
                  .catch(function(err) {
                    throw err;
                  });
              } else {
                InvoiceService.CheckPromotionForInvoice(invoice._id)
                  .then(function(invoiceCheckPromo) {
                    console.log('test-invoiceCheckPromo', invoiceCheckPromo);
                    if (!invoiceCheckPromo) {
                      throw new Error('invoice not found');
                      return;
                    }

                    amountPay = amountPay || invoiceCheckPromo.totalCredit;
                    if (amountPay <= 0) amountPay = invoiceCheckPromo.totalCredit;

                    var cash = {
                      cash: {
                        invoice: invoiceCheckPromo._id,
                        invoiceCode: invoiceCheckPromo.code
                      },
                      value: amountPay
                    };

                    var tran_id = new Date().getTime();
                    var status = 1;
                    var type = invoiceCheckPromo.cashType;
                    var func =
                      'CashInOut(ObjectId("' +
                      account._id +
                      '"),' +
                      JSON.stringify(cash) +
                      ',"in","' +
                      tran_id +
                      '",' +
                      status +
                      ')';
                    if (type == 'out') {
                      func =
                        'CashInOut(ObjectId("' +
                        account._id +
                        '"),' +
                        JSON.stringify(cash) +
                        ',"out","' +
                        tran_id +
                        '",' +
                        status +
                        ')';
                    }

                    ExeScripServerWithPromise(func)
                      .then(function(result) {
                        if (!result) {
                          return reject('Payment fail')
                        }

                        if (invoice.inv_items && invoice.inv_items.length > 0)
                          InvoiceItemModel.Model.update(
                            {
                              _id: {
                                $in: invoice.inv_items
                              }
                            },
                            {
                              $set: {
                                status: 'paid'
                              }
                            }
                          )
                            .then(updateSuccess => {
                              console.log('invoice item change status');
                            })
                            .catch(error => {
                              console.log(error);
                            });

                        var paymentHis = result;
                        if (result && result._id && cash.cash.invoice) {
                          // Payment Success then update status invoice
                          var amountUnpay = invoiceCheckPromo.totalCredit - amountPay;
                          var update = {
                            status: 'paid',
                            modified_time: new Date(),
                            useCreditPayment: true,
                            amount_unpay: amountUnpay,
                            amount_paid: amountPay
                          };
                          InvoiceModel.Model.update(
                            {
                              _id: cash.cash.invoice
                            },
                            {
                              $set: update
                            }
                          ).then(function(result) {
                            console.log('Update invoice result ', result);
                            resolve(paymentHis);
                          });
                        }
                      })
                      .catch(function(err) {
                        throw err;
                      });
                  })
                  .catch(function(err) {
                    throw err;
                  });
              }
            });
          })
          .catch(function(error) {
            throw error;
          });
      } catch (ex) {
        console.log(ex);
        reject(ex);
      }
    });
  }
};

module.exports = Transaction;
