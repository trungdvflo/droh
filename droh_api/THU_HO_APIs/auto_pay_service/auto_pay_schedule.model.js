const mongoose = require('mongoose');
const {EXPIRE_PENDING_TIME} = require('./config')
const {SMSSender} = require('../HIS/service');
const SMSTemplate = require('../../templateSMS')

const checkAndSetExpiredRecords = async (ScheduleModel, matchCond) => {
  try {
    const project = {
      _id: 1,
      dateDifference: { $subtract: [new Date(), '$modified_time'] }
    };
    const getExpireMatch = { dateDifference: { $gte: EXPIRE_PENDING_TIME } };
    const aggData = await ScheduleModel.aggregate([
      {
        $match: matchCond
      },
      {
        $project: project
      },
      {
        $match: getExpireMatch
      }
    ]);
    const expiredRecordIds = aggData.map(_ => _._id);
    if (expiredRecordIds.length > 0) {
      const updateQueryCond = {
        _id: {
          $in: expiredRecordIds
        }
      };
      await ScheduleModel.updateMany(updateQueryCond, {
        $set: {
          status: 'expired',
          error_message: ''
        }
      });
    }
  } catch (error) {
    console.error('[checkAndSetExpiredRecords] fail with error: ', error);
  }
  return;
};

const AutoPayScheduleSchema = new mongoose.Schema(
  {
    user_id: {
      type: mongoose.Schema.Types.ObjectId,
      required: function(){
        return !['wait_regist', 'expired'].includes(this.status)
      },
      index: true,
      ref: 'user'
    },
    patient_code: {
      type: String,
      required: true,
      index: true
    },
    phone: {
      type: String,
      trim: true,
      required: true,
      index: true
    },
    action: {
      type: String,
      enum: ['pay_service', 'pay_pres' , 'have_service','confirm_service', 'noi_tru' ,'thanh_toan_xuat_vien'], // have_service and confirm_service not use 
      required: true,
      index: true
    },
    status: {
      type: String,
      enum: ['draft','pending', 'expired', 'solved', 'wait_regist']
    },
    history_id: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'AutoPayHistory'
    },
    his_noti_info: {},
    error_message:{
      type: String
    },
    source: {
      type: String,
      trim: true,
      lowercase: true,
      required: true,
      index: true
    },
    amount_suggest : {
      type: Number,
    }
  },
  {
    timestamps: { createdAt: 'created_time', updatedAt: 'modified_time' },
    versionKey: false
  }
);

AutoPayScheduleSchema.index({
  created_time: -1
})

AutoPayScheduleSchema.index({
  user_id: 1,
  patient_code: 1,
  phone: 1,
  action: 1,
  status: 1
});

AutoPayScheduleSchema.pre('save', async function(next, doc) {
  try {
    if (this.isNew) {
      const checkExistCond = {
        user_id: this.user_id,
        patient_code: this.patient_code,
        phone: this.phone,
        action: this.action,
        status: 'pending'
      };
      await checkAndSetExpiredRecords(this.constructor, checkExistCond);
      const existRecord = await this.constructor.findOne(checkExistCond);
      if (existRecord) {
        throw new Error('Schedule is pending before !');
      }
    }
    if(this.status && this.status === 'solved'){
      this.error_message = ''
    }
  } catch (error) {
    return next(error);
  }
  next();
});

AutoPayScheduleSchema.pre('findOneAndUpdate', async function(next, docs){
  const errorMess = this._update && this._update.$set && this._update.$set.error_message ? this._update.$set.error_message : null;
  if(errorMess && errorMess.indexOf('không đủ tiền') >= 0){
    this.sendSMSNotEnough = true;
  }
  next()
})

AutoPayScheduleSchema.post('findOneAndUpdate', async function(doc, next){
  if(this.sendSMSNotEnough && this.sendSMSNotEnough === true && doc.phone){
    const smsSender = SMSSender(doc.phone);
    const smsContent = SMSTemplate.NOT_ENOUGH_BALANCE
    await smsSender.send(null, smsContent)
  }
  next();
})

module.exports = mongoose.model('AutoPaySchedule', AutoPayScheduleSchema, 'auto_pay_service_schedule');