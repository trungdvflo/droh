const mongoose = require("mongoose");
// const OrderServiceTemp = new mongoose.Schema({
//   historyId: {
//     type: mongoose.Schema.Types.ObjectId,
//     ref: "lixihistorys"
//   },
//   fromUser: {
//     type: mongoose.Schema.Types.ObjectId,
//     ref: "user"
//   },
//   toUser: {
//     type: mongoose.Schema.Types.ObjectId,
//     ref: "user"
//   },
//   serviceId: {
//     type: mongoose.Schema.Types.ObjectId,
//     ref: "health_service"
//   },
//   service_regs: [Number],
//   amount: Number,
//   discount: Number,
//   total_money: Number,
//   invoiceId: {
//     type: mongoose.Schema.Types.ObjectId
//   },
//   his_invoices: {
//     type: [mongoose.Schema.Types.ObjectId],
//     default: []
//   },
//   promotion_event: {
//     type: mongoose.Schema.Types.ObjectId
//   },
//   createdDate: {
//     type: Date,
//     default: new Date()
//   }
// });

var OrderServiceTemp = new mongoose.Schema({
  historyId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "lixihistorys"
  },
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "user"
  },
  service: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "health_service"
  },
  first_name: String,
  last_name: String,
  phone: String,
  assign: [],
  note: String,
  payment_type: {
    type: Number
    // 1 : prepay , 2 postpaid
  },
  money_per_credit: Number,
  amount: Number,
  credit: Number,
  discount: Number,
  total_money: Number,
  total_credit: Number,
  status: {
    type: Number,
    default: 1 // 1 == new ,2 == confirm ,3 == patient cancel, 4 == web cancel, 5== done, 6 == his_cancel
  },
  deleted: {
    type: Number
  },
  invoice: {
    type: mongoose.Schema.Types.ObjectId
  },
  created_time: {
    type: Date,
    default: new Date()
  },
  modified_time: {
    type: Date,
    default: new Date()
  },
  updated_time: {
    type: [],
    _id: false
  },
  his_verify: {
    type: Boolean,
    default: false
  },
  categoryType: {
    type: String,
    enum: ["examination", "normal", "request_paraclinical"],
    default: "normal"
  },
  paraclinicals: [mongoose.Schema.Types.ObjectId],
  profile: {
    type: mongoose.Schema.Types.ObjectId
  },
  cancel_by: {
    type: String,
    enum: ["user", "droh", "his"],
    default: "user"
  },
  promotion_event: {
    type: mongoose.Schema.Types.ObjectId
  },
  his_service_pack_code: { type: String },
  noti_conclude: [
    {
      time: Date
    }
  ],
  is_lixi: {
    type: Boolean,
    default: false
  }
});

module.exports = mongoose.model("order_service_temps", OrderServiceTemp);
