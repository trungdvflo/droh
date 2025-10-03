var mongoose = require("mongoose");
const Schema = mongoose.Schema;

const payment = new Schema(
  {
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
    bankInfo: {
      bankID: { type: String },
      bankName: { type: String }
    },
    resCode: { type: String },
    resMessage: { type: String },
    transID: { type: String },
    mac: { type: String },
    cashInStatus: { type: Boolean, default: false },
    confirmCode: { type: String },
    confirmMessage: { type: String },
    error: { type: String },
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
    collection: "epay_orders"
  }
);

module.exports = payment;
