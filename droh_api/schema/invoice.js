var mongoose = require('mongoose');
var moment = require('moment');
var Schema = mongoose.Schema;
const hospitalSources = require('../schedule_appointment/schedule.const').Sources.map(item => item.key);
const hisTypes = [
  'his_thuho_ngoaitru',
  'refund_his_thuho_ngoaitru',
  'his_tamung_noitru',
  'refund_his_tamung_noitru',
  'refund_from_his',
  'his_thuho_toathuoc',
  'refund_his_thuho_toathuoc',
  'his_thanhtoan_xuatvien',
  'refund_his_thanhtoan_xuatvien',
  'his_tratien_xuatvien'
];
const thuhoSources = ['hong_duc', 'dr_khoa'];
const hisToaThuocVersion = 'v2';
const hisToaThuoc = new Schema(
  {
    dst_invoice_id: { type: String },
    invoice_code: { type: String },
    invoice: {},
    invoice_detail: [],
    patient: {},
    pres_detail: {},
    drug_list: [],
    hide_drug_list: [],
    raw_drug_list: [],
    requests: [],
    version: { type: String, default: hisToaThuocVersion }
  },
  { _id: false, versionKey: false }
);

const hisMetaSchema = new Schema(
  {
    patient_info: {},
    invoice: {
      his_invoice: {
        type: String
      },
      invoice2T: {
        type: String
      },
      invoice1U: {
        type: String
      },
      pay_receipt_id: {
        type: Number
      },
      pay_payment_account_id: {
        type: Number
      }
    },
    ticket: {
      ticket_id: {
        type: Number
      },
      ticket_items: [],
      total_price: {
        type: Number
      }
    },
    treatment_item: {},
    summary: {
      total_BNTT: {
        type: Number
      },
      total_PAYMENT: {
        type: Number
      },
      total_SERVICE_PRICE: {
        type: Number
      }
    },
    requestData: {},
    responseData: {},
    getSeqRequest: {},
    getSeqResponse: {},
    his_prescription: {
      type: hisToaThuoc
    }
  },
  {
    _id: false,
    versionKey: false
  }
);

const hisMetaRequired = [...hisTypes];

// const hospitalRequired = [...hisTypes].filter(item => item !== 'refund_from_his');
const hospitalRequired = [...hisTypes];

const disablePlusPoints = [
  'napas',
  'one_pay',
  'top-up',
  'oh_card',
  'epay_bank',
  'nganluong',
  'onepay_atm',
  'onepay_visa'
];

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
      enum: ['new', 'paid', 'cancel'],
      default: 'new'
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
      enum: ['in', 'out'],
      required: true
    },
    isRefund: {
      type: Boolean,
      default: false
    },
    invoiceType: {
      type: String,
      enum: [
        'sale_prescription',
        'prescription',
        'paraclinical',
        'service',
        'promotion',
        'call_his',
        'chat',
        'appointment',
        'refund_sale_prescription',
        'refund_prescription',
        'refund_appointment',
        'refund_paraclinical',
        'refund_service',
        'refund_other',
        'napas',
        'one_pay',
        'top-up',
        'oh_card',
        'epay_bank',
        'nganluong',
        'oh_foundation',
        'schedule_appointment',
        'refund_schedule_appointment',
        'lixi',
        'onepay_atm',
        'onepay_visa',
        'his_thuho_ngoaitru',
        'refund_his_thuho_ngoaitru',
        'his_tamung_noitru',
        'refund_his_tamung_noitru',
        'his_thuho_toathuoc',
        'refund_his_thuho_toathuoc',
        'refund_from_his',
        'his_thanhtoan_xuatvien',
        'refund_his_thanhtoan_xuatvien',
        'his_sync_ngoaitru',
        'call_video_schedule',
        'refund_call_video_schedule',
        'his_tratien_xuatvien'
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
      enum: ['prepay', 'postpaid'],
      default: 'prepay',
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
      enum: ['droh', 'his'],
      default: 'droh'
    },
    amount_tax: {
      type: Number,
      default: 0
    },
    currency: {
      type: String,
      enum: 'vnd',
      default: 'vnd'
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
      ref: 'lixihistorys'
    },
    lixiFromUser: {
      type: Schema.Types.ObjectId,
      ref: 'users'
    },
    lixiToUser: {
      type: Schema.Types.ObjectId,
      ref: 'users'
    },
    lixiRefund: {
      type: Boolean,
      default: false
    },
    refundType: {
      type: String,
      enum: ['full_part', 'not_full_part']
    },
    isNext: {
      type: Boolean
    },
    note: {
      type: String
    },
    amount_refund: {
      type: Number
    }, // total amount refund
    his_meta: {
      type: hisMetaSchema,
      required: function() {
        return hisMetaRequired.includes(this.invoiceType);
      },
      default: {}
    },
    hospital_source: {
      type: String,
      enum: hospitalSources,
      required: function() {
        return hospitalRequired.includes(this.invoiceType);
      }
    },
    thu_ho: {
      type: Boolean,
      default: function() {
        return hisTypes.includes(this.invoiceType);
      }
    },
    thuho_source: {
      type: String,
      enum: thuhoSources
    },
    is_sync_by: {
      type: String,
      enum: ['hong_duc', 'dr_khoa']
    },
    his_created_time: Date,
    is_active: {
      type: Boolean,
      default: true
    },
    his_meta_sync: {},
    exactlyPromotion: {
      type: Boolean
    },
    refund_from_his_time: {
      type: Date
    },
    book_online_exam:{
      type: mongoose.Schema.Types.ObjectId,
      ref: 'BookOnline'
    },
    inv_partner:{
      type: String
    },
    auto_pay : { type : Boolean, default : false }
  },
  {
    collection: 'invoices',
    usePushEach: true
  }
);

// invoiceSchema.index(
//   {
//     seq: 1,
//     code: 1,
//     hospital_source: 1,
//     thu_ho: 1
//   },
//   {
//     unique: true
//   }
// );

var Helper = require('../helper/helper');
var InvoiceService = require('../service/invoice');
var UserModel = mongoose.model('User', require('./user'));
var Config = require('../config/config.json');

const refundInvoiceType = [
  'refund_sale_prescription',
  'refund_prescription',
  'refund_appointment',
  'refund_paraclinical',
  'refund_service',
  'refund_other',
  'refund_schedule_appointment',
  'refund_from_his',
  'refund_call_video_schedule'
];

invoiceSchema.pre('save', function(next) {
  var OHHelper = require('../helper/oh_card');
  var self = this;
  if (self.isNext) return next();
  self.amount_tax = 0;
  var collectionName = null;
  if (self.schema.options || self.schema.options.collection) {
    collectionName = self.schema.options.collection;
  }
  if (!self.isNew) {
    //next();
    return next();
  } else {
    self.wasNew = true;
    self.created_time = new Date();
    self.totalCredit = self.totalMoney;
    self.amount_unpay = self.totalMoney;
    if (self.seq && self.code) {
      return next();
    }

    if (!collectionName) {
      return next();
    }

    var code = '';
    var symbol = '';
    if (collectionName == 'invoices' && self.invoiceType) {
      if (refundInvoiceType.indexOf(self.invoiceType) > -1) {
        code = `PC-${moment().format('DDMMYYYY')}-`;
      } else {
        code = Helper.FormatCode(collectionName);
      }
    } else {
      code = Helper.FormatCode(collectionName);
    }
    OHHelper.GenCodeBySeq(collectionName, 'seq', code + '', function(err, result) {
      if (err) {
        console.log('error ', err);
        next(err);
        return;
      }

      console.log('result ', result);
      if (result) {
        self.code = result.code;
        self.seq = result.seq;
        // add value of invoice_code to note and inv_partner !
        if(hisTypes.includes(self.invoiceType)){
          self.note = result.code;
          self.inv_partner = result.code;
        }
        next();
      } else {
        var error = new Error('Gen code error');
        next(error);
      }
    });
  }

  //next();
});

invoiceSchema.pre('save', function(next) {
  var self = this;
  if (self.isNext) return next();
  try {
    if (this.isNew) {
      if (self.user) {
        console.log('self user', self.user);
        next();
      } else {
        console.log('self ', self);
        console.log('self id', self._id);
        next(new Error('user not found'));
      }
    } else {
      next();
    }
  } catch (ex) {
    console.log(ex);
    next(ex);
  }
});

var Config = require('../config/config.json');

invoiceSchema.pre('update', function(next) {
  var self = this;
  var setCond = self._update['$set'];
  // var pushCond = self._update["$push"];
  var conditions = self._conditions;
  console.log('setCond,conditions ', setCond, conditions);
  if (setCond.plusPoint) {
    self.willplusPoint = false;
    next();
  } else if (conditions._id && setCond.status && setCond.status == 'paid') {
    console.log('self.willplusPoint count ');
    self.model
      .findOne({
        _id: conditions._id
      })
      .then(function(invoice) {
        console.log('invoice ', invoice);
        if (invoice && invoice.status == 'new') {
          console.log('self.willplusPoint test new ');
          if (!disablePlusPoints.includes(invoice.invoiceType)) {
            self.willplusPoint = true;
          }
          self._id = invoice._id;
        }
        next();
      })
      .catch(function(err) {
        next(err);
      });
    // } else if (conditions._id && setCond.invoiceType === "refund_prescription") {
    //   self.model
    //     .findOne({ _id: conditions._id })
    //     .then(function(invoice) {
    //       if (
    //         invoice &&
    //         invoice.invoiceType === "prescription" &&
    //         invoice.payment === "prepay"
    //       ) {
    //         self.willplusPoint = true;
    //         self.isRefund = true;
    //         self._id = invoice._id;
    //       }
    //       next();
    //     })
    //     .catch(function(err) {
    //       next(err);
    //     });
  } else next();
});

invoiceSchema.pre('update', function(next) {
  var self = this;
  var setCond = self._update['$set'] || {};
  var conditions = self._conditions || {};
  if (conditions._id && setCond.payment && setCond.payment == 'postpaid') {
    this.model.findById(conditions._id).then(function(invoice) {
      if (!invoice) return next(new Error('not found invoice id ' + conditions._id));

      if (invoice.payment == 'prepay' && !hisTypes.includes(invoice.invoiceType)) {
        self._id = invoice._id;
        self.ReCheckPromotion = true;
      }
      next();
    });
  } else {
    next();
  }
});

invoiceSchema.pre('update', function(next) {
  var self = this;
  var setCond = self._update['$set'] || {};
  var conditions = self._conditions;
  console.log('setCond,conditions ', setCond, conditions);
  if (setCond.status && setCond.status == 'paid' && conditions._id) {
    self.model
      .findOne({
        _id: conditions._id
      })
      .then(function(invoice) {
        console.log('invoice ', invoice);
        if (!invoice) {
          throw new Error('invoice not found id ', conditions._id);
          return;
        }

        if (invoice.status == 'new') {
          self._id = invoice._id;
          self.setPaid = true;
          self.preData = invoice;
        }

        next();
      })
      .catch(function(err) {
        console.log(err);
        next(err);
      });
  } else {
    next();
  }
});

invoiceSchema.post('update', function(doc, next) {
  var InvoiceService = require('../service/invoice');
  var self = this;
  if (self.ReCheckPromotion) {
    InvoiceService.CheckPromotionForInvoicePromise(self._id)
      .then(function(result) {
        console.log('InvoiceService.CheckPromotionForInvoice ', result);
        next();
      })
      .catch(function(err) {
        console.log(err);
        next(err);
      });
  } else if (self.willplusPoint) {
    // next();
    console.log('self.willplusPoint test ', self.willplusPoint);
    console.log('------->DEBUG', doc);
    PlusPoint(self._id, self.model, self.isRefund).then(function(rs) {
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
          console.log('Plush Point ', result);
          next();
        });
    });
  } else next();
});

//
var UpdateOnePayment = function(onePayId, status) {
  return new Promise(function(resolve, reject) {
    try {
      var OnePaymentModel = require('../models/1pay_payment');
      OnePaymentModel.Model.update(
        {
          _id: onePayId
        },
        {
          $set: {
            status: status
          }
        }
      )
        .then(function(result) {
          resolve(result);
        })
        .catch(function(err) {
          reject(err);
        });
    } catch (ex) {
      reject(ex);
    }
  });
};
invoiceSchema.post('update', async function(doc, next) {
  try {
    var InvoiceService = require('../service/invoice');
    const invoiceModel = require('../models/invoice');
    var self = this;
    if (self.setPaid) {
      // Update OnePay
      if (self.preData.onePay && self.preData.invoiceType == 'one_pay') {
        // Update done
        UpdateOnePayment(self.preData.onePay, 4);
      }

      console.log('InvoiceService.SendNoti call!');
      let invoiceInfo = await invoiceModel.Model.findOne({
        _id: self._id
      });
      if (invoiceInfo && invoiceInfo.invoiceType === 'lixi') {
        // let invoiceId = self._id;
        // let dataSendNoti = {
        //   title: "DrOH Lì Xì Tết",
        //   body: "",
        //   extra: { invoiceId },
        //   type: 1
        // };
        // let lixiInfo = await lixiModel.findOne({ _id: invoiceInfo.lixiId });
        // let targetUserInfo = await userModel.Model.findOne({
        //   _id: invoiceInfo.lixiToUser
        // });
        // let toUsername =
        //   targetUserInfo["username"] || targetUserInfo["username2"];
        // let fromUserInfo = await userModel.Model.findOne({
        //   _id: lixiInfo.fromUser
        // });
        // let fromUsername = fromUserInfo["username"] || fromUserInfo["username2"];
        // if (lixiInfo.serviceType === "money") {
        //   if (invoiceInfo.cashType === "out") {
        //     dataSendNoti[
        //       "body"
        //     ] = `Bạn đã lì xì thành công đến số ${toUsername} !`;
        //     return InvoiceService.SendNotiForLiXi(invoiceInfo.user, dataSendNoti)
        //       .then(function(result) {
        //         console.log("InvoiceService.SendNoti ", result);
        //         next();
        //       })
        //       .catch(function(err) {
        //         console.log(err);
        //         next();
        //       });
        //   } else if (invoiceInfo.cashType === "in") {
        //     dataSendNoti["body"] = `Bạn đã nhận được lì xì từ ${fromUsername}`;
        //     return InvoiceService.SendNotiForLiXi(invoiceInfo.user, dataSendNoti)
        //       .then(function(result) {
        //         console.log("InvoiceService.SendNoti ", result);
        //         next();
        //       })
        //       .catch(function(err) {
        //         console.log(err);
        //         next();
        //       });
        //   }
        // } else if (lixiInfo.serviceType === "service") {
        //   let arrPromise = [];
        //   arrPromise.push(
        //     InvoiceService.SendNotiForLiXi(invoiceInfo.lixiFromUser, {
        //       title: "DrOH Lì Xì Tết",
        //       body: `Bạn đã lì xì thành công đến số ${toUsername}`,
        //       extra: { invoiceId },
        //       type: 1
        //     })
        //   );
        //   arrPromise.push(
        //     InvoiceService.SendNotiForLiXi(invoiceInfo.lixiToUser, {
        //       title: "DrOH Lì Xì Tết",
        //       body: `Bạn đã nhận được lì xì từ ${fromUsername}`,
        //       extra: { invoiceId },
        //       type: 1
        //     })
        //   );
        //   return Promise.all(arrPromise)
        //     .then(finalRs => {
        //       console.log("InvoiceService.SendNoti ", finalRs);
        //       next();
        //     })
        //     .catch(err => {
        //       console.log(err);
        //       next();
        //     });
        // }
        next();
      } else {
        return InvoiceService.SendNoti(self._id)
          .then(function(result) {
            console.log('InvoiceService.SendNoti ', result);
            next();
          })
          .catch(function(err) {
            console.log(err);
            next();
          });
      }
    } else {
      next();
    }
  } catch (error) {
    console.log('[invoice schema post update] has error:', error);
  }
});

function PlusPoint(invoiceId, InvoiceModel, isRefund = false) {
  var UserModel = require('../models/user');
  var ratePrePay = Config.plusPoint.prePay;
  var ratePostPay = Config.plusPoint.postPaid;
  return new Promise(function(resolve, reject) {
    if (isRefund) {
      return InvoiceModel.findOne({
        _id: invoiceId,
        plusPoint: true
      }).then(function(invoice) {
        if (!invoice) {
          console.log('Invoice not found');
          return resolve(true);
        }
        console.log('invoice.invoiceType ', invoice.invoiceType);
        if (invoice.invoiceType !== 'prescription' || invoice.payment !== 'prepay' || invoice.status !== 'paid') {
          return resolve(true);
        }
        var willPlus = true;
        var point = Math.round(invoice.totalCredit / parseInt(Config.plusPoint.prePay));
        point = -point;
        if (point == 0) willPlus = false;
        if (willPlus) {
          return UserModel.Model.findById(invoice.user)
            .then(function(user) {
              var url = Config.url_server + '/api/pointAccount/balance';
              console.log('Config.plusPoint prePay,postPaid ', Config.plusPoint.prePay, Config.plusPoint.postPaid);

              var opt = {
                url: url,
                method: 'PUT',
                headers: {
                  oh_token: user.token
                },
                body: {
                  one_health_msg: {
                    point,
                    type: `refund_${invoice.invoiceType}`,
                    invoiceId: invoice._id
                  }
                },
                json: true
              };

              console.log('opt point Account ', opt);
              return Helper.RequestPromise(opt)
                .then(function(result) {
                  // console.log("result2", result);
                  if (result && result.result == 'true') {
                    return resolve(result);
                  } else {
                    return reject(new Error('Request statsu fail'));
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
          console.log('Not Allow plus point');
          return resolve(invoice);
        }
      });
    }
    return InvoiceModel.findOne({
      _id: invoiceId,
      plusPoint: false
    }).then(function(invoice) {
      console.log('Plus Point ', invoice);
      if (!invoice) {
        console.log('Invoice not found');
        return resolve(true);
      }

      console.log('invoice.invoiceType ', invoice.invoiceType);
      if (invoice.invoiceType == 'oh_foundation') {
        return resolve(true);
      }

      if (invoice.virtual == true) {
        console.log('virtual not plus point');
        return resolve(true);
      }

      var willPlus = false;
      var point = Math.round(invoice.totalCredit / parseInt(Config.plusPoint.prePay));
      if (invoice.payment == 'postpaid') {
        point = Math.round(invoice.totalCredit / parseInt(Config.plusPoint.postPaid));
      }

      if (invoice.cashType == 'in') {
        if (refundInvoiceType.indexOf(invoice.invoiceType) >= 0 || hisTypes.includes(invoice.invoiceType)) {
          point = -point;
          willPlus = true;
        } else if (!disablePlusPoints.includes(invoice.invoiceType)) {
          willPlus = true;
        }
      } else {
        willPlus = true;
      }

      if (invoice.invoiceType == 'debit') {
        point = -point;
        willPlus = true;
      }

      if (point == 0) willPlus = false;

      if (willPlus) {
        if (invoice.lixiRefund) {
          return UserModel.Model.findById(invoice.lixiFromUser)
            .then(function(user) {
              var url = Config.url_server + '/api/pointAccount/balance';
              console.log('Config.plusPoint prePay,postPaid ', Config.plusPoint.prePay, Config.plusPoint.postPaid);

              var opt = {
                url: url,
                method: 'PUT',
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

              console.log('opt point Account ', opt);
              return Helper.RequestPromise(opt)
                .then(function(result) {
                  console.log('result1', result);
                  if (result && result.result == 'true') {
                    return resolve(result);
                  } else {
                    return reject(new Error('Request statsu fail'));
                  }
                })
                .catch(function(err) {
                  return reject(err);
                });
            })
            .catch(function(err) {
              reject(err);
            });
        } else {
          return UserModel.Model.findById(invoice.user)
            .then(function(user) {
              var url = Config.url_server + '/api/pointAccount/balance';
              console.log('Config.plusPoint prePay,postPaid ', Config.plusPoint.prePay, Config.plusPoint.postPaid);

              var opt = {
                url: url,
                method: 'PUT',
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

              console.log('opt point Account ', opt);
              return Helper.RequestPromise(opt)
                .then(function(result) {
                  // console.log("result2", result);
                  if (result && result.result == 'true') {
                    return resolve(result);
                  } else {
                    return reject(new Error('Request statsu fail'));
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
        console.log('Not Allow plus point');
        return resolve(invoice);
      }
    });
  });
}

module.exports = invoiceSchema;
