var mongoose = require("mongoose");
const Schema = mongoose.Schema;

const nganluong = new Schema(
  {
    paymentType: {
      type: String,
      enum: ["atm", "visa/master"],
      required: true
    },
    user: {
      type: mongoose.Schema.Types.ObjectId,
      required: true
    },
    username: {
      type: String
    },
    merchTxnRef: {
      type: String
    },
    refererLink: {
      type: String
    },
    orderInfo: {
      type: String
    },
    amount: {
      type: String
    },
    ticketNo: {
      type: String
    },
    transNumber: {
      type: String
    },
    onepayMess: {
      type: String
    },
    created_time : {
        type : Date,
        default : Date.now
    },
    modified_time : {
        type : Date,
        default : Date.now
    },
    callbackRes: {}, // Thông tin từ OnePay trả về cho URL callback
    callbackChecked: {} // Sau khi nhận thông tin từ OnePay, hàm callback check dữ liệu và cho ra kết quả giao dịch
  },
  {
    versionKey: false,
    timestamps: true,
    collection: "onepays"
  }
);

module.exports = nganluong;
