const mongoose = require("mongoose");

const LiXiHistorySchema = new mongoose.Schema({
  lixiId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "baolixis",
    required: true
  },
  fromUser: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "user",
    required: true
  },
  toUser: [{ type: mongoose.Schema.Types.ObjectId, ref: "user" }],
  message: {
    type: String
  },
  serviceType: {
    type: String,
    enum: ["money", "service"],
    required: true
  },
  amount: {
    type: Number,
    required: () => {
      if (this.serviceType === "money") {
        return true;
      }
      return false;
    }
  },
  serviceId: {
    type: String,
    required: () => {
      if (this.serviceType === "service") {
        return true;
      }
      return false;
    },
    ref: "health_service"
  },
  service_regs: [Number],
  status: {
    type: String,
    enum: ["pending", "sent"],
    default: "pending"
  },
  invoices: [
    {
      userId: { type: mongoose.Schema.Types.ObjectId, ref: "user" },
      invoiceOutId: { type: mongoose.Schema.Types.ObjectId, ref: "invoices" },
      invoiceInId: { type: mongoose.Schema.Types.ObjectId, ref: "invoices" }
    }
  ],
  statusDetails: [
    {
      userId: { type: mongoose.Schema.Types.ObjectId, ref: "user" },
      isUsed: {
        type: Boolean,
        default: false
      },
      isChecked: { type: Boolean, default: false }
    }
  ],
  createdDate: {
    type: Date,
    default: new Date()
  },
  updatedDate: [
    {
      type: Date
    }
  ]
});

module.exports = mongoose.model("lixihistorys", LiXiHistorySchema);
