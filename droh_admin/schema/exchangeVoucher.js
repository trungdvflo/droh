var mongoose = require('mongoose')
var Schema = mongoose.Schema;

const Exchange = new Schema(
  {
    voucher: {
      type: Schema.Types.ObjectId
    },
    status: {
      type: "String",
      enum: ["used", "expire", "new"],
      required: true
    },
    expire: {
      type: Date
    },
    buyer: {
      type: Schema.Types.ObjectId,
      required: true
    },
    created_time: {
      type: Date,
      default: Date.now,
      required: true
    },
    delete: {
      type: Boolean,
      default: false
    },
    updated_time: [],
    promotion: {
      type: Schema.Types.ObjectId
    },
    promotionCode: {
      type: String
    },
    payment: {
      type: String
    },
    urBoxVoucher: Object,
    invoiceCode: String,
    isReferal: { type: Boolean, default: false },
    isFristTime: { type: Boolean, default: false }
  },
  { versionKey: false, collection: "exchangeVoucher" }
);

mongoose.model("exchangeVoucher", Exchange, "exchangeVoucher");

module.exports = Exchange;