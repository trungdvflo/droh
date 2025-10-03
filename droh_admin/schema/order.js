/**
 * Created by Admin on 8/23/2017.
 */
var Helper = require('../helper/helper');
var mongoose = require('mongoose');
const axios = require('axios');

const Config = require('../config/config.json');
var InvoiceModel = mongoose.model('Invoice', require('./invoice'));
var ParaclinicalModel = mongoose.model('Paraclinical', require('./paraclinical'));
var InvoiceItemModel = mongoose.model('InvoiceItems', require('./invoice_item'));
var InvoiceService = require('../service/invoice');
const FirebaseModel = require('mongoose').model('firebase_token', require('./firebase_token'));
var Schema = mongoose.Schema;

var orderSchema = new Schema(
  {
    user: {
      type: Schema.Types.ObjectId,
      ref: 'user'
    },
    service: {
      type: Schema.Types.ObjectId,
      ref: 'health_service'
    },
    first_name: String,
    last_name: String,
    phone: String,
    location: {
      address: String,
      province: new Schema(
        {
          province_id: Number,
          code: {
            type: String
          },
          vi_name: String,
          en_name: String
        },
        {
          _id: false
        }
      ),
      district: new Schema(
        {
          district_id: Number,
          vi_name: String,
          en_name: String
        },
        {
          _id: false
        }
      ),
      ward: new Schema(
        {
          ward_id: Number,
          auto_suggest_code: String,
          vi_name: String,
          en_name: String
        },
        {
          _id: false
        }
      )
    },
    assign: [],
    note: String,
    seq: Number,
    code: {
      type: String,
      //required : true,
      uppercase: true,
      trim: true
      //unique: true
    },
    payment_type: {
      type: Number
      // 1 : prepay , 2 postpaid
    },
    money_per_credit: Number,
    amount: Number,
    credit: Number,
    discount: Number,
    total_money: Number,
    total_credit: Number,
    status: {
      type: Number,
      default: 1 // 1 == new ,2 == confirm ,3 == patient cancel, 4 == web cancel, 5== done, 6 == his_cancel
    },
    deleted: {
      type: Number
    },
    hasPaidInvoice: {
      type: Boolean,
      default: false
    },
    invoice: {
      type: Schema.Types.ObjectId,
      ref: 'invoices'
    },
    created_time: {
      type: Date,
      default: Date.now
    },
    modified_time: {
      type: Date,
      default: Date.now
    },
    updated_time: {
      type: [],
      _id: false
    },
    his_verify: {
      type: Boolean,
      default: false
    },
    categoryType: {
      type: String,
      enum: ['examination', 'normal', 'request_paraclinical', 'prescription', 'take_blood', 'out_hospital'],
      default: 'normal'
    },
    paraclinicals: [Schema.Types.ObjectId],
    profile: {
      type: Schema.Types.ObjectId
    },
    order_status: {
      type: String,
      enum: [
        'draft',
        'staff_called',
        'expired',
        'wait_regis',
        'call_regis',
        'registed',
        'reg_locus',
        'cancel',
        'refund',
        'done'
      ],
      default: 'draft'
    },
    patient_cancel: Boolean,
    his_invoices: {
      type: [Schema.Types.ObjectId],
      default: []
    },
    cancel_by: {
      type: String,
      enum: ['user', 'droh', 'his'],
      default: 'user'
    },
    promotion_event: {
      type: Schema.Types.ObjectId
    },
    registerAgain: {
      type: Boolean
    },
    serial_exam: {
      type: Schema.Types.ObjectId
    },
    his_service_pack_code: { type: String },
    noti_conclude: [
      {
        time: Date
      }
    ],
    is_lixi: {
      type: Boolean,
      default: false
    },
    historyId: Schema.Types.ObjectId,
    close: { type: Boolean, default: false }, // For case service pack if close not update conclusion
    user_confirm: { type: Schema.Types.ObjectId },
    confirm_time: { type: Date },
    noti_conclude: { type: Array },
    doctor_his: {
      doctor_id: String,
      doctor_name: String
    },
    takeblood_info: {
      lat: { type: String },
      lng: { type: String },
      skills: [String],
      date_appointment: { type: Date },
      time_appointment: { type: String },
      address: { type: String },
      shipper: { type: Schema.Types.ObjectId, ref: 'user' },
      batch: { type: Schema.Types.ObjectId, ref: 'locus_batch' },
      plan: { type: Schema.Types.ObjectId, ref: 'locus_plan' },
      tour: { type: Schema.Types.ObjectId, ref: 'locus_tour' },
      locus_meta: {},
      locus_status: {
        type: String,
        enum: ['WAIT_REGIS', 'RECEIVED', 'WAITING', 'ACCEPTED', 'STARTED', 'COMPLETED', 'CANCELLED', 'ERROR'],
        default: 'WAIT_REGIS'
      },
      locus_task_id: String,
      feedback: {
        list_img: [{ type: Schema.Types.ObjectId, ref: 'images' }],
        content: String,
        rating: Number,
        created_time: { type: Date, default: Date.now }
      },
      visits: [
        {
          tripId: String,
          trackLink: String,
          amountTransaction: {
            exchangeType: {
              type: String,
              enum: ['COLLECT', 'NONE']
            },
            amount: {
              symbol: String,
              currency: String,
              amount: Number
            }
          },

          statusUpdates: [],
          id: String, //customer, homebase
          visitStatus: {
            receiveTime: String,
            triggerTime: String,
            checklistValues: {
              'pickup-photo-1': String,
              'pickup-photo-2': String,
              'pickup-signature': String,
              'drop-photo-1': String,
              'drop-photo-2': String,
              'drop-signature': String
            },
            status: String
          }
        }
      ]
    },
    source: {
      type: String,
      enum: ['hong_duc', 'ung_buou', 'drkhoa'],
      default: 'hong_duc'
    }
  },
  {
    collection: 'order'
  }
);

orderSchema.pre('save', function(next) {
  var self = this;
  if (self.isNew) {
    if (!self.order_status) self.order_status = 'draft';
    if (self.order_status) self.status = ChangeNewStatusToOld(self.order_status);
    if (!self.registerAgain) self.wasNew = true;
  }
  next();
});

orderSchema.post('save', function(doc, next) {
  if (doc.is_lixi === false) {
    var InvoiceService = require('../service/invoice');
    if (!doc.registerAgain && doc.wasNew && doc.categoryType != 'request_paraclinical') {
      try {
        var newInvoice = new InvoiceModel();
        if (doc.categoryType !== 'prescription') {
          newInvoice.invoiceType = 'service';
          newInvoice.service = doc.service;
        } else {
          newInvoice.invoiceType = 'prescription';
        }
        newInvoice.order = doc._id;
        newInvoice.cashType = 'out';
        newInvoice.payment = (doc.payment_type == 2 && 'prepay') || 'postpaid';
        newInvoice.creator = newInvoice.user = doc.user;
        newInvoice.originMoney = doc.amount;
        newInvoice.originCredit = doc.amount;
        newInvoice.discountCredit = newInvoice.discountMoney = doc.discount || 0;
        newInvoice.totalCredit = newInvoice.totalMoney = doc.total_credit;
        if (newInvoice.discountCredit > 0) newInvoice.checkPromotion = true;

        return InvoiceModel.create(newInvoice).then(async function(success) {
          let data = await doc.constructor.update(
            {
              _id: doc._id
            },
            {
              $set: {
                invoice: success._id
              }
            }
          );
          // .then(function(data) {
          //   console.log("updated", data);
          //   next();
          // });
          console.log('updated', data);

          if (success.payment == 'prepay') {
            var result = await InvoiceService.PaymentInvoice(success._id);
          }

          if (doc.payment_type == 1) {
            var invoice = await InvoiceService.CheckPromotionForInvoice(success);
          }

          if (doc.categoryType == 'examination') {
            // Create invoice item
            console.log('begin create invoice item');
            var result = await CreateInvoiceItemForExamnation(success._id, doc);
            console.log('result ', result);
            console.log('end create invoice item');
          }
          next();
        });
      } catch (ex) {
        console.log(ex);
      }
    } else {
      next();
    }
  }
  next();
});

orderSchema.pre('findOneAndUpdate', function(next) {
  var self = this;
  self.modified_time = new Date();
  self = ChangeOldAndNewStatus(self);
  next();
});

orderSchema.pre('update', function(next) {
  var self = this;
  self.modified_time = new Date();
  self = ChangeOldAndNewStatus(self);
  var setCond = self._update['$set'];
  var pushCond = self._update['$push'];
  var conditions = self._conditions;
  console.log('[Order Schema]setCond,conditions,pushCond ', setCond, conditions, pushCond);
  if (setCond && conditions._id && setCond.status && (setCond.status == 3 || setCond.status == 4)) {
    self.model
      .findOne({
        _id: conditions._id
      })
      .then(function(order) {
        console.log('order ', order);
        if (order && order.status && order.status < setCond.status && order.payment_type != 1) {
          self.refund = true;
          self._id = order._id;
          self.preDate = order;
        }

        next();
      });
  } else {
    next();
  }
});

orderSchema.pre('update', function(next) {
  var his_verify = this.getUpdate().$set.his_verify;
  console.log('his_verify ', his_verify);
  var self = this;
  if (his_verify) {
    self.model
      .findOne({
        _id: self._conditions._id
      })
      .then(function(order) {
        console.log('his_verify,order.his_verify ', his_verify, order.his_verify);
        if (order && his_verify && !order.his_verify) {
          self._id = order._id;
          self.his_verify = his_verify;
          self.paraclinicals = order.paraclinicals;
          self.invocieId = order.invoice;
        }

        console.log(self._id, self.his_verify, self.invocieId);
        next();
      });
  } else {
    next();
  }
});

orderSchema.post('update', function(doc, next) {
  var sef = this;
  console.log('sef.cancelOrder', sef.cancelOrder);
  console.log('sef.refund', sef.refund);
  if (sef.refund) {
    sef.model
      .findOne({
        _id: sef._id
      })
      .then(async function(order) {
        console.log('=========>order', order);
        await CreateInvoiceCancelOrder(order);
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

var ParaclinicalModel = mongoose.model('paraclinical', require('./paraclinical'));

orderSchema.post('update', function(doc, next) {
  var sef = this;
  console.log('update his');
  console.log('sef.his_verify ', sef.his_verify);
  if (sef.his_verify) {
    var length = sef.paraclinicals.length,
      i = 0;
    for (i; i < length; i++) {
      var _paraclinicalId = sef.paraclinicals[i];
      ParaclinicalModel.update(
        {
          _id: _paraclinicalId
        },
        {
          $set: {
            status: 4
          }
        }
      ).then(function(success) {});
    }

    console.log('sef.invocieId ', sef.invocieId);
    InvoiceModel.findOneAndUpdate(
      {
        _id: sef.invocieId,
        status: 'new'
      },
      {
        $set: {
          paymentSystem: 'his',
          status: 'paid'
        }
      }
    ).then(function(result) {
      console.log('update his', result);
    });

    next();
  } else next();
});

orderSchema.post('findOneAndUpdate', async function(doc, next) {
  const isCancelOrder = doc.order_status === 'wait_regis';
  const isValidType = ['examination', 'normal'].includes(doc.categoryType);
  if (isCancelOrder && isValidType) {
    try {
      const firebaseInfo = await FirebaseModel.findOne({ user: doc.user }).select({ token: 1, os: 1 });
      const dataSendNoti = {
        title: 'Đăng ký dịch vụ',
        body: 'Dịch vụ mà bạn đăng ký đã được xác nhận !',
        extra: {
          orderId: doc._id
        },
        os: firebaseInfo.os,
        type: 30
      };
      doc.sendNotiData = {
        dataSendNoti,
        token: firebaseInfo.token
      };
    } catch (error) {
      console.error('[send_noti] is fail with error: ', error.message, error);
    }
  }
  next();
});

function CreateInvoiceCancelOrder(order) {
  var InvoiceService = require('../service/invoice');
  return InvoiceModel.findOne({
    order: order._id,
    payment: 'prepay'
  }).then(async function(inv) {
    if (inv) {
      var newInvoice = new InvoiceModel();
      newInvoice.invoiceType = 'refund_service';
      newInvoice.order = inv.order;
      newInvoice.service = inv.service;
      newInvoice.invoiceRefund = inv._id;
      newInvoice.cashType = 'in';
      newInvoice.payment = 'prepay';
      newInvoice.creator = newInvoice.user = order.user;
      newInvoice.originMoney = newInvoice.totalMoney = inv.totalMoney;
      newInvoice.originCredit = newInvoice.totalCredit = inv.totalCredit;
      newInvoice.lixiRefund = order.is_lixi === true ? true : false;
      if (order.is_lixi) {
        const HistoryModel = require('../lixitet/lixihistory.model');
        const historyInfo = await HistoryModel.findOne({
          _id: order.historyId
        });
        let { fromUser } = historyInfo;
        newInvoice.lixiFromUser = fromUser;
      }
      console.log('newInvoice', newInvoice);
      return InvoiceModel.create(newInvoice).then(function(success) {
        return InvoiceService.PaymentInvoice(success._id).then(function(result) {
          console.log('test', result);
        });
      });
    } else {
      console.log('=========> Cannot find invoice');
      // next();
    }
  });
}

async function CreateInvoiceItemForExamnation(invoiceId, order) {
  try {
    var promotionModel = require('../promotion_module/promotion/promotionModel');
    if (!invoiceId || !order || !order.paraclinicals || order.paraclinicals.length == 0) return false;

    var paraclinicals = await ParaclinicalModel.find({
      _id: {
        $in: order.paraclinicals
      }
    });
    if (!paraclinicals || paraclinicals.length == 0) return false;
    var invoice = await InvoiceModel.findById(invoiceId);
    var invItems = [],
      discount = invoice.discountMoney,
      discountPerItem = 0,
      dept_amount = 0;
    if (invoice.promotion) {
      var promotion = await promotionModel.Model.findById(invoice.promotion);
      if (promotion.serviceType == 'promo_exam') discount = 0;
    } else {
      discount = 0;
    }

    if (discount > 0) discountPerItem = Math.floor(discount / paraclinicals.length);
    paraclinicals.sort(function(previousItem, nextItem) {
      if (previousItem.total < nextItem.total) {
        return -1;
      }
      if (previousItem.total > nextItem.total) {
        return 1;
      }
      // Equal value
      return 0;
    });

    for (var i = 0; i < paraclinicals.length; i++) {
      var paraclinical = paraclinicals[i];
      var amountDiscount = 0;
      if (paraclinical.services.length > 0) {
        amountDiscount = discountPerItem;
        if (!paraclinical.services[0].discounted) {
          if (paraclinical.total < amountDiscount) {
            dept_amount += amountDiscount - paraclinical.total;
            amountDiscount = paraclinical.total;
          } else {
            if (amountDiscount + dept_amount < paraclinical.total) {
              amountDiscount += dept_amount;
              dept_amount = 0;
            } else {
              dept_amount = amountDiscount + dept_amount - paraclinical.total;
              amountDiscount = paraclinical.total;
            }
          }
          console.log('dept_amount  ', dept_amount);
          console.log('amountDiscount ', amountDiscount);
        } else {
          amountDiscount = paraclinical.services[0].discount;
        }
      }

      var newItem = new InvoiceItemModel({
        itemType: 'paraclinical',
        paraclinical: paraclinical._id,
        amount_origin: paraclinical.services[0].normal_price || 0,
        amount_discount: amountDiscount,
        invoice: invoice._id,
        discount_promo: {
          id: invoice.promotion,
          amount_discount: amountDiscount
        }
      });

      console.log('newItem  ==', newItem);
      newItem.amount_total = newItem.amount_origin - newItem.amount_discount;
      if (invoice.status == 'paid') newItem.status = 'paid';
      var createdInvoiceItem = await InvoiceItemModel.create(newItem);
      console.log('InvoiceItemModel test ==', createdInvoiceItem);
      if (createdInvoiceItem) invItems.push(createdInvoiceItem._id);
    }
    //paraclinicals.forEach(async (paraclinical) => {

    //})

    // Update parent invoice
    var result = await InvoiceModel.findByIdAndUpdate(invoice._id, {
      $set: {
        inv_items: invItems
      }
    });

    if (!result) return false;

    return true;
  } catch (ex) {
    console.log('ex ==', ex);
    return false;
  }
}

function ChangeOldAndNewStatus(self) {
  var setCond = self._update['$set'];
  var pushCond = self._update['$push'];
  var conditions = self._conditions;
  var order_status = setCond && setCond.order_status ? setCond.order_status : false;

  if (setCond && setCond.status) {
    var newStatus = ChangeOldStatusToNew(setCond.status);
    if (newStatus) self._update['$set'].order_status = newStatus;
    if (setCond.status == 3) self._update['$set'].patient_cancel = true;
  }

  if (setCond && setCond.order_status) {
    var cancelBy = setCond.cancel_by || false;
    var newStatus = ChangeNewStatusToOld(setCond.order_status, cancelBy);
    if (newStatus) self._update['$set'].status = newStatus;
  }

  if (order_status && order_status == 'staff_called' && self._update['$set'].order_status == 'draft') {
    self._update['$set'].order_status = order_status;
  }

  //----- Out Hospital -----
  if (setCond && setCond.categoryType == 'out_hospital') {
    if (self._update['$set'].order_status == 'wait_regis') {
      self._update['$set'].order_status = 'registed';
    }
  }
  //------------------------

  return self;
}

function ChangeNewStatusToOld(newStatus, cancelBy) {
  var statusNo;
  switch (newStatus) {
    case 'draft':
    case 'staff_called':
    case 'expired':
      statusNo = 1;
      break;
    case 'wait_regis':
    case 'call_regis':
    case 'reg_locus':
      statusNo = 2;
      break;
    case 'registed':
      statusNo = 2;
      break;
    case 'cancel': {
      if (cancelBy == 'user') statusNo = 3;
      if (cancelBy == 'droh') statusNo = 4;
      if (cancelBy == 'his') statusNo = 6;
      break;
    }
    case 'done':
      statusNo = 5;
      break;
    case 'refund':
      statusNo = 4;
      break;
    default:
      statusNo = 1;
      break;
  }

  return statusNo;
}

function ChangeOldStatusToNew(oldStatus) {
  if (oldStatus == 1) {
    return 'draft';
  }

  if (oldStatus == 2) {
    return 'wait_regis';
  }

  if (oldStatus == 3 || oldStatus == 4) {
    return 'cancel';
  }

  if (oldStatus == 5) {
    return 'done';
  }

  return false;
}

orderSchema.post('findOneAndUpdate', async function(doc, next) {
  try {
    const UserModel = require('../schema')["user"];
    const requestUrl = `${Config.droh_api}/order-notify/send-immediately`;
    const requestData = doc._doc;
    const userInfo = await UserModel.findById(requestData.user).select({ token: 1 });
    await axios.post(
      requestUrl,
      {
        one_health_msg: requestData
      },
      {
        headers: {
          oh_token: userInfo.token
        }
      }
    );
  } catch (error) {
    console.error('[SendSMSForSale] fail with error: ', error.message);
  }
  next();
});

module.exports = orderSchema;
