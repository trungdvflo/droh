var mongoose = require("mongoose");
var Schema = mongoose.Schema;
var invoiceSchema = new Schema(
  {
    creator: {
      type: Schema.Types.ObjectId
    },
    user: {
      type: Schema.Types.ObjectId
    },
    status: {
      type: String,
      enum: ["new", "paid", "cancel"],
      default: "new"
    },
    useCreditPayment: {
      type: Boolean,
      default: false
    },
    checkPromotion: {
      type: Boolean,
      default: false
    },
    originCredit: {
      type: Number,
      default: 0
    },
    totalCredit: {
      type: Number,
      default: 0
    },
    originMoney: {
      type: Number,
      default: 0
    },
    totalMoney: {
      type: Number,
      default: 0
    },
    discountMoney: {
      type: Number,
      default: 0
    },
    discountCredit: {
      type: Number,
      default: 0
    },
    deleted: {
      type: Number,
      default: 0
    },
    cashType: {
      type: String,
      enum: ["in", "out"],
      required: true
    },
    isRefund: {
      type: Boolean,
      default: false
    },
    invoiceType: {
      type: String,
      enum: [
        "sale_prescription",
        "prescription",
        "paraclinical",
        "service",
        "promotion",
        "call_his",
        "chat",
        "appointment",
        "refund_sale_prescription",
        "refund_prescription",
        "refund_appointment",
        "refund_paraclinical",
        "refund_service",
        "refund_other",
        "napas",
        "one_pay",
        "top-up",
        "oh_card",
        "epay_bank",
        "nganluong",
        "oh_foundation",
        "schedule_appointment",
        "refund_schedule_appointment",
        "debit",
        "lixi",
        "onepay_atm",
        "onepay_visa",
        "his_thuho_ngoaitru",
        "his_tamung_noitru",
        "refund_from_his",
        "refund_his_tamung_noitru",
        "refund_his_thuho_ngoaitru",
        "refund_his_thuho_toathuoc"
      ],
      required: true
    },
    epay: {
      type: Schema.Types.ObjectId
    },
    nganluong: {
      type: Schema.Types.ObjectId
    },
    onepay: {
      type: Schema.Types.ObjectId
    },
    invoiceRefund: {
      type: Schema.Types.ObjectId
    },
    prescription: {
      type: Schema.Types.ObjectId
    },
    prescription_new: {
      type: Schema.Types.ObjectId
    },
    sale_prescription: {
      type: Schema.Types.ObjectId
    },
    paraclinical: {
      type: Schema.Types.ObjectId
    },
    service: {
      type: Schema.Types.ObjectId
    },
    order: {
      type: Schema.Types.ObjectId
    },
    callHistory: {
      type: Schema.Types.ObjectId
    },
    promotion: {
      type: Schema.Types.ObjectId
    },
    promotionCode: {
      type: String
    },
    chat: {
      type: Schema.Types.ObjectId
    },
    appointment: {
      type: Schema.Types.ObjectId
    },
    napas: {
      type: Schema.Types.ObjectId
    },
    onePay: {
      type: Schema.Types.ObjectId
    },
    ohSerial: {
      type: String
    },
    topUpBy: {
      type: Schema.Types.ObjectId
    },
    payment: {
      type: String,
      enum: ["prepay", "postpaid"],
      default: "prepay",
      required: true
    },
    seq: {
      type: Number
    },
    code: {
      type: String
    },
    created_time: {
      type: Date,
      default: Date.now,
      required: true
    },
    modified_time: {
      type: Date,
      default: Date.now,
      required: true
    },
    plusPoint: {
      type: Boolean,
      default: false
    },
    paymentSystem: {
      type: String,
      enum: ["droh", "his"],
      default: "droh"
    },
    amount_tax: {
      type: Number,
      default: 0
    },
    currency: {
      type: String,
      enum: "vnd",
      default: "vnd"
    },
    amount_unpay: {
      type: Number,
      default: 0
    },
    amount_paid: {
      type: Number,
      default: 0
    },
    inv_items: {
      type: [Schema.Types.ObjectId]
    },
    sub_invs: {
      type: [Schema.Types.ObjectId]
    },
    virtual: {
      // not include in revenue
      type: Boolean,
      default: false
    },
    registerAgain: Boolean,
    // Id His oh foundation
    oh_foundation_tran_code: {
      type: String
    },
    schedule_appointment_id: {
      type: Schema.Types.ObjectId
    },
    lixiId: {
      type: Schema.Types.ObjectId,
      ref: "lixihistorys"
    },
    lixiFromUser: {
      type: Schema.Types.ObjectId,
      ref: "users"
    },
    lixiToUser: {
      type: Schema.Types.ObjectId,
      ref: "users"
    },
    lixiRefund: {
      type: Boolean,
      default: false
    },
    refundType: {
      type: String,
      enum: ["full_part", "not_full_part"]
    },
    isNext: {
      type: Boolean
    },
    debit_info: { //debit_info.payment_method -> emun : ["atm","cash","visa"]
      type: Object
      // receive_method: {type: String, enum: ['atm', 'cash', 'visa/master']}, Hình thức nhận
      // type: String,
      // reason: String,
      // payment_method: {type: String, enum: ['atm', 'cash', 'visa/master']},
      // inv_debit_code: String,
      // serial: String,
      // bank_info:{
      //   bankName: String,
      //   branchName: String,
      //   customerName: String,
      //   accountNumber: String,
      //   cardNumber: String
      // },
      // transfer: {
      //   isReturned: {type: Boolean},
      //   user: String
      // }
    },
    inv_debit : { type : Schema.Types.ObjectId },// Debit for inv
    debit_by : { type : Schema.Types.ObjectId }, // inv debit 
    debit_inv_code : { type : String },// inv debit code
    note: {
      type: String
    },
    amount_refund: {
      type: Number
    }, // total amount refund
    accounting: { type: Schema.Types.ObjectId },
    isAccounting: { type: Boolean, default: false },
    cash_in_source : { type : String , enum : [ 'in_cash', 'transfer', 'cash', 'visa/master','atm'] },
    history_in_source:[{
      reason: String,
      before: {
        cash_in_source: { type : String , enum : [ 'in_cash', 'transfer', 'cash', 'visa/master','atm'] },
        cash: Number,
        atm: Number,
        visa_master: Number
      },
      after:{
        cash_in_source: { type : String , enum : [ 'cash', 'visa/master','atm'] },
        cash: Number,
        atm: Number,
        visa_master: Number
      },
      value: Number, 
      user: {type: Schema.Types.ObjectId},
      created_time: {
        type: Date,
        default: Date.now,
        required: true
      }
    }],
    keep_draw_money: {
      keep_amount: {
        type: Number
      },
      return_amount: {
        type: Number
      },
      rate: {
        draw_type: {
          type: String,
          enum: ['percent', 'amount'],
        },
        draw_value: Number,
      }
    },
    meta : { type : Object }
  },
  {
    collection: "invoices",
    usePushEach: true
  }
);

const disablePlusPoints = [
  "napas",
  "one_pay",
  "top-up",
  "oh_card",
  "epay_bank",
  "nganluong",
  "onepay_atm",
  "onepay_visa"
];

// var invoiceSchema = new Schema(
//   {
//     creator: {
//       type: Schema.Types.ObjectId
//     },
//     user: {
//       type: Schema.Types.ObjectId
//     },
//     status: {
//       type: String,
//       enum: ["new", "paid", "cancel"],
//       default: "new"
//     },
//     useCreditPayment: {
//       type: Boolean,
//       default: false
//     },
//     checkPromotion: {
//       type: Boolean,
//       default: false
//     },
//     originCredit: {
//       type: Number,
//       default: 0
//     },
//     totalCredit: {
//       type: Number,
//       default: 0
//     },
//     originMoney: {
//       type: Number,
//       default: 0
//     },
//     totalMoney: {
//       type: Number,
//       default: 0
//     },
//     discountMoney: {
//       type: Number,
//       default: 0
//     },
//     discountCredit: {
//       type: Number,
//       default: 0
//     },
//     deleted: {
//       type: Number,
//       default: 0
//     },
//     cashType: {
//       type: String,
//       enum: ["in", "out"],
//       required: true
//     },
//     isRefund: {
//       type: Boolean,
//       default: false
//     },
//     invoiceType: {
//       type: String,
//       enum: [
//         "prescription",
//         "paraclinical",
//         "service",
//         "promotion",
//         "call_his",
//         "chat",
//         "appointment",
//         "refund_prescription",
//         "refund_appointment",
//         "refund_paraclinical",
//         "refund_service",
//         "refund_other",
//         "napas",
//         "one_pay",
//         "top-up",
//         "oh_card",
//         "epay_bank",
//         "nganluong",
//         "oh_foundation",
//         "schedule_appointment",
//         "refund_schedule_appointment",
//         "debit",
//         "lixi",
//         "onepay_atm",
//         "onepay_visa",
//         "his_thuho_ngoaitru",
//         "his_tamung_noitru",
//         "refund_from_his"
//       ],
//       required: true
//     },
//     epay: {
//       type: Schema.Types.ObjectId
//     },
//     nganluong: {
//       type: Schema.Types.ObjectId
//     },
//     onepay: {
//       type: Schema.Types.ObjectId
//     },
//     invoiceRefund: {
//       type: Schema.Types.ObjectId
//     },
//     prescription: {
//       type: Schema.Types.ObjectId
//     },
//     prescription_new: {
//       type: Schema.Types.ObjectId
//     },
//     sale_prescription: {
//       type: Schema.Types.ObjectId
//     },
//     paraclinical: {
//       type: Schema.Types.ObjectId
//     },
//     service: {
//       type: Schema.Types.ObjectId
//     },
//     order: {
//       type: Schema.Types.ObjectId
//     },
//     callHistory: {
//       type: Schema.Types.ObjectId
//     },
//     promotion: {
//       type: Schema.Types.ObjectId
//     },
//     promotionCode: {
//       type: String
//     },
//     chat: {
//       type: Schema.Types.ObjectId
//     },
//     appointment: {
//       type: Schema.Types.ObjectId
//     },
//     napas: {
//       type: Schema.Types.ObjectId
//     },
//     onePay: {
//       type: Schema.Types.ObjectId
//     },
//     ohSerial: {
//       type: String
//     },
//     topUpBy: {
//       type: Schema.Types.ObjectId
//     },
//     payment: {
//       type: String,
//       enum: ["prepay", "postpaid"],
//       default: "prepay",
//       required: true
//     },
//     seq: {
//       type: Number
//     },
//     code: {
//       type: String
//     },
//     created_time: {
//       type: Date,
//       default: Date.now,
//       required: true
//     },
//     modified_time: {
//       type: Date,
//       default: Date.now,
//       required: true
//     },
//     plusPoint: {
//       type: Boolean,
//       default: false
//     },
//     paymentSystem: {
//       type: String,
//       enum: ["droh", "his"],
//       default: "droh"
//     },
//     amount_tax: {
//       type: Number,
//       default: 0
//     },
//     currency: {
//       type: String,
//       enum: "vnd",
//       default: "vnd"
//     },
//     amount_unpay: {
//       type: Number,
//       default: 0
//     },
//     amount_paid: {
//       type: Number,
//       default: 0
//     },
//     inv_items: {
//       type: [Schema.Types.ObjectId]
//     },
//     sub_invs: {
//       type: [Schema.Types.ObjectId]
//     },
//     virtual: {
//       // not include in revenue
//       type: Boolean,
//       default: false
//     },
//     registerAgain: Boolean,
//     // Id His oh foundation
//     oh_foundation_tran_code: {
//       type: String
//     },
//     schedule_appointment_id: {
//       type: Schema.Types.ObjectId
//     },
//     lixiId: {
//       type: Schema.Types.ObjectId,
//       ref: "lixihistorys"
//     },
//     lixiFromUser: {
//       type: Schema.Types.ObjectId,
//       ref: "users"
//     },
//     lixiToUser: {
//       type: Schema.Types.ObjectId,
//       ref: "users"
//     },
//     lixiRefund: {
//       type: Boolean,
//       default: false
//     },
//     refundType: {
//       type: String,
//       enum: ["full_part", "not_full_part"]
//     },
//     isNext: {
//       type: Boolean
//     },
//     debit_info: {
//       type: Object
//     },
//     note: {
//       type: String
//     },
//     amount_refund: {
//       type: Number
//     } // total amount refund
//   },
//   {
//     collection: "invoices",
//     usePushEach: true
//   }
// );

invoiceSchema.index(
  {
    seq: 1,
    code: 1
  },
  {
    unique: true
  }
);

var Helper = require("../helper/helper");
var InvoiceService = require("../service/invoice");
var UserModel = mongoose.model("User", require("./user"));
var Config = require("../config/config.json");

invoiceSchema.pre("save", function(next) {
  var self = this;
  try {
    if (this.isNew) {
      // self.created_time = new Date();
      self.amount_unpay = self.totalCredit;
      if (self.user) {
        next();
      } else {
        next(new Error("user not found"));
      }
    }
  } catch (ex) {
    console.log(ex);
    next(ex);
  }
});

invoiceSchema.pre("update", function(next) {
  var self = this;
  var setCond = self._update["$set"];
  var pushCond = self._update["$push"];
  var conditions = self._conditions;
  console.log("setCond,pushCond,conditions ", setCond, pushCond, conditions);
  if (setCond && setCond.plusPoint) {
    self.willplusPoint = false;
    next();
  } else if (setCond && conditions && conditions._id && setCond.status && setCond.status == "paid") {
    console.log("self.willplusPoint count ");
    self.model
      .findOne({
        _id: conditions._id
      })
      .then(function(invoice) {
        console.log("invoice ", invoice);
        if (invoice && invoice.status == "new") {
          console.log("self.willplusPoint test new ");
          if (!disablePlusPoints.includes(invoice.invoiceType)) {
            self.willplusPoint = true;
          }
          self._id = invoice._id;
          self.setPaid = true;
        }
        next();
      })
      .catch(function(err) {
        next(err);
      });
  } else next();
});

var Config = require("../config/config.json");

invoiceSchema.post("update", function(doc, next) {
  var InvoiceService = require("../service/invoice");
  var self = this;
  if (self.willplusPoint) {
    // next();
    console.log("self.willplusPoint test ", self.willplusPoint);
    PlusPoint(self._id, self.model).then(function(result) {
      self.model
        .update(
          {
            _id: self._id
          },
          {
            $set: {
              plusPoint: true
            }
          }
        )
        .then(function(result) {
          console.log("Plush Point ", result);
          next();
        });
    });
  } else next();
});

invoiceSchema.post("update", async function(doc, next) {
  var InvoiceService = require("../service/invoice");
  var self = this;

  if (self.setPaid) {
    console.log("InvoiceService.SendNoti call!");
    try {
      let test = InvoiceService.SendNoti(self._id).then();
      console.log("send noti test", test);
      next();
    } catch (error) {
      console.log("send noti failed", error.message);
      next();
    }
    // return InvoiceService.SendNoti(self._id)
    //   .then(function(result) {
    //     console.log("InvoiceService.SendNoti ", result);
    //     next();
    //   })
    //   .catch(function(err) {
    //     console.log(err);
    //     next();
    //   });
  } else {
    next();
  }
});


function PlusPoint(invoiceId, InvoiceModel) {
  var UserModel = require("../models/user");
  var ratePrePay = Config.plusPoint.prePay;
  var ratePostPay = Config.plusPoint.postPaid;
  return new Promise(function(resolve, reject) {
    return InvoiceModel.findOne({
      _id: invoiceId,
      plusPoint: false
    }).then(function(invoice) {
      console.log("Plus Point ", invoice);
      if (!invoice) {
        console.log("Invoice not found");
        resolve(true);
        return;
      }

      if (invoice.invoiceType == "virtual") {
        console.log("virtual not plus point");
        resolve(true);
        return;
      }

      var willPlus = false;
      var point = Math.round(invoice.totalCredit / parseInt(Config.plusPoint.prePay));
      if (invoice.payment == "postpaid") {
        point = Math.round(invoice.totalCredit / parseInt(Config.plusPoint.postPaid));
      }

      if (invoice.cashType == "in") {
        if (
          invoice.invoiceType == "refund_prescription" ||
          invoice.invoiceType == "refund_appointment" ||
          invoice.invoiceType == "refund_paraclinical" ||
          invoice.invoiceType == "refund_service" ||
          invoice.invoiceType == "refund_other"
        ) {
          point = -point;
          willPlus = true;
        } else if (
          invoice.invoiceType == "one_pay" ||
          invoice.invoiceType == "napas" ||
          invoice.invoiceType == "top-up" ||
          invoice.invoiceType == "oh_card"
        ) {
          willPlus = true;
        }
      } else {
        willPlus = true;
      }

      if(invoice.invoiceType == "debit") {
        point = -point;
        willPlus = true;
      }

      if(invoice.debit_info 
        && invoice.debit_info.type == 'withdraw'){
        willPlus = false;
      }

      if (point == 0) willPlus = false;

      if (willPlus) {
        if (invoice.lixiRefund) {
          return UserModel.Model.findById(invoice.lixiFromUser)
            .then(function(user) {
              var url = Config.droh_api + "/api/pointAccount/balance";
              console.log("Config.plusPoint prePay,postPaid ", Config.plusPoint.prePay, Config.plusPoint.postPaid);

              var opt = {
                url: url,
                method: "PUT",
                headers: {
                  oh_token: user.token
                },
                body: {
                  one_health_msg: {
                    point: point,
                    type: invoice.invoiceType,
                    invoiceId: invoice._id
                  }
                },
                json: true
              };
              console.log("opt point Account ", opt);
              Helper.RequestPromise(opt)
                .then(function(result) {
                  if (result && result.result == "true") {
                    resolve(result);
                  } else {
                    reject(new Error("Request status fail"));
                  }
                })
                .catch(function(err) {
                  reject(err);
                });
            })
            .catch(function(err) {
              reject(err);
            });
        } else {
          return UserModel.Model.findById(invoice.user)
            .then(function(user) {
              var url = Config.droh_api + "/api/pointAccount/balance";
              console.log("Config.plusPoint prePay,postPaid ", Config.plusPoint.prePay, Config.plusPoint.postPaid);

              var opt = {
                url: url,
                method: "PUT",
                headers: {
                  oh_token: user.token
                },
                body: {
                  one_health_msg: {
                    point: point,
                    type: invoice.invoiceType,
                    invoiceId: invoice._id
                  }
                },
                json: true
              };
              console.log("opt point Account ", opt);
              Helper.RequestPromise(opt)
                .then(function(result) {
                  if (result && result.result == "true") {
                    resolve(result);
                  } else {
                    reject(new Error("Request status fail"));
                  }
                })
                .catch(function(err) {
                  reject(err);
                });
            })
            .catch(function(err) {
              reject(err);
            });
        }
      } else {
        console.log("Not Allow plus point");
        resolve(invoice);
      }
    });
  });
}

module.exports = invoiceSchema;
