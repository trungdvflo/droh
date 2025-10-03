const mongoose = require('mongoose');

const AutoPayServiceConfigSchema = new mongoose.Schema(
  {
    user_id: {
      type: mongoose.Schema.Types.ObjectId,
      required: true,
      index: true,
      ref: 'user'
    },
    profile_id: {
      type: mongoose.Schema.Types.ObjectId,
      required: true,
      index: true,
      ref: 'profile'
    },
    source: {
      type: String,
      trim: true,
      lowercase: true,
      required: true,
      index: true
    },
    patient_code: {
      type: String,
      required: true,
      index: true
    },
    is_active: {
      type: Boolean,
      default: false
    },
    is_deleted: {
      type: Boolean,
      default: false
    },
    // if true => pay immediately(not delay)
    confirm_service:{
      type: Boolean,
      default: false
    }
  },
  {
    timestamps: { createdAt: 'created_time', updatedAt: 'modified_time' },
    versionKey: false
  }
);

async function getRecordInfo(doc) {
  await doc
    .populate({
      path: 'user_id',
      select: '_id first_name last_name username username2'
    })
    .populate({
      path: 'profile_id',
      select: '_id his_profile relationship sex last_name first_name'
    })
    .execPopulate();
  return doc.toJSON();
}

AutoPayServiceConfigSchema.index({
  created_time: -1
});

AutoPayServiceConfigSchema.index({
  user_id: 1,
  profile_id: 1,
  source: 1,
  patient_code: 1
}, {unique: true});

// ****************************** SAVE HOOK ******************************
AutoPayServiceConfigSchema.pre('save', async function(next, doc) {
  try {
    if (this.isNew) {
      const { user_id, profile_id, patient_code, source } = this;
      const existRecord = await this.constructor.findOne({ user_id, patient_code, profile_id, source });
      if (existRecord && existRecord.is_deleted === false) {
        return next(new Error('Thông tin đã tồn tại trong hệ thống !'));
      } else if (existRecord && existRecord.is_deleted === true) {
        return next(new Error('RecordIsDeletedBefore'));
      }
    }
    next();
  } catch (error) {
    return next(error);
  }
  next();
});

AutoPayServiceConfigSchema.post('save', async function(doc, next) {
  try {
    doc = await getRecordInfo(doc);
  } catch (error) {
    next(error);
  }
  next();
});

// ****************************** FindOneAndUpdate HOOK ******************************
AutoPayServiceConfigSchema.pre('findOneAndUpdate', function(next, doc) {
  const isDeleteUpdate = this['_update']['$set']['is_deleted'];
  if (isDeleteUpdate) {
    this['_update']['$set']['is_active'] = false;
  }
  next();
});

AutoPayServiceConfigSchema.post('findOneAndUpdate', async function(doc, next) {
  try {
    if (doc.is_deleted === false) {
      doc = await getRecordInfo(doc);
    }
  } catch (error) {
    next(error);
  }
  next();
});

module.exports = mongoose.model('AutoPayServiceConfig', AutoPayServiceConfigSchema, 'auto_pay_service_config');
