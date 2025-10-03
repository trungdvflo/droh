const mongoose = require("mongoose");

const Schema = mongoose.Schema;

const epayV2Schema = new Schema(
  {
    // Thông tin request thanh toán từ app
    user: {
      type: mongoose.Schema.Types.ObjectId,
      required: true
    },
    username: {
      type: String
    },
    amount: {
      type: Number,
      required: true
    },
    onehealthID: { type: String },
    // Thông tin từ Epay trả về
    megapayID: { type: String },
    merchantID: { type: String },
    resultCode: { type: String },
    invoiceID: { type: String },
    currency: { type: String },
    payType: { type: String },
    requestToken: { type: String },
    paymentDate: { type: String },
    paymentTime: { type: String },
    timeStamp: { type: String },
    // Tình trạng cộng tiền sau khi thanh toán
    cashInStatus: { type: Boolean, default: false },
    created_time : {
        type : Date,
        default : Date.now
    },
    modified_time : {
        type : Date,
        default : Date.now
    }
  },
  {
    versionKey: false,
    timestamps: true,
    collection: "epay_order_v2"
  }
);

module.exports = epayV2Schema;
