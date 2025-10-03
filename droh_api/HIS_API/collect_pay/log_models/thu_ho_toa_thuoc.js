const Mongoose = require('mongoose');

const LogSchema = new Mongoose.Schema(
  {
    userInfo: {},
    hisRequestData: {},
    hisResponseData: {},
    requestType: {
      type: String,
      enum: ['toa_thuoc', 'ngoai_tru', 'noi_tru', 'xuat_vien', 'dong_bo']
    }
  },
  {
    timestamps: true,
    versionKey: false
  }
);

module.exports = Mongoose.model('log_thu_ho', LogSchema, 'log_thu_ho');
