var mongoose = require('mongoose');
var Schema   =  mongoose.Schema;

const PromotionSchema = new Schema(
  {
    type: {
      type: String,
      enum: ["auto", "normal"],
      default: "normal",
      required: true
    },
    options: {
      type: String,
      enum: ["one for all", "only one"],
      default: "one for all",
      required: true
    },
    count: {
      type: Number,
      min: 0,
      max: 20000,
      default: 0,
      required: () => {
        return this.options === "one for all" ? true : false;
      }
    },
    used: {
      type: Number,
      default: 0
    },
    content: String,
    banner: {
      type: Schema.Types.ObjectId
    },
    title: {
      type: String,
      required: true
    },
    start: {
      type: Date,
      default: Date.now,
      required: true
    },
    end: {
      type: Date
    },
    active: {
      type: Boolean,
      required: true,
      default: true
    },
    targetType: {
      type: String,
      enum: ["all", "private", "special"]
    },
    targets: {
      type: Array
    },
    userGroups: [Schema.Types.ObjectId],
    promotionCodes: [
      {
        code: String,
        isUsed: {
          type: Boolean,
          default: false
        }
      }
    ],
    promotionCodeSendVoucher: [
      {
        code: String,
        user: Schema.Types.ObjectId,
        _id: false
      }
    ],
    serviceType: {
      type: String,
      enum: [
        "video",
        "chat",
        "service",
        "prescription",
        "paraclinical",
        "appointment",
        "promo_exam",
        "schedule_appointment",
        "referal",
        "other",
        "allService"
      ],
      required: true
    },
    source: { type: String, enum: ["hong_duc", "nhi_dong", "ung_buou","drkhoa"] },
    serviceId: {
      type: Schema.Types.ObjectId
    },
    servicePackageId: {
      type: Schema.Types.ObjectId
    },
    discountType: {
      type: String,
      enum: ["percent", "amount"],
      required: function() {
        if (this.serviceType == "promo_exam") return false;
        else return true;
      }
    },
    payment: {
      type: String,
      enum: ["all", "prepay", "postpaid"],
      required: function() {
        if (this.serviceType == "promo_exam") return false;
        else return true;
      }
    },
    discount: {
      type: Number, // example 100.0000 (vnd) or 20 (%),
      required: function() {
        if (this.serviceType == "promo_exam") return false;
        else return true;
      }
    },
    createdById: {
      type: Schema.Types.ObjectId,
      required: function() {
        if (!this.createdBySystem) return true;
        else return false;
      }
    },
    createdBySystem: {
      type: Boolean,
      default: false
    },
    created_time: {
      type: Date,
      default: Date.now,
      required: true
    },
    update: [
      {
        time: Date,
        user: Schema.Types.ObjectId
      }
    ],
    delete: {
      type: Boolean,
      default: false
    },
    useMore: {
      type: Boolean,
      default: false
    },
    isFristTime: { type: Boolean, default: false },
    created_time: { type: Date, default: Date.now },
    modified_time: { type: Date, default: Date.now }
  },
  {
    versionKey: false,
    collection: "promotion_new"
  }
);
module.exports = mongoose.model("promotion_new", PromotionSchema);