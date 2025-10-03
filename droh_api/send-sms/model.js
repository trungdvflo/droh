const Mongoose = require('mongoose');

// const orderType = ['examination', 'normal', 'request_paraclinical', 'prescription', 'sale_prescription', 'take_blood'];
const orderType = ['sale_prescription', 'take_blood'];
const orderStatus = [
  'draft',
  'expired',
  'wait_regis',
  'call_regis',
  'registed',
  'reg_locus',
  'cancel',
  'refund',
  'done'
];

const SendSMSSchema = new Mongoose.Schema(
  {
    groupName: {
      type: String,
      required: [true, 'Không tìm thấy groupName !'],
      unique: true,
      lowercase: true,
      trim: true
    },
    phones: [
      {
        type: String,
        validate: {
          validator: function(phoneNum) {
            const phoneRegex = /[0-9]{10,11}/gm;
            return phoneRegex.test(phoneNum);
          },
          message: 'Số điện thoại không hợp lệ !'
        }
      }
    ],
    active: { type: Boolean, default: false },
    orderType: {
      type: String,
      enum: orderType
    },
    orderStatus: {
      type: String,
      enum: orderStatus
    }
  },
  {
    timestamps: true,
    versionKey: false,
    strict: 'throw'
  }
);

// SendSMSSchema.path('phones').validate(function(v) {
//   return v instanceof Array && v.every(item => typeof item === 'string');
// }, 'phones là mảng của string !');

module.exports = {
  SendSMSModel: Mongoose.model('send_sms_list', SendSMSSchema, 'send_sms_list'),
  orderType,
  orderStatus
};
