const mongoose = require("mongoose");
const SchemaMiddleware = require("../../helper/schema_middleware");
const AutoApplyPromotion = new mongoose.Schema({
  contractId: {
    type: String,
    required: true,
    unique: true
  },
  serviceType: {
    video: {
      type: Boolean,
      default: false
    },
    chat: {
      type: Boolean,
      default: false
    },
    service: {
      type: Boolean,
      default: false
    },
    prescription: {
      type: Boolean,
      default: false
    },
    paraclinical: {
      type: Boolean,
      default: false
    },
    appointment: {
      type: Boolean,
      default: false
    },
    promo_exam: {
      type: Boolean,
      default: false
    },
    other: {
      type: Boolean,
      default: false
    }
  },
  contractName: {
    type: String
  },
  contractPhone: {
    type: String
  },
  contractDate: {
    type: Date
  },
  contractStartDate: {
    type: Date
  },
  contractEndDate: {
    type: Date
  },
  contractMonths: {
    type: Number
  },
  beforeUpdates: [],
  created_time: { type: Date, default: Date.now },
  modified_time: { type: Date, default: Date.now }
});

//Middle ware
SchemaMiddleware.pre(AutoApplyPromotion);

module.exports = mongoose.model("auto_apply_promotion", AutoApplyPromotion);
