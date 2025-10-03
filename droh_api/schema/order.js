/**
 * Created by Admin on 8/23/2017.
 */
var Helper = require('../helper/helper');
var mongoose = require('mongoose');
var InvoiceModel = mongoose.model('Invoice', require('./invoice'));
var ParaclinicalModel = mongoose.model('Paraclinical', require('./paraclinical'));
var InvoiceItemModel = mongoose.model('InvoiceItems', require('./invoice_item'));
var InvoiceService = require('../service/invoice');
const FirebaseModel = require('mongoose').model('firebase_token', require('./firebase_token'));
var Schema = mongoose.Schema;
const { SendSMSModel, orderType, orderStatus } = require('../send-sms/model');
const { getSmsMessage } = require('../send-sms/helpers');
const { SendSMS } = require('../service/sms');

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
    payment_type: {
      type: Number
      // 1 : postpaid , 2 prepay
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
      type: Schema.Types.ObjectId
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
      type: Schema.Types.ObjectId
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
      enum: [
        'examination',
        'normal',
        'request_paraclinical',
        'prescription',
        'sale_prescription',
        'take_blood',
        'out_hospital'
      ],
      default: 'normal'
    },
    sale_prescription: {
      type: Schema.Types.ObjectId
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
    his_service_pack_code: {
      type: String
    },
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
    close: {
      type: Boolean,
      default: false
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
      //end
    },
    source: {
      type: String,
      enum: ['hong_duc', 'ung_buou', 'drkhoa'],
      default: 'hong_duc'
    },
    order_meta : {
      doctor : {
        type : Schema.Types.ObjectId // require if paraclinical base doctor_app
      },
      create_by : { type : String , enum : ['doctor_app' , 'patient_app'] , default : 'patient_app' }

    },
    inv_partner : { type :String , default : "" }
  },
  {
    collection: 'order'
  }
);

const sendSMS = async orderData => {
  try {
    const checkOrderType = orderType.indexOf(orderData.categoryType) >= 0;
    const checkOrderStatus = orderStatus.indexOf(orderData.order_status) >= 0;
    if (checkOrderType && checkOrderStatus) {
      const groupList = await SendSMSModel.find({
        active: true,
        orderType: orderData.categoryType,
        orderStatus: orderData.order_status
      }).select({ phones: 1 });
      const isValid = groupList && groupList.length > 0 ? true : false;
      if (isValid) {
        const rawList = groupList.reduce((rs, groupItem) => {
          const groupPhones = groupItem._doc.phones;
          if (groupPhones.length > 0) {
            rs = rs.concat(groupPhones);
          }
          return rs;
        }, []);
        const clearList = [];
        if (rawList.length > 0) {
          const setOfList = new Set(rawList);
          if (setOfList.size > 0) {
            const iterList = setOfList.values();
            let iterItem = iterList.next();
            while (iterItem.done === false) {
              clearList.push(iterItem.value);
              iterItem = iterList.next();
            }
          }
        }
        if (clearList.length) {
          let appendOrderCode = '';
          if (orderData.code && typeof orderData.code === 'string') {
            appendOrderCode = `(${orderData.code})`;
          }
          const smsContent = await getSmsMessage(orderData.categoryType, orderData.order_status, appendOrderCode);
          const sendSMSPromise = [];
          for (let i = 0; i < clearList.length; i++) {
            const sendSMSProItem = SendSMS(clearList[i], smsContent);
            sendSMSPromise.push(sendSMSProItem);
          }
          await Promise.all(sendSMSPromise);
        }
      }
    }
  } catch (error) {
    console.error('sendSMS has error', error);
  }
  return true;
};

const createInvoice = async (invData, orderDoc) => {
  try {
    const newInvoice = await InvoiceModel.create(invData);
    const updatePromise = [];
    const updateInvForOrder = orderDoc.constructor.update(
      {
        _id: orderDoc._id
      },
      {
        $set: {
          invoice: newInvoice._id
        }
      }
    );
    updatePromise.push(updateInvForOrder);
    if (newInvoice.payment == 'prepay') {
      const payInv = await InvoiceService.PaymentInvoice(newInvoice._id);
      updatePromise.push(payInv);
    }
    if (orderDoc.payment_type == 1) {
      const checkPromo = await InvoiceService.CheckPromotionForInvoice(newInvoice);
      updatePromise.push(checkPromo);
    }
    if (orderDoc.categoryType == 'examination' || orderDoc.categoryType == 'out_hospital') {
      const createInvForExam = CreateInvoiceItemForExamnation(newInvoice._id, orderDoc);
      updatePromise.push(createInvForExam);
    }
    return await Promise.all(updatePromise);
  } catch (error) {
    console.error('createInvoice has error', error);
    throw new Error(error.message);
  }
};

orderSchema.pre('save', function(next) {
  var self = this;
  if (self.isNew) {
    if (!self.order_status) self.order_status = 'draft';
    if (self.order_status) self.status = ChangeNewStatusToOld(self.order_status);
    if (!self.registerAgain) self.wasNew = true;
  }
  next();
});

// ----------- New Codes
orderSchema.post('save', async function(doc, next) {
  try {
    const orderData = { ...doc._doc };
    const promiseArr = [sendSMS(orderData)];
    if (doc.is_lixi === false) {
      if (!doc.registerAgain && doc.wasNew && doc.categoryType != 'request_paraclinical') {
        const newInvoice = {};
        newInvoice.invoiceType = doc.categoryType === 'sale_prescription' ? 'sale_prescription' : 'service';
        newInvoice.sale_prescription = doc.sale_prescription;
        newInvoice.service = doc.service;
        newInvoice.order = doc._id;
        newInvoice.cashType = 'out';
        newInvoice.payment = (doc.payment_type == 2 && 'prepay') || 'postpaid';
        newInvoice.creator = newInvoice.user = doc.user;
        newInvoice.originMoney = doc.amount;
        newInvoice.originCredit = doc.amount;
        newInvoice.discountCredit = newInvoice.discountMoney = doc.discount || 0;
        newInvoice.totalCredit = newInvoice.totalMoney = doc.total_credit;
        if (newInvoice.discountCredit > 0) {
          newInvoice.checkPromotion = true;
          //Save Promotion
          if(doc.promotion_event) newInvoice.promotion = doc.promotion_event;
        }
        promiseArr.push(createInvoice(newInvoice, doc));
      }
    }
    await Promise.all(promiseArr);
    return next();
  } catch (error) {
    return next(error);
  }
});

// ----------- Backup Codes
// orderSchema.post('save', async function(doc, next) {
//   try {
//     const orderData = { ...doc._doc };
//     await sendSMS()
//     if (doc.is_lixi === false) {
//       if (!doc.registerAgain && doc.wasNew && doc.categoryType != 'request_paraclinical') {
//         try {
//           var newInvoice = new InvoiceModel();
//           newInvoice.invoiceType = doc.categoryType === 'sale_prescription' ? 'sale_prescription' : 'service';
//           newInvoice.sale_prescription = doc.sale_prescription;
//           newInvoice.service = doc.service;
//           newInvoice.order = doc._id;
//           newInvoice.cashType = 'out';
//           newInvoice.payment = (doc.payment_type == 2 && 'prepay') || 'postpaid';
//           newInvoice.creator = newInvoice.user = doc.user;
//           newInvoice.originMoney = doc.amount;
//           newInvoice.originCredit = doc.amount;
//           newInvoice.discountCredit = newInvoice.discountMoney = doc.discount || 0;
//           newInvoice.totalCredit = newInvoice.totalMoney = doc.total_credit;
//           if (newInvoice.discountCredit > 0) newInvoice.checkPromotion = true;

//           InvoiceModel.create(newInvoice).then(async function(success) {
//             doc.constructor
//               .update(
//                 {
//                   _id: doc._id
//                 },
//                 {
//                   $set: {
//                     invoice: success._id
//                   }
//                 }
//               )
//               .then(function(data) {
//                 console.log('updated', data);
//                 next();
//               });

//             if (success.payment == 'prepay') {
//               var result = await InvoiceService.PaymentInvoice(success._id);
//             }

//             if (doc.payment_type == 1) {
//               var invoice = await InvoiceService.CheckPromotionForInvoice(success);
//             }

//             if (doc.categoryType == 'examination') {
//               // Create invoice item
//               console.log('begin create invoice item');
//               var result = await CreateInvoiceItemForExamnation(success._id, doc);
//               console.log('result ', result);
//               console.log('end create invoice item');
//             }
//           });
//         } catch (ex) {
//           console.log(ex);
//         }
//       } else {
//         next();
//       }
//     }
//     next();
//   } catch (error) {
//     next(error);
//   }
// });

orderSchema.pre('update', function(next) {
  var self = this;
  self.modified_time = new Date();
  self = ChangeOldAndNewStatus(self);
  next();
});

orderSchema.pre('findOneAndUpdate', async function(next) {
  try {
    var self = this;
    self.modified_time = new Date();
    self = ChangeOldAndNewStatus(self);
    var setCond = self._update['$set'];
    var pushCond = self._update['$push'];
    var conditions = self._conditions;
    if (mongoose.Types.ObjectId.isValid(conditions._id) === false) {
      delete conditions['_id'];
    }
    console.log('=>setCond,conditions,pushCond ', setCond, conditions, pushCond);
    if (
      conditions.sale_prescription &&
      mongoose.Types.ObjectId.isValid(conditions.sale_prescription) &&
      ['cancel', 'refund'].includes(setCond.order_status) &&
      [3, 4].includes(setCond.status)
    ) {
      const order = await self.model.findOne(conditions);
      if (order && order.payment_type === 2 && order.status && order.status < setCond.status) {
        self.refund = true;
        self._id = order._id;
        self.preDate = order;
        await CreateInvoiceCancelOrder(order);
      }
    } else if (
      setCond &&
      mongoose.Types.ObjectId.isValid(conditions._id) &&
      setCond.status &&
      (setCond.status == 3 || setCond.status == 4)
    ) {
      const order = await self.model.findOne({ _id: conditions._id });
      if (order && order.status && order.status < setCond.status && order.payment_type == 2) {
        self.refund = true;
        self._id = order._id;
        self.preDate = order;
        // console.log("=========>order", order);
        await CreateInvoiceCancelOrder(order);
      }
    }
  } catch (error) {
    return next(error);
  }
  next();
});

orderSchema.pre('update', async function(next) {
  try {
    var self = this;
    var setCond = self._update['$set'];
    var pushCond = self._update['$push'];
    var conditions = self._conditions;
    console.log('setCond,conditions,pushCond ', setCond, conditions, pushCond);
    if (
      conditions.sale_prescription &&
      mongoose.Types.ObjectId.isValid(conditions.sale_prescription) &&
      ['cancel', 'refund'].includes(setCond.order_status) &&
      [3, 4].includes(setCond.status)
    ) {
      const order = await self.model.findOne(conditions);
      if (order && order.payment_type === 2 && order.status && order.status < setCond.status) {
        self.refund = true;
        self._id = order._id;
        self.preDate = order;
        await CreateInvoiceCancelOrder(order);
      }
    } else if (
      setCond &&
      mongoose.Types.ObjectId.isValid(conditions._id) &&
      setCond.status &&
      (setCond.status == 3 || setCond.status == 4)
    ) {
      const order = await self.model.findOne({ _id: conditions._id });
      if (order && order.status && order.status < setCond.status && order.payment_type == 2) {
        self.refund = true;
        self._id = order._id;
        self.preDate = order;
        // console.log("=========>order", order);
        // await CreateInvoiceCancelOrder(order);
        // next();
      }
    }
  } catch (error) {
    return next(error);
  }
  next();
});

orderSchema.pre('update', function(next) {
  var his_verify = this.getUpdate().$set.his_verify;
  // console.log("his_verify ", his_verify);
  var self = this;
  if (his_verify) {
    self.model
      .findOne({
        _id: self._conditions._id
      })
      .then(function(order) {
        // console.log(
        //   "his_verify,order.his_verify ",
        //   his_verify,
        //   order.his_verify
        // );
        if (order && his_verify && !order.his_verify) {
          self._id = order._id;
          self.his_verify = his_verify;
          self.paraclinicals = order.paraclinicals;
          self.invocieId = order.invoice;
        }

        // console.log(self._id, self.his_verify, self.invocieId);
        next();
      });
  } else {
    next();
  }
});

// ---------------------------- Start Check SendSMS After Update ----------------------------
const checkDataAndSendSMS = async (self, doc) => {
  try {
    const _update = self._update;
    const _updateHasData =
      _update &&
      typeof _update === 'object' &&
      _update.hasOwnProperty('$set') &&
      _update['$set'].hasOwnProperty('order_status');
    const docIsValid = doc && typeof doc.categoryType === 'string';
    if (docIsValid && _updateHasData) {
      const sendSMSData = {
        categoryType: doc.categoryType,
        order_status: _update['$set']['order_status'],
        code: doc.code
      };
      await sendSMS(sendSMSData);
    }
  } catch (error) {
    console.error('[checkDataAndSendSMS] Error', error);
  }
  return true;
};

orderSchema.post('findOneAndUpdate', async function(doc, next) {
  try {
    await checkDataAndSendSMS(this, doc);
  } catch (error) {
    console.error(error);
  }
  next();
});

// ---------------------------- End Check SendSMS After Update ----------------------------

orderSchema.post('update', function(doc, next) {
  var sef = this;
  // console.log("sef.cancelOrder", sef.cancelOrder);
  // console.log("sef.refund", sef.refund);
  if (sef.refund) {
    sef.model
      .findOne({
        _id: sef._id
      })
      .then(async function(order) {
        // console.log("=========>order", order);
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
  // console.log("update his");
  // console.log("sef.his_verify ", sef.his_verify);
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

    // console.log("sef.invocieId ", sef.invocieId);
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

function CreateInvoiceCancelOrder(order) {
  var InvoiceService = require('../service/invoice');
  return InvoiceModel.findOne({
    order: order._id,
    payment: 'prepay'
  }).then(async function(inv) {
    if (inv) {
      var newInvoice = new InvoiceModel();
      newInvoice.invoiceType = 'refund_service';
      if (order.categoryType === 'sale_prescription') {
        newInvoice.invoiceType = `refund_sale_prescription`;
        newInvoice.sale_prescription = inv.sale_prescription;
      }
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
      // console.log("newInvoice", newInvoice);
      return InvoiceModel.create(newInvoice).then(function(success) {
        return InvoiceService.PaymentInvoice(success._id).then(function(result) {
          console.log('test', result);
        });
      });
    } else {
      console.log('=========> Cannot find invoice');
      //next();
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

    if (discount > 0) {
      discountPerItem = Math.floor(discount / paraclinicals.length);
      if (discount % paraclinicals.length > 0) {
        dept_amount = discount % paraclinicals.length;
      }
    }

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
          // console.log("dept_amount  ", dept_amount);
          // console.log("amountDiscount ", amountDiscount);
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
      statusNo = 2;
      break;
    case 'call_regis':
      statusNo = 2;
      break;
    case 'registed':
      statusNo = 2;
      break;
    case 'reg_locus':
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



module.exports = orderSchema;
