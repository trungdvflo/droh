/**
 * Created by Admin on 4/23/2017.
 */
var Helper = require('../helper/helper');
var mongoose = require('mongoose');
const ShortId = require('shortid');
var Schema = mongoose.Schema;

const UpdateSchema = new Schema(
  {
    updateBy: { type: String },
    updateData: {},
    updateTime: {
      type: Date
    }
  },
  {
    versionKey: false,
    _id: false
  }
);

var SalePresSchema = new Schema(
  {
    doctor: {
      type: Schema.Types.ObjectId,
      ref: 'user'
    },
    patient: {
      type: Schema.Types.ObjectId,
      ref: 'user'
    },
    note: {
      type: String
    },
    prescription: [
      new Schema({
        drug: {
          drug_material_id: Number,
          id_dc: String,
          id_nha_thuoc: String,
          ma_thuoc: String,
          ma_thuoc_dc: String,
          proprietary_name: String,
          original_name: String,
          price: Number,
          code: String,
          insurance_name: String,
          code_insurance: String,
          totalPrice: Number
        },
        total_quantity: Number,
        days: Number,
        how_use: {
          morning: {
            quantity: Number,
            note: ''
          },
          afternoon: {
            quantity: Number,
            note: ''
          },
          evening: {
            quantity: Number,
            note: ''
          },
          night: {
            quantity: Number,
            note: ''
          }
        },
        unit: String,
        other_use: String,
        usage: String,
        note: String
      })
    ],
    diagnose: String,
    summary_note: String,
    created_time: {
      type: Date,
      default: Date.now
    },
    modified_time: Date,
    type: Number,
    total: Number,
    total_credit: Number,
    delivery_fee: Number,
    money_per_credit: Number,
    icd10: [
      {
        code: {
          type: String
        },
        description: String
      }
    ],
    room: {
      type: Schema.Types.ObjectId,
      ref: 'room-list'
    },
    call_history: {
      type: Schema.Types.ObjectId,
      ref: 'call_history'
    },
    order_ticket_id: String,
    order_code: String,
    order_status: String,
    payment_type: {
      type: Number
    },
    refund: [
      {
        type: Schema.Types.ObjectId,
        ref: 'payment_his'
      }
    ],
    deleted: Number,
    seq: {
      type: Number
    },
    code: {
      type: String,
      default: ShortId.generate
    },
    hasPaidInvoice: {
      type: Boolean,
      default: false
    },
    invoice: {
      type: Schema.Types.ObjectId
    },
    order: {
      type: Schema.Types.ObjectId
    },
    patient_node: {
      type: String,
      default: ''
    },
    category: {
      type: String,
      enum: ['doctor', 'drug_store'],
      default: 'doctor'
    },
    delivery_info: {
      type: Object
    },
    info: {
      name: String
      // Add more feild to log
    },
    status: Number, // 0 => new, 1 => draft, 2 => wait_confirm, 3 => confirmed, 4 => delivery, 5 => done, 6 => cancel, 7 => refund
    pres_status_new: {
      type: String,
      enum: ['new', 'draft', 'wait_confirm', 'confirmed', 'delivery', 'done', 'cancel', 'refund'],
      default: 'new'
    },
    totalAmount: Number,
    paymentType: {
      type: String,
      enum: ['prepay', 'postpaid']
    },
    shippingAddress: {},
    his_order_info: {},
    subAddress: {
      type: String
    },
    coordinate: {
      lat: {
        type: Number
      },
      long: {
        type: Number
      }
    },
    textDrugs: [],
    originAmount: {
      type: Number
    },
    discountAmount: {
      type: Number
    },
    drugStoreInfo: {
      _id: {
        type: Schema.Types.ObjectId
      },
      name: {
        type: String
      },
      code_pha: {
        type: String
      }
    },
    shipPrice: { type: Number },
    confirmBy: {
      type: String,
      enum: ['user', 'admin'],
      default: 'user'
    },
    updates: [UpdateSchema]
  },
  {
    versionKey: false,
    collection: 'sale_prescriptions'
  }
);

SalePresSchema.index({
  seq: -1
});

function ChangeOldStatusToNew(status) {
  // 0 => new, 1 => draft, 2 => wait_confirm, 3 => confirmed, 4 => delivery, 5 => done, 6 => cancel, 7 => refund
  if (status === 0) {
    return 'new';
  }
  if (status === 1) {
    return 'draft';
  }
  if (status === 2) {
    return 'wait_confirm';
  }
  if (status === 3) {
    return 'confirmed';
  }
  if (status === 4) {
    return 'delivery';
  }
  if (status === 5) {
    return 'done';
  }
  if (status === 6) {
    return 'cancel';
  }
  if (status === 7) {
    return 'refund';
  }
  return false;
}

function ChangeStringToNumber(status) {
  // 0 => new, 1 => draft, 2 => wait_confirm, 3 => confirmed, 4 => delivery, 5 => done, 6 => cancel, 7 => refund
  if (status === 'new') {
    return 0;
  }
  if (status === 'draft') {
    return 1;
  }
  if (status === 'wait_confirm') {
    return 2;
  }
  if (status === 'confirmed') {
    return 3;
  }
  if (status === 'delivery') {
    return 4;
  }
  if (status === 'done') {
    return 5;
  }
  if (status === 'cancel') {
    return 6;
  }
  if (status === 'refund') {
    return 7;
  }
  return 0;
}

SalePresSchema.pre('findOneAndUpdate', function(next, docs) {
  let updateBy = 'auto';
  const updateTime = new Date();
  if (this['_update'] && this['_update']['$set']) {
    if (this['_update']['$set']['updateBy']) {
      updateBy = this['_update']['$set']['updateBy'];
      delete this['_update']['$set']['updateBy'];
    }
    this['_update']['$push'] = {};
    this['_update']['$push']['updates'] = {
      updateBy,
      updateData: { ...this['_update']['$set'] },
      updateTime
    };
  }
  if (this['_conditions'] && this['_conditions']['_id']) {
    if (this['_update'] && this['_update']['$set'] && this['_update']['$set']['pres_status_new']) {
      this['_update']['$set']['status'] = ChangeStringToNumber(this['_update']['$set']['pres_status_new']);
    }
  }
  next();
});

SalePresSchema.pre('save', async function(next) {
  var self = this;
  if (self.isNew) {
    self.wasNew = true;
    const lastRecord = self.constructor
      .find({})
      .sort({
        created_time: -1
      })
      .limit(1)
      .select({
        seq: 1
      });
    self.seq = lastRecord.seq + 1;
    var newStatus = ChangeOldStatusToNew(self.status);
    if (newStatus) self.pres_status_new = newStatus;
  }
  next();
});

module.exports = SalePresSchema;
