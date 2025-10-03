var InvoiceModel = require('../models/invoice');
var Helper = require('../helper/helper');
var OnepayModel = require('../models/onepay');
var AccountWithdrawModel = require('../models/account_withdraw');
var InvoiceService = require('../service/invoice');
const {checkSchedulePending} = require('../THU_HO_APIs/auto_pay_service/services')
module.exports = {
  SuccessCash: async function(req, res, next) {
    try {
      var query = req.query || {};
      if (!query.id) {
        return Helper.successHandler(
          res,
          false,
          403,
          {},
          {
            name: 'InvalidFormat',
            status: 403,
            message: 'ID is required field.'
          }
        );
      }
      var onepayInfo = await OnepayModel.Model.findById(query.id);
      if (!onepayInfo) {
        return Helper.successHandler(
          res,
          false,
          403,
          {},
          {
            name: 'IdInvalid',
            status: 403,
            message: 'ID invalid'
          }
        );
      }
      if (!onepayInfo.callbackRes || onepayInfo.callbackRes.vpc_TxnResponseCode !== '0') {
        return Helper.successHandler(
          res,
          false,
          403,
          {},
          {
            name: 'TransFailed',
            status: 403,
            message: 'Transaction is failed !'
          }
        );
      }
      // Check exist epay invoice
      var existInvoice = await InvoiceModel.Model.findOne({
        onepay: query.id
      });
      if (existInvoice) {
        return Helper.successHandler(
          res,
          false,
          201,
          {},
          {
            name: 'PaymentUsed',
            status: 201,
            message: 'Payment is used.'
          }
        );
      }
      var newInvoice = new InvoiceModel.Model();
      newInvoice.invoiceType = onepayInfo.paymentType === 'atm' ? 'onepay_atm' : 'onepay_visa';
      newInvoice.onepay = query.id;
      newInvoice.cashType = 'in';
      newInvoice.payment = 'prepay';
      newInvoice.creator = newInvoice.user = req.user._id;
      newInvoice.originMoney = newInvoice.totalMoney = parseFloat(onepayInfo.amount);
      newInvoice.originCredit = newInvoice.totalCredit = newInvoice.totalMoney / cash_info.money_per_credit;
      var invoiceCreated = await InvoiceModel.Model.create(newInvoice);
      var result = null;
      if (invoiceCreated) {
        result = await InvoiceService.PaymentInvoice(invoiceCreated._id);
        if (result) {
          AccountWithdrawModel.updateBalanceByInv(invoiceCreated).then();
          await checkSchedulePending(req.user._id);
          try {
            onepayInfo['cashInStatus'] = true;
            await onepayInfo.save();
          } catch (error) {
            console.log('update onepay status failed !', error);
          }
          return Helper.successHandler(res, true, 200, result);
        } else {
          return Helper.successHandler(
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
      }
    } catch (ex) {
      console.log(ex);
      return Helper.successHandler(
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
  }
};
