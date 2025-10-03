const mongoose = require("mongoose");

let paraclinicalSchema = new mongoose.Schema({
  doctor: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "user"
  },
  historyId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "lixihistorys"
  },
  patient: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "user"
  },
  seq: Number,
  code: {
    type: String,
    //required : true,
    uppercase: true,
    trim: true
    //unique: true
  },
  services: [
    new mongoose.Schema({
      type: {
        type: String,
        enum: ["primary", "option"],
        default: "primary"
      },
      service_id: Number,
      code: String,
      code_insurance: String,
      payment_type: String,
      item_type: String,
      vi_name: String,
      en_name: String,
      normal_price: Number,
      insurance_price: Number,
      insurance_name: String,
      service_group_id: Number,
      vi_group_name: String,
      en_group_name: String,
      status_pac: Number,
      pac_id: String,
      pac_result: {},
      discounted: {
        type: Boolean,
        default: false
      },
      discount: {
        type: Number,
        default: 0
      },
      payment_price: {
        type: Number,
        default: 0
      },
      status_his: {
        type: String,
        enum: ["pending", "complete"]
      },
      his_conclude: {}
    })
  ],
  total: Number,
  total_credit: Number,
  money_per_credit: Number,
  note: String,
  diagnose: String,
  status: { type: Number, default: 1 },
  simple_code: String,
  appointment_date: {
    type: Date
  },
  room: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "room-list"
  },
  call_history: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "call_history"
  },
  payment_type: {
    type: Number
  },
  hasPaidInvoice: {
    type: Boolean,
    default: false
  },
  invoice: {
    type: mongoose.Schema.Types.ObjectId
  },
  created_time: { type: Date, default: Date.now },
  modified_time: { type: Date, default: Date.now },
  deleted: Number,
  categoryType: {
    type: String,
    enum: ["examination", "normal"],
    default: "normal"
  },
  order: {
    type: mongoose.Schema.Types.ObjectId
  },
  paraclinical_status: {
    type: String,
    enum: ["draft", "wait_regis", "registed", "cancel", "refund", "done"],
    default: "draft"
  },
  payment: {
    type: String,
    enum: ["prepay", "postpaid"]
  },
  type: {
    type: String,
    enum: ["primary", "option"],
    default: "primary"
  },
  cancel_by: {
    type: String,
    enum: ["user", "droh", "his"]
  },
  profile: {
    type: mongoose.Schema.Types.ObjectId
  },
  resend_edit_data: {
    type: Boolean,
    default: false
  },
  // ID service discount for examination
  promotion_examination: {
    type: mongoose.Schema.Types.ObjectId
  },
  discount: {
    type: Number,
    default: 0
  },
  description: {
    type: String,
    default: ""
  },
  conclusion: {
    type: String,
    default: ""
  },
  update: [
    {
      update_by: {
        type: mongoose.Schema.Types.ObjectId
      },
      time: {
        type: Date,
        default: Date.now()
      }
    }
  ],
  registerAgain: Boolean,
  source: {
    type: String,
    enum: ["ung_buou", "nhi_dong", "hong_duc"],
    default: "hong_duc"
  }
});

module.exports = mongoose.model("paraclinical_temp", paraclinicalSchema);
