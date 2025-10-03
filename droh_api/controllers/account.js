/**
 * Created by Admin on 4/13/2017.
 */
var Helper = require('../helper/helper');
var Error = require('../helper/error');
var AccountModel = require('../models/account');
var PaymentHisModel = require('../models/payment_his');
var InvoiceModel = require('../models/invoice');
var InvoiceService = require('../service/invoice');
var Transaction = require('../helper/transaction');
var logger = require('../helper/logger');
var logAccount = require('../helper/log_module/log_v3')['logAccount'];
var PointAccountModel = require('../promotion_module/point/pointModel');
var logController = {
  funcName: '',
  fileName: 'account',
  type: 'Controller'
};
var Validator = require('../helper/validator');
var logObj = '';
var AccountController = {
  GetAll: function(req, res) {
    logController.funcName = 'getAll';
    logObj = Helper.NewObjLogType(logController);
    logger.info('call get all!!!', logObj);
    Helper.ConsoleLog('getAll - Account Controller', req.headers, req.body);
    try {
      AccountModel.GetAll(function(err, result) {
        if (err) {
          Helper.ResponseFormat(res, false, {}, Error.GetError('002', 'problem with data'));
          return;
        }
        Helper.ResponseFormat(res, true, result);
      });
    } catch (ex) {
      logger.error(ex, logObj);
      Helper.ResponseFormat(res, false, {}, Error.GetError('003', 'Unknown error'));
    }
  },
  CashIn: function(req, res) {
    logController.funcName = 'CashIn';
    logObj = Helper.NewObjLogType(logController);
    logger.info('call CashIn!!!', logObj);
    Helper.ConsoleLog('CashIn - Account Controller', req.headers, req.body);
    try {
      var body = Helper.RequestFormatBody(req);
      var cash_in = body.one_health_msg.cash_in;
      //Valid cash in
      var valid = Validator.ValidCashIn(cash_in);
      if (!valid.status) {
        Helper.ResponseFormat(res, false, {}, valid.error);
        return;
      }

      // B1 find account
      AccountModel.FindOneByUserID(cash_in.user.id, function(err, result) {
        if (err) {
          Helper.ResponseFormat(res, false, {}, Error.GetError('002', 'problem with data'));
          return;
        }

        if (result.length == 0) {
          Helper.ResponseFormat(res, false, {}, Error.GetError('A001', 'Account is not exsited'));
          return;
        }

        var account = result[0];
        // Status Get by Api third party
        cash_in.status = 1;

        var cashInfo = {
          cash: {
            type: cash_in.type
          },
          value: cash_in.value
        };

        Transaction.CashInOut(account.id, cashInfo, 'in', cash_in.tran.id, cash_in.status, function(err, result) {
          if (err) {
            Helper.ResponseFormat(res, false);
            return;
          }

          Helper.ConsoleLog(result);
          if (!result) {
            Helper.ResponseFormat(res, false, {}, Error.GetError('002', 'problem with data'));
            return;
          }

          Helper.ResponseFormat(res, true);
        });
      });
    } catch (ex) {
      logger.error(ex, logObj);
      Helper.ResponseFormat(res, false, {}, Error.GetError('003', 'Unknown error'));
    }
  },
  CashOut: function(req, res) {
    logController.funcName = 'CashOut';
    logObj = Helper.NewObjLogType(logController);
    logger.info('call CashOut!!!', logObj);
    Helper.ConsoleLog('CashOut - Account Controller', req.headers, req.body);
    try {
      var body = Helper.RequestFormatBody(req);
      var cash_out = body.one_health_msg.cash_out;
      //Valid cash out
      var valid = Validator.ValidCashOut(cash_out);
      if (!valid.status) {
        Helper.ResponseFormat(res, false, {}, valid.error);
        return;
      }
      cash_out.tran_id = '';
      // B1 find account
      AccountModel.FindOneByUserID(cash_out.user.id, function(err, result) {
        if (err) {
          Helper.ResponseFormat(res, false, {}, Error.GetError('002', 'problem with data'));
          return;
        }

        if (result.length == 0) {
          Helper.ResponseFormat(res, false, {}, Error.GetError('A001', 'Account is not exsited'));
          return;
        }

        var account = result[0];

        Transaction.CashInOut(account.id, cash_out, 'out', function(err, result) {
          if (err) {
            Helper.ResponseFormat(res, false, {}, Error.GetError('002', 'problem with data'));
            return;
          }

          Helper.ResponseFormat(res, true, result);
        });
      });
    } catch (ex) {
      logger.error(ex, logObj);
      Helper.ResponseFormat(res, false, {}, Error.GetError('003', 'Unknown error'));
    }
  },
  FindOneByID: function(req, res) {
    logController.funcName = 'FindOneByID';
    logObj = Helper.NewObjLogType(logController);
    logger.info('call FindOneByID!!!', logObj);
    Helper.ConsoleLog('FindOneByID - Account Controller', req.headers, req.body);
    try {
      var id = req.param('id');
      if (!Validator.isMongoID(id)) {
        Helper.ResponseFormat(res, false, {}, Error.GetError('004', 'ID invalid'));
        return;
      }
      AccountModel.FindOneByID(cash_out.account.id, function(err, result) {
        if (err) {
          Helper.ResponseFormat(res, false, {}, Error.GetError('002', 'problem with data'));
          return;
        }

        Helper.ResponseFormat(res, true, result);
      });
    } catch (ex) {
      logger.error(ex, logObj);
      Helper.ResponseFormat(res, false, {}, Error.GetError('003', 'Unknown error'));
    }
  },
  FindOneByUser: function(req, res) {
    logController.funcName = 'FindOneByUser';
    logObj = Helper.NewObjLogType(logController);
    logger.info('call FindOneByUser!!!', logObj);
    Helper.ConsoleLog('FindOneByUser - Account Controller', req.headers, req.body);
    try {
      var body = Helper.RequestFormatBody(req);
      var user = body.one_health_msg.user;
      var options = {
        excludeField: ['user']
      };
      logAccount.debug(' FindOneByUser Begin ==');
      logAccount.debug(' request url :' + req.url);
      logAccount.debug(' request body :' + JSON.stringify(body));

      // Valid
      if (!user || !user.id) {
        logAccount.debug(' FindOneByUser Request invalid format ==');
        Helper.ResponseFormat(res, false, {}, Error.GetError('001', 'Request invalid format'));
        return;
      }

      if (!Validator.isMongoID(user.id)) {
        Helper.ResponseFormat(res, false, {}, Error.GetError('004', 'ID invalid'));
        return;
      }

      AccountModel.FindOneByUserID(
        user.id,
        function(err, result) {
          if (err) {
            logAccount.debug(' FindOneByUser error ', err);
            Helper.ResponseFormat(res, false, {}, Error.GetError('002', 'problem with data'));
            return;
          }

          if (result.length == 0) {
            Helper.ResponseFormat(res, false, {}, Error.GetError('A004', 'account invalid'));
            return;
          }

          logAccount.debug('FindOneByUserID', result);
          if (result[0] && result[0].balance) result[0].balance = Math.floor(result[0].balance);

          var owner = user;
          owner._id = user.id;

          try {
            PointAccountModel.Owner_Account(owner, function(error, data) {
              logAccount.debug('Owner_Account error', error);
              logAccount.debug('Owner_Account data', data);
              logAccount.debug('Owner_Account result', result);
              // console.log("type of data", typeof data);
              if (error || (!data && typeof data != 'number')) return Helper.ResponseFormat(res, true, result);
              else {
                result[0].point = data;
                return Helper.ResponseFormat(res, true, result);
              }
            });
          } catch (exPoint) {
            logAccount.error('Owner_Account exception', exPoint);
            return Helper.ResponseFormat(res, true, result);
          }
        },
        options
      );
    } catch (ex) {
      logAccount.error('FindOneByUser exception', ex);
      Helper.ResponseFormat(res, false, {}, Error.GetError('003', 'Unknown error'));
    }
  },
  FindOneByUserPromise: async (req, res, next) => {
    try {
      let body = Helper.RequestFormatBody(req);
      let user = body.one_health_msg.user;
      let options = {
        excludeField: ['user']
      };
      logAccount.debug(' FindOneByUser Begin ==');
      logAccount.debug(' request url :' + req.url);
      logAccount.debug(' request body :' + JSON.stringify(body));
      if (!user || !user.id) {
        logAccount.debug(' FindOneByUser Request invalid format ==');
        return Helper.ResponseFormat(res, false, {}, Error.GetError('001', 'Request invalid format'));
      }
      if (!Validator.isMongoID(user.id)) {
        return Helper.ResponseFormat(res, false, {}, Error.GetError('004', 'ID invalid'));
      }
      const accountInfo = await AccountModel.FindOneByUserIDPromise(user.id, options);
      if (accountInfo.length == 0) {
        return Helper.ResponseFormat(res, false, {}, Error.GetError('A004', 'account invalid'));
      }
      accountInfo[0] = { ...accountInfo[0]._doc };
      logAccount.debug('FindOneByUserID', accountInfo);
      if (accountInfo[0] && accountInfo[0].balance) {
        accountInfo[0].balance = Math.floor(accountInfo[0].balance);
      }
      let owner = user;
      owner._id = user.id;
      const checkPointAccount = await PointAccountModel.Owner_AccountPromise(owner);
      logAccount.debug('Owner_Account result', checkPointAccount);
      if (typeof checkPointAccount !== 'number') {
        return Helper.ResponseFormat(res, true, accountInfo);
      }
      accountInfo[0].point = checkPointAccount;
      return Helper.ResponseFormat(res, true, accountInfo);
    } catch (error) {
      console.error(error);
      return Helper.exceptionHandler(res, error);
    }
  },
  CheckBalanceByUser: function(req, res) {
    logController.funcName = 'CheckBalanceByUser';
    logObj = Helper.NewObjLogType(logController);
    logger.info('call CheckBalanceByUser!!!', logObj);
    Helper.ConsoleLog('CheckBalanceByUser - Account Controller', req.headers, req.body);
    try {
      var body = Helper.RequestFormatBody(req);
      var user = body.one_health_msg.user;
      var type = body.one_health_msg.type; // 1 : type video call, 2 chat
      // Valid
      logAccount.debug(' request url :' + req.url);
      logAccount.debug(' request body :' + JSON.stringify(body));
      if (!user || !user.id) {
        Helper.ResponseFormat(res, false, {}, Error.GetError('001', 'Request invalid format'));
        return;
      }

      if (!Validator.isMongoID(user.id)) {
        Helper.ResponseFormat(res, false, {}, Error.GetError('004', 'ID invalid'));
        return;
      }

      AccountModel.FindOneByUserID(user.id, async function(err, result) {
        if (err) {
          logAccount.debug(' reponse error :' + err);
          Helper.ResponseFormat(res, false, {}, Error.GetError('002', 'problem with data'));
          return;
        }

        logAccount.debug(' AccountModel.FindOneByUserID :' + JSON.stringify(result));
        if (result.length == 0) {
          Helper.ResponseFormat(res, false, {}, Error.GetError('A004', 'account invalid'));
          return;
        }

        if (type && (type == 1 || type == 2)) {
          try {
            logAccount.debug(' Check promotion for chat and video  ');
            var promotions = await CheckCallAndChat(req);
            logAccount.debug(' promotions data  ', JSON.stringify(promotions));
            //console.log(JSON.stringify(promotions))
            var valueCheck = 6;
            switch (type) {
              case 1: // video call
                valueCheck =
                  promotions.invoiceCallPrePay.totalMoney >= 0
                    ? promotions.invoiceCallPrePay.totalMoney
                    : cash_info.min_accept_video;
                break;
              case 2:
                valueCheck =
                  promotions.invoiceChatPrePay.totalMoney >= 0
                    ? promotions.invoiceChatPrePay.totalMoney
                    : cash_info.min_accept_chat;
                break;
            }

            logAccount.debug(' valueCheck data  ', JSON.stringify(valueCheck));
            console.log('value check ', valueCheck);
            if (result[0].balance < valueCheck) {
              logAccount.debug('Account not enought balance');
              Helper.ResponseFormat(
                res,
                false,
                {},
                Error.GetError('A005', 'Account balance not enought to pay for service please cash in credit')
              );
              return;
            }
          } catch (exPro) {
            logAccount.error(' exception :' + exPro);
            console.error(exPro);
          }
        }

        logAccount.debug(' response success :' + JSON.stringify(result));

        Helper.ResponseFormat(res, true, result);
        logAccount.debug('== End Request ==');
      });
    } catch (ex) {
      logger.error(ex, logObj);
      logAccount.error(' exception :' + ex);
      Helper.ResponseFormat(res, false, {}, Error.GetError('003', 'Unknown error'));
    }
  },
  CheckBalanceByUserPromise: async (req, res, next) => {
    try {
      let body = Helper.RequestFormatBody(req);
      let user = body.one_health_msg.user;
      let type = body.one_health_msg.type; // 1 : type video call, 2 chat
      // Valid
      logAccount.debug(' request url :' + req.url);
      logAccount.debug(' request body :' + JSON.stringify(body));
      if (!user || !user.id) {
        return Helper.ResponseFormat(res, false, {}, Error.GetError('001', 'Request invalid format'));
      }
      if (!Validator.isMongoID(user.id)) {
        return Helper.ResponseFormat(res, false, {}, Error.GetError('004', 'ID invalid'));
      }
      const accountInfo = await AccountModel.FindOneByUserIDPromise(user.id);
      logAccount.debug(' AccountModel.FindOneByUserID :' + JSON.stringify(accountInfo));
      if (accountInfo.length == 0) {
        return Helper.ResponseFormat(res, false, {}, Error.GetError('A004', 'account invalid'));
      }
      if (type && (type == 1 || type == 2)) {
        try {
          logAccount.debug(' Check promotion for chat and video  ');
          let promotions = await CheckCallAndChat(req);
          logAccount.debug(' promotions data  ', JSON.stringify(promotions));
          //console.log(JSON.stringify(promotions))
          let valueCheck = 6;
          switch (type) {
            case 1: {
              valueCheck =
                promotions.invoiceCallPrePay.totalMoney >= 0
                  ? promotions.invoiceCallPrePay.totalMoney
                  : cash_info.min_accept_video;
              break;
            }
            case 2: {
              valueCheck =
                promotions.invoiceChatPrePay.totalMoney >= 0
                  ? promotions.invoiceChatPrePay.totalMoney
                  : cash_info.min_accept_chat;
              break;
            }
          }
          logAccount.debug(' valueCheck data  ', JSON.stringify(valueCheck));
          console.log('value check ', valueCheck);
          if (accountInfo[0].balance < valueCheck) {
            logAccount.debug('Account not enought balance');
            return Helper.ResponseFormat(
              res,
              false,
              {},
              Error.GetError('A005', 'Account balance not enought to pay for service please cash in credit')
            );
          }
        } catch (exPro) {
          logAccount.error(' exception :' + exPro);
          console.error(exPro);
        }
      }
      logAccount.debug(' response success :' + JSON.stringify(accountInfo));
      return Helper.ResponseFormat(res, true, accountInfo);
    } catch (error) {
      return Helper.exceptionHandler(res, error);
    }
  }
};

async function CheckCallAndChat(req) {
  var user = req.user;
  var query = req.query || {};
  if (!user) return false;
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
    invoiceChatPostPaid = await InvoiceService.CheckPromotionForInvoiceData(invoiceChatPostPaid, promotionListDoctor);
    invoiceCallPrePay = await InvoiceService.CheckPromotionForInvoiceData(invoiceCallPrePay, promotionListDoctor);
    invoiceCallPostPaid = await InvoiceService.CheckPromotionForInvoiceData(invoiceCallPostPaid, promotionListDoctor);
  }

  if (!invoiceChatPrePay.isDiscount)
    invoiceChatPrePay = await InvoiceService.CheckPromotionForInvoiceData(invoiceChatPrePay, promotionListPatient);
  if (!invoiceChatPostPaid.isDiscount)
    invoiceChatPostPaid = await InvoiceService.CheckPromotionForInvoiceData(invoiceChatPostPaid, promotionListPatient);
  if (!invoiceCallPrePay.isDiscount)
    invoiceCallPrePay = await InvoiceService.CheckPromotionForInvoiceData(invoiceCallPrePay, promotionListPatient);
  if (!invoiceCallPostPaid.isDiscount)
    invoiceCallPostPaid = await InvoiceService.CheckPromotionForInvoiceData(invoiceCallPostPaid, promotionListPatient);

  var result = {
    invoiceChatPrePay: invoiceChatPrePay,
    invoiceChatPostPaid: invoiceChatPostPaid,
    invoiceCallPrePay: invoiceCallPrePay,
    invoiceCallPostPaid: invoiceCallPostPaid
  };
  return result;
}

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

module.exports = AccountController;
