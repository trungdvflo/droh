var InvoiceModel = require("../models/invoice");
var Helper = require("../helper/helper");
var epayV2PaymentModel = require("../models/epay_order_v2"); // change to "../models/epay_order_v2" for epay version 2
var InvoiceService = require("../service/invoice");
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
            name: "InvalidFormat",
            status: 403,
            message: "id is required feild."
          }
        );
      }
      var epayPayment = await epayV2PaymentModel.Model.findOne({
        _id: query.id
      });
      if (!epayPayment) {
        return Helper.successHandler(
          res,
          false,
          403,
          {},
          {
            name: "IdInvalid",
            status: 403,
            message: "ID invalid"
          }
        );
      }
      // Check exist epay invoice
      var existInvoice = await InvoiceModel.Model.findOne({
        epay: query.id
      });
      if (existInvoice) {
        return Helper.successHandler(
          res,
          false,
          201,
          {},
          {
            name: "PaymentUsed",
            status: 201,
            message: "Payment is used."
          }
        );
      }
      var newInvoice = new InvoiceModel.Model();
      newInvoice.invoiceType = "epay_bank";
      newInvoice.epay = query.id;
      newInvoice.cashType = "in";
      newInvoice.payment = "prepay";
      newInvoice.creator = newInvoice.user = req.user._id;
      newInvoice.originMoney = newInvoice.totalMoney = parseFloat(epayPayment.amount);
      newInvoice.originCredit = newInvoice.totalCredit = newInvoice.totalMoney / cash_info.money_per_credit;
      var invoiceCreated = await InvoiceModel.Model.create(newInvoice);
      var result = null;
      if (invoiceCreated) {
        result = await InvoiceService.PaymentInvoice(invoiceCreated._id);
        if (result) {
          // await epayV2PaymentModel.Model.findByIdAndUpdate(epayPayment._id, {
          //   $set: {
          //     cashInStatus: true
          //   }
          // });
          return Helper.successHandler(res, true, 200, result);
        } else {
          return Helper.successHandler(
            res,
            false,
            500,
            {},
            {
              name: "ProblemData",
              status: 500,
              message: "Problem with data"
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
          name: "ProblemData",
          status: 500,
          message: "Problem with data"
        }
      );
    }
  }
};
