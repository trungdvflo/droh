/**
 * Created by Admin on 4/27/2017.
 */
try {
  var Helper = require('../helper/helper');
  var logger = require('../helper/logger');
  var logModel = {
    funcName: '',
    fileName: 'paraclinical',
    type: 'model'
  };
  var logObj = '';
  var mongoose = require('mongoose');
  var Schema = mongoose.Schema;
  var paraclinicalSchema = new Schema(
    {
      doctor: {
        type: Schema.Types.ObjectId,
        ref: 'user'
      },
      patient: {
        type: Schema.Types.ObjectId,
        ref: 'user'
      },
      seq: Number,
      code: {
        type: String,
        //required : true,
        uppercase: true,
        trim: true
        //unique: true
      },
      services: [
        new Schema({
          type: {
            type: String,
            enum: ['primary', 'option'],
            default: 'primary'
          },
          service_id: Number,
          code: String,
          code_insurance: String,
          payment_type: String,
          item_type: String,
          vi_name: String,
          en_name: String,
          origin_price: Number,
          his_price: Number,
          normal_price: Number,
          insurance_price: Number,
          insurance_name: String,
          service_group_id: Number,
          vi_group_name: String,
          en_group_name: String,
          status_pac: Number,
          pac_id: String,
          pac_result: {},
          status_his: { type: String, enum: ['pending', 'complete'] },
          his_conclude: {}
        })
      ],
      total: Number,
      total_credit: Number,
      money_per_credit: Number,
      note: String,
      diagnose: String,
      status: Number,
      simple_code: String,
      appointment_date: {
        type: Date
      },
      room: {
        type: Schema.Types.ObjectId,
        ref: 'room-list'
      },
      call_history: {
        type: Schema.Types.ObjectId,
        ref: 'call_history'
      },
      payment_type: {
        type: Number
      },
      hasPaidInvoice: {
        type: Boolean,
        default: false
      },
      invoice: {
        type: Schema.Types.ObjectId
      },
      created_time: { type: Date, default: Date.now },
      modified_time: { type: Date, default: Date.now },
      deleted: Number,
      send_patient: {
        type: Boolean,
        default: false
      },
      accept_send_patient: {
        user: Schema.Types.ObjectId,
        time: {
          type: Date,
          default: Date.now()
        }
      },
      order: {
        type: Schema.Types.ObjectId
      },
      paraclinical_status: {
        type: String,
        enum: ['draft', 'wait_regis', 'registed', 'cancel', 'refund', 'done'],
        default: 'draft'
      },
      payment: {
        type: String,
        enum: ['prepay', 'postpaid']
      },
      type: {
        type: String,
        enum: ['primary', 'option'],
        default: 'primary'
      },
      cancel_by: {
        type: String,
        enum: ['', 'user', 'droh', 'his'],
        default: ''
      },
      resend_edit_data: {
        type: Boolean,
        default: false
      },
      description: { type: String, default: '' },
      conclusion: { type: String, default: '' },
      update: [
        {
          update_by: { type: Schema.Types.ObjectId },
          time: { type: Date, default: Date.now() }
        }
      ],
      deleted: {
        type: Boolean,
        default: false
      },
      profile: {
        type: Schema.Types.ObjectId
      },
      categoryType: {
        type: String,
        enum: ['examination', 'normal', 'out_hospital'],
        default: 'normal'
      },
      pac_result_v2: {},
      source: {
        type: String,
        enum: ['ung_buou', 'nhi_dong', 'hong_duc', 'drkhoa'],
        default: 'hong_duc'
      }
    },
    { collection: 'paraclinical' }
  );

  paraclinicalSchema.pre('save', function(next) {
    var self = this;
    if (self.isNew) {
      if (self.status) {
        var newStatus = ChangeOldStatusToNew(self.status);
        if (newStatus) self.paraclinical_status = newStatus;
      }

      if (self.paraclinical_status) {
        var oldStatus = ChangeNewStatusToOld(self.paraclinical_status);
        if (oldStatus) self.status = oldStatus;
      }

      console.log('self id === ', self._id);
      if (self._id && self.services && self.services.length > 0) {
        self.services[0]._id = self._id;
      }

      self.wasNew = true;
    }
    next();
  });

  paraclinicalSchema.pre('update', function(next) {
    var self = this;
    var setCond = self._update['$set'];
    var conditions = self._conditions;
    if (setCond.status) {
      var newStatus = ChangeOldStatusToNew(setCond.status);
      if (newStatus) self._update['$set'].paraclinical_status = newStatus;
    }

    if (setCond.paraclinical_status) {
      var newStatus = ChangeNewStatusToOld(setCond.paraclinical_status);
      if (newStatus) self._update['$set'].status = newStatus;
    }

    if (setCond.payment_type == 1) {
      self._update['$set'].payment = 'prepay';
    } else if (setCond.payment_type == 2) {
      self._update['$set'].payment = 'postpaid';
    }

    next();
  });

  paraclinicalSchema.pre('findOneAndUpdate', function(next) {
    var self = this;
    var setCond = self._update['$set'];
    var conditions = self._conditions;
    if (setCond.status) {
      var newStatus = ChangeOldStatusToNew(setCond.status);
      if (newStatus) self._update['$set'].paraclinical_status = newStatus;
    }

    if (setCond.paraclinical_status) {
      var newStatus = ChangeNewStatusToOld(setCond.paraclinical_status);
      if (newStatus) self._update['$set'].status = newStatus;
    }

    if (setCond.payment_type == 1) {
      self._update['$set'].payment = 'prepay';
    } else if (setCond.payment_type == 2) {
      self._update['$set'].payment = 'postpaid';
    }

    next();
  });

  paraclinicalSchema.pre('findByIdAndUpdate', function(next) {
    var self = this;
    var setCond = self._update['$set'];
    var conditions = self._conditions;
    if (setCond.status) {
      var newStatus = ChangeOldStatusToNew(setCond.status);
      if (newStatus) self._update['$set'].paraclinical_status = newStatus;
    }

    if (setCond.paraclinical_status) {
      var newStatus = ChangeNewStatusToOld(setCond.paraclinical_status);
      if (newStatus) self._update['$set'].status = newStatus;
    }

    if (setCond.payment_type == 1) {
      self._update['$set'].payment = 'prepay';
    } else if (setCond.payment_type == 2) {
      self._update['$set'].payment = 'postpaid';
    }

    next();
  });

  module.exports = paraclinicalSchema;

  function ChangeOldStatusToNew(status) {
    if (status == 1) {
      return 'draft';
    }

    if (status == 2) {
      return 'wait_regis';
    }

    if (status == 3) {
      return 'wait_regis';
    }

    if (status == 4) {
      return 'registed';
    }

    if (status == 5) {
      return 'done';
    }

    return false;
  }

  function ChangeNewStatusToOld(status, paymentType) {
    if (status == 'draft') {
      return 1;
    }

    if (status == 'wait_regis' && paymentType == 1) {
      return 2;
    }

    if (status == 'wait_regis' && paymentType == 2) {
      return 3;
    }

    if (status == 'registed') {
      return 4;
    }

    if (status == 'done') {
      return 5;
    }

    if (status == 'cancel') {
      return 6;
    }

    if (status == 'refund') {
      return 7;
    }

    return false;
  }
} catch (ex) {
  Helper.ConsoleLog(ex);
}
