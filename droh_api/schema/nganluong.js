var mongoose = require("mongoose");
const Schema = mongoose.Schema;

const nganluong = new Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      required: true
    },
    username: {
      type: String
    },
    orderID: {
      type: String,
      required: true
    },
    alepayOrderID: {
      type: String,
      required: true
    },
    amount: { type: Number, required: true },
    status: { type: String },
    cashInStatus: {type: Boolean, default: false},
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
    collection: "alepay_orders"
  }
);

module.exports = nganluong;
