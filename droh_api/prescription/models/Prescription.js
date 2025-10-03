var mongoose = require('mongoose');
var OHHelper = require('../../helper/oh_card');
var Helper = require('../../helper/helper');
var Schema = mongoose.Schema;
var prescriptionSchema = new Schema(
  {
    doctor: {
      type: Schema.Types.ObjectId,
      ref: 'user'
    },
    patient: {
      type: Schema.Types.ObjectId,
      ref: 'user'
    },
    prescription: [
      new Schema({
        drug: {
          drug_material_id: Number,
          proprietary_name: String,
          original_name: String,
          price: Number,
          code: String,
          insurance_name: String,
          code_insurance: String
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
    // status: Number,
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
    seq: Number,
    code: String,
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
    patient_node: { type: String, default: '' },
    category: {
      type: String,
      enum: ['doctor', 'drug_store'],
      default: 'doctor'
    },
    delivery_info: { type: Object },
    info: {
      name: String
      // Add more feild to log
    },
    status: Number, // 1 => draft, 2 => wait_confirm, 3 => confirmed, 4 => delivery, 5 => done
    pres_status_new: {
      type: String,
      enum: ['draft', 'wait_confirm', 'confirmed', 'delivery', 'done'],
      default: 'draft'
    },
    totalAmount: Number,
    paymentType: { type: String, enum: ['prepay', 'postpaid'] },
    confirmBy: {
      type: String,
      enum: ['user', 'admin'],
      default: 'user'
    }
  },
  { versionKey: false, collection: 'prescriptions' }
);

function ChangeOldStatusToNew(status) {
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
  return false;
}

prescriptionSchema.pre('save', function(next) {
  let self = this;
  if (self.isNew) {
    var collectionName = 'profiles';

    var code = '';
    var symbol = '';
    code = Helper.FormatCode(collectionName);

    var newStatus = ChangeOldStatusToNew(self.status);
    if (newStatus) self.pres_status_new = newStatus;
    OHHelper.GenCodeBySeq(collectionName, 'seq', code + '', function(err, result) {
      if (err) {
        console.log('error ', err);
        next(err);
        return;
      }
      console.log(result);
      if (result) {
        self.code = result.code;
        self.seq = result.seq;
        next();
      } else {
        var error = new Error('Gen code error');
        next(error);
      }
    });
  } else next();
});

prescriptionSchema.pre('update', function(next) {
  var self = this;
  var setCond = self._update['$set'];
  if (setCond.status) {
    var newStatus = ChangeOldStatusToNew(setCond.status);
    if (newStatus) self._update['$set'].pres_status_new = newStatus;
  }
  next();
});

prescriptionSchema.pre('findOneAndUpdate', function(next) {
  var self = this;
  var setCond = self._update['$set'];
  if (setCond.status) {
    var newStatus = ChangeOldStatusToNew(setCond.status);
    if (newStatus) self._update['$set'].pres_status_new = newStatus;
  }
  next();
});

module.exports = mongoose.model('Prescriptions', prescriptionSchema);
