var request = require("request");
var Helper = require("../helper/helper");
var moment = require("moment");
var formatCurrency = require("format-currency");

// Config
var Config = require("../config/config.json");
var formatCurrencyOps = {
  minimumFractionDigits: 0
};

function checkTypePromotion(promotion, invoice, promotionType) {
  console.log("promotion test", promotion.serviceType, promotionType);
  if (promotion.serviceType == promotionType)
    if (promotionType != "service") {
      return true;
    } else {
      if (promotion.serviceId.toString() == invoice.service.toString()) {
        console.log(" service ", promotion.serviceId);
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

    while (promotionList.length > i) {
      console.log();
      var startTime = new Date(promotionList[i].start);
      var endTime = new Date(promotionList[i].end);
      console.log("current date  ", currentDate);
      console.log("start date  ", startTime);
      console.log("end date  ", endTime);
      if (currentDate >= startTime && currentDate <= endTime) {
        console.log(
          "i ",
          i,
          " promotionList[i] ",
          promotionList[i].serviceType
        );
        if (promotionList[i].targetType == "all") {
          if (checkTypePromotion(promotionList[i], invoice, promotionType)) {
            promotion = promotionList[i];
            break;
          }
        } else {
          if (promotionList[i].targets.indexOf(invoice.phone) > -1) {
            if (checkTypePromotion(promotionList[i], invoice, promotionType)) {
              promotion = promotionList[i];
              break;
            }
          }
        }
      }
      i++;
    }

    if (
      promotion &&
      promotion.discountType &&
      promotion.exchangeStatus == "new"
    ) {
      invoice.isDiscount = true;
      invoice.exchangeId = promotion.exchangeId;
      console.log(
        "promotion, invoice payment",
        promotion.payment,
        invoice.payment
      );
      console.log("promotion == ", promotion);
      if (promotion.payment == invoice.payment || promotion.payment == "all") {
        var discountMoneyValue = 0,
          discountCreditValue = 0;
        if (promotion.discountType == "percent") {
          discountMoneyValue = (invoice.originMoney * promotion.discount) / 100;
          discountCreditValue =
            (invoice.originCredit * promotion.discount) / 100;
        } else {
          discountMoneyValue = promotion.discount;
          discountCreditValue = promotion.discount;
        }

        console.log("discountCreditValue", discountCreditValue);
        console.log("discountMoneyValue", discountMoneyValue);
        invoice.promotion = promotion._id;
        invoice.promotion = promotion._id;
        invoice.totalMoney -= discountMoneyValue;
        invoice.totalCredit -= discountCreditValue;
        if (invoice.totalMoney < 0) invoice.totalMoney = 0;

        if (invoice.totalCredit < 0) invoice.totalCredit = 0;
      }
    }

    console.log("ket qua ", invoice);
    return invoice;
  }

  var promotionType = null;
  console.log("invoice.checkPromotion ", invoice.checkPromotion);
  if (!invoice.checkPromotion)
    switch (invoice.invoiceType) {
      case "prescription":
        promotionType = "prescription";
        invoice = discount(invoice, promotionType, promotionList);
        break;
      case "paraclinical":
        promotionType = "paraclinical";
        invoice = discount(invoice, promotionType, promotionList);
        break;
      case "call_his":
        promotionType = "video";
        invoice = discount(invoice, promotionType, promotionList);
        break;
      case "chat":
        promotionType = "chat";
        invoice = discount(invoice, promotionType, promotionList);
        break;
      case "appointment":
        promotionType = "appointment";
        invoice = discount(invoice, promotionType, promotionList);
        break;
      case "service":
        promotionType = "service";
        invoice = discount(invoice, promotionType, promotionList);
        break;
    }

  return invoice;
};

var UpdateExchage = function(exchangeId, invoiceId) {
  return new Promise(function(resolve, reject) {
    var InvoiceModel = require("../models/invoice");
    var UserModel = require("../models/user");
    try {
      var url =
        Config.droh_api + "/api/exchange/promotion/update-status/" + exchangeId;
      InvoiceModel.Model.findById(invoiceId)
        .then(function(invoice) {
          if (!invoice || !invoice.user) {
            console.log("invoice throw ", invoice);
            throw new Error("invoice invalid");
            return;
          }

          UserModel.Model.findById(invoice.user)
            .then(function(user) {
              if (!user) {
                throw new Error("User not found");
                return;
              }

              var optRequest = {
                method: "PUT",
                url: url,
                body: {
                  one_health_msg: {}
                },
                headers: {
                  oh_token: user.token
                },
                json: true
              };

              console.log("request /api/exchange/promotion/update-status/");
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
  var Transaction = require("../helper/transaction");
  return new Promise(async function(resolve, reject) {
    try {
      let result = await Transaction.PaymentInvoice(invoiceId);
      if (result) {
        return resolve(result);
      }else{
        throw new Error("Payment fail");
      }
      
      // Transaction.PaymentInvoice(invoiceId).then(function(result) {
      //   if (!result) {
      //     throw new Error("Payment fail");
      //     return;
      //   }

      //   resolve(result);
      // })
      // .catch(function (error) {
      //   throw error;
      // });
    } catch (ex) {
      console.log(ex);
      reject(ex);
    }
  });
};

var DataSendNoti = function(invoice) {
  var dataReturn = {
    title: "",
    body: "",
    extra: ""
  };

  var notification_message = Object.assign(global.notification_message);
  switch (invoice.invoiceType) {
    case "presctiption":
      if (invoice.cashType == "out") {
        var data = notification_message.prescription_pay;
        dataReturn.title = data.title;
        dataReturn.body = data.body;
        dataReturn.type = 13;
        dataReturn.extra = {
          invoiceId: invoice._id,
          prescription: { id: invoice.prescription }
        };
      } else if (invoice.cashType == "in") {
        // Not used
      }
      break;
    case "appointment":
      if (invoice.cashType == "out") {
      } else if (invoice.cashType == "in") {
        var data = notification_message.success_appointment;
        dataReturn.title = data.title;
        dataReturn.body = data.body.replace(
          "@credit@",
          formatCurrency(invoice.totalCredit, formatCurrencyOps)
        );
        dataReturn.type = 26;
        dataReturn.extra = {
          invoiceId: invoice._id,
          appointment: {
            id: invoice.appointment
          }
        };
      }
      break;
    case "paraclinical":
      if (invoice.cashType == "out") {
        var data = notification_message.paraclinical_pay;
        dataReturn.title = data.title;
        dataReturn.body = data.body;
        dataReturn.type = 14;
      } else if (invoice.cashType == "in") {
      }
      break;
    case "service":
      if (invoice.cashType == "out") {
        var data = notification_message.order_pay;
        dataReturn.title = data.title;
        dataReturn.body = data.body.replace(
          "@credit@",
          formatCurrency(invoice.totalCredit, formatCurrencyOps)
        );
        dataReturn.type = 30;
        dataReturn.extra = {
          invoiceId: invoice._id,
          order: invoice.order
        };
      } else if (invoice.cashType == "in") {
        // Not used
      }
      break;
    case "refund_presctiption":
      if (invoice.cashType == "in") {
        var data = notification_message.refund;
        dataReturn.title = data.title;
        dataReturn.body = data.body.replace(
          "@credit@",
          formatCurrency(invoice.totalCredit, formatCurrencyOps)
        );
        dataReturn.body = dataReturn.body.replace("@reason@", "Nhà thuốc hủy");
        dataReturn.type = 37;
        dataReturn.extra = {
          invoiceId: invoice._id,
          prescription: {
            id: invoice.prescription
          }
        };
      }
      break;
    case "refund_appointment":
      if (invoice.cashType == "in") {
        var data = notification_message.refund;
        dataReturn.title = data.title;
        dataReturn.body = data.body.replace(
          "@credit@",
          formatCurrency(invoice.totalCredit, formatCurrencyOps)
        );
        dataReturn.body = dataReturn.body.replace("@reason@", "Hủy Lịch hẹn");
        dataReturn.type = 27;
        dataReturn.extra = {
          invoiceId: invoice._id,
          appointment: {
            id: invoice.appointment
          }
        };
      }
      break;
    case "refund_paraclinical":
      if (invoice.cashType == "in") {
        var data = notification_message.refund;
        dataReturn.title = data.title;
        dataReturn.body = data.body.replace(
          "@credit@",
          formatCurrency(invoice.totalCredit, formatCurrencyOps)
        );
        dataReturn.type = 27;
        dataReturn.body = dataReturn.body.replace(
          "@reason@",
          "Hủy cận lâm sàn"
        );
      }
      break;
    case "refund_service":
      if (invoice.cashType == "in") {
        var data = notification_message.refund;
        dataReturn.title = data.title;
        dataReturn.body = data.body.replace(
          "@credit@",
          formatCurrency(invoice.totalCredit, formatCurrencyOps)
        );
        dataReturn.body = dataReturn.body.replace(
          "@reason@",
          "Hủy dịch vụ sức khỏe."
        );
        dataReturn.type = 27;
        dataReturn.extra = {
          invoiceId: invoice._id,
          order: invoice.order
        };
      }
      break;
    case "napas":
      if (invoice.cashType == "in") {
        data = notification_message.cash_in_napas;
        dataReturn.title = data.title;
        dataReturn.body =
          data.body.indexOf("@value@") > -1
            ? data.body
                .toString()
                .replace(
                  "@value@",
                  formatCurrency(invoice.totalCredit, formatCurrencyOps)
                )
            : data.body;
        dataReturn.type = 6;
        dataReturn.extra = { invoiceId: invoice._id };
      }
      break;
    case "one_pay":
      if (invoice.cashType == "in") {
        var data = notification_message.cash_in_card;
        dataReturn.title = data.title;
        dataReturn.body =
          data.body.indexOf("@value@") > -1
            ? data.body.replace(
                "@value@",
                formatCurrency(invoice.totalCredit, formatCurrencyOps)
              )
            : data.body;
        dataReturn.type = 17;
        dataReturn.extra = { invoiceId: invoice._id };
      }
      break;
    case "top-up":
      if (invoice.cashType == "in") {
        data = notification_message.cash_in_card;
        dataReturn.title = data.title;
        dataReturn.body =
          data.body.indexOf("@value@") > -1
            ? data.body
                .toString()
                .replace(
                  "@value@",
                  formatCurrency(invoice.totalCredit, formatCurrencyOps)
                )
            : data.body;
        dataReturn.extra = { invoiceId: invoice._id };
        dataReturn.type = 21;
      }
      break;
    case "oh_card":
      if (invoice.cashType == "in") {
        data = notification_message.cash_in_card;
        dataReturn.title = data.title;
        dataReturn.body =
          data.body.indexOf("@value@") > -1
            ? data.body
                .toString()
                .replace(
                  "@value@",
                  formatCurrency(invoice.totalCredit, formatCurrencyOps)
                )
            : data.body;
        dataReturn.type = 21;
        dataReturn.extra = { invoiceId: invoice._id };
      }
      break;
    case "refund_schedule_appointment":
      if (invoice.cashType == "in") {
        var data = notification_message.refund_schedule_appointment;
        dataReturn.title = data.title;
        dataReturn.body = data.body.replace(
          "@credit@",
          formatCurrency(invoice.totalCredit, formatCurrencyOps)
        );
        dataReturn.body = dataReturn.body.replace(
          "@reason@",
          "Hủy đặt khám."
        );
        dataReturn.type = 1;
        dataReturn.extra = {
          invoiceId: invoice._id,
          order: invoice.schedule_appointment_id
        };
      }
      break;
  }

  return dataReturn;
};

var SendNoti = function(invoiceId) {
  var InvoiceModel = require("../models/invoice");
  var FirebaseModel = require("../models/firebase_token");
  var PushNotification = require("../helper/push_notification");
  return new Promise(function(resolve, reject) {
    try {
      return InvoiceModel.Model.findById(invoiceId)
        .then(function(invoice) {
          if (!invoice) {
            throw new Error("invoice not found id ", invoiceId);
            return;
          }

          return FirebaseModel.Model.findOne({ user: invoice.user })
            .then(function(firebaseToken) {
              if (!firebaseToken) {
                throw new Error("not found token user id ", invoice.user);
                return;
              }

              var dataSend = DataSendNoti(invoice);
              dataSend.os = firebaseToken.os;
              console.log("DataSendNoti ", { dataSend, firebaseToken });
              return PushNotification.SendNotificationWithPromise(
                dataSend,
                firebaseToken.token
              )
                .then(function(result) {
                  if (!result) {
                    reject(
                      new Error("SendNotificationWithPromise result ", result)
                    );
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
        })
        .catch(function(err) {
          reject(err);
        });
    } catch (ex) {
      reject(ex);
    }
  });
};

module.exports = {
  CheckPromotionForInvoice: function(invoiceId) {
    // Model
    var InvoiceModel = require("../models/invoice");
    var UserModel = require("../models/user");
    return new Promise(function(resolve, reject) {
      try {
        InvoiceModel.Model.findById(invoiceId)
          .then(function(self) {
            if (self && self.invoiceType == 'debit')
              return resolve(self);
            if (self && self.status == "new" && !self.checkPromotion) {
              var url = Config.droh_api + "/api/exchange/users/" + self.user;
              console.log("self ", self);
              UserModel.Model.findById(self.user)
                .then(async function(result) {
                  self.phone = result.username;
                  var opt = {
                    method: "GET",
                    url: url,
                    json: true,
                    headers: {
                      oh_token: result.token
                    }
                  };

                  console.log("call check promotion", opt);
                  // Check promotion
                  await Helper.RequestPromise(opt)
                    .then(function(res) {
                      //console.log(res)
                      var result = res.one_health_msg;
                      // Check condition
                      console.log(result);
                      var invoice = CheckPromotion(self, result);
                      //console.log("result 2 == ",invoice)
                      // Update
                      var updateCon = {
                        totalMoney: invoice.totalMoney || invoice.originMoney,
                        totalCredit:
                          invoice.totalCredit || invoice.originCredit,
                        promotion: invoice.promotion,
                        checkPromotion: true
                      };

                      console.log("update Condition ....", updateCon);
                      if (invoice.isDiscount) {
                        InvoiceModel.Model.findOneAndUpdate(
                          { _id: self._id },
                          {
                            $set: {
                              totalMoney: invoice.totalMoney,
                              totalCredit:
                                invoice.totalCredit || invoice.originCredit,
                              promotion: invoice.promotion,
                              checkPromotion: true
                            }
                          },
                          { new: true }
                        )
                          .then(function(result) {
                            console.log("update");
                            console.log(result);
                            resolve(result);
                            UpdateExchage(invoice.exchangeId, self._id)
                              .then(function(result) {
                                console.log("Update exchange == ", result);
                              })
                              .catch(function(err) {
                                console.log(err);
                              });
                          })
                          .catch(function(err) {
                            throw err;
                          });
                      } else {
                        resolve(self);
                      }
                    })
                    .catch(function(error) {
                      console.log(error);
                      return reject(error)
                    });
                })
                .catch(function(err) {
                  throw err;
                });
            } else {
              if (!self.isRefund) {
                throw new Error("invoice " + invoiceId + " not found !");
              } else {
                resolve(self);
              }
            }
          })
          .catch(function(err) {
            throw err;
          });
      } catch (ex) {
        console.log(ex);
        reject(ex);
      }
    });
  },
  SendNoti: SendNoti,
  CheckPromotion: CheckPromotion,
  CheckExistInvoiceAndCreate: async function(invoice) {
    // Model
    try {
      var InvoiceModel = require("../models/invoice");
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
  FindInvoiceById: async function(invoiceId) {
    try {
      var InvoiceModel = require("../models/invoice");
      var UserModel = require("../models/user");
      var invoice = await InvoiceModel.Model.findOne({ _id: invoiceId });
      if (invoice && invoice.promotion) {
        invoice = JSON.parse(JSON.stringify(invoice));
        var user = await UserModel.Model.findOne({ _id: invoice.user });
        if (user) {
          var url = Config.droh_api + "/api/promotion/" + invoice.promotion;
          var otp = {
            url: url,
            method: "GET",
            headers: {
              oh_token: user.token
            },
            json: true
          };

          var result = await Helper.RequestPromise(otp);
          console.log(result);
          if (result.result == "true") {
            invoice.promotion = result.one_health_msg;
          }
        }
      }

      return invoice;
    } catch (ex) {
      console.log(ex);
      return false;
    }
  },
  GroupInvByMonth: function (options) {
    let fromDate = moment([options.year]).startOf('year');
    // fromDate.setHours(16);
    // fromDate.setMinutes(59);

    let toDate = moment([options.year]).endOf('year')
    // toDate.setHours(17);

    let aggregate = [
      {
        $match: {
          invoiceType: options.type,
          $and: [
            { created_time: { $gte: new Date(fromDate) } },
            { created_time: { $lte: new Date(toDate) } }
          ]
        }
      },
      {
        $group: {
          _id: { $substr: ["$created_time", 5, 2] },
          total_credit: { $sum: "$totalCredit" }
        }
      },
      { $sort: { _id: 1 } }
    ];

    return aggregate;
  },
  GetInvoiceAggregate : async (listPipe,limit) => {
    try{
      var InvoiceModel = require('../models/invoice')
      let maxRecord = 500;
      if (limit && limit < maxRecord)
      maxRecord = limit;
      let conds = [ ... listPipe ,{ $limit : maxRecord  }]
      let records = await InvoiceModel.Model.aggregate(conds)
      return records
    }catch(ex){
      console.error(ex);
    }
    return false;
  }

};
