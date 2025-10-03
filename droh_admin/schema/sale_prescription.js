const mongoose = require("mongoose");
const ShortId = require("shortid");
const Schema = mongoose.Schema;

var SalePresSchema = new Schema({
    doctor: {
      type: Schema.Types.ObjectId,
      ref: "user"
    },
    patient: {
      type: Schema.Types.ObjectId,
      ref: "user"
    },
    note: {
      type: String
    },
    prescription: [
      new Schema({
        drug: {
          drug_material_id: Number,
          id_dc: String,
          id_nha_thuoc: String,
          ma_thuoc: String,
          ma_thuoc_dc: String,
          proprietary_name: String,
          original_name: String,
          price: Number,
          code: String,
          insurance_name: String,
          code_insurance: String,
          totalPrice: Number
        },
        total_quantity: Number,
        days: Number,
        how_use: {
          morning: {
            quantity: Number,
            note: ""
          },
          afternoon: {
            quantity: Number,
            note: ""
          },
          evening: {
            quantity: Number,
            note: ""
          },
          night: {
            quantity: Number,
            note: ""
          }
        },
        unit: String,
        other_use: String,
        usage: String,
        note: String
      })
    ],
    diagnose: String,
    summary_note: String,
    created_time: {
      type: Date,
      default: Date.now
    },
    modified_time: Date,
    type: Number,
    total: Number,
    total_credit: Number,
    delivery_fee: Number,
    money_per_credit: Number,
    icd10: [{
      code: {
        type: String
      },
      description: String
    }],
    room: {
      type: Schema.Types.ObjectId,
      ref: "room-list"
    },
    call_history: {
      type: Schema.Types.ObjectId,
      ref: "call_history"
    },
    order_ticket_id: String,
    order_code: String,
    order_status: String,
    payment_type: {
      type: Number
    },
    refund: [{
      type: Schema.Types.ObjectId,
      ref: "payment_his"
    }],
    deleted: Number,
    seq: {
      type: Number
    },
    code: {
      type: String,
      default: ShortId.generate
    },
    hasPaidInvoice: {
      type: Boolean,
      default: false
    },
    invoice: {
      type: Schema.Types.ObjectId
    },
    order: {
      type: Schema.Types.ObjectId
    },
    patient_node: {
      type: String,
      default: ""
    },
    category: {
      type: String,
      enum: ["doctor", "drug_store"],
      default: "doctor"
    },
    delivery_info: {
      type: Object
    },
    info: {
      name: String
      // Add more feild to log
    },
    status: Number, // 1 => draft, 2 => wait_confirm, 3 => confirmed, 4 => delivery, 5 => done, 6 => cancel, 7 => refund
    pres_status_new: {
      type: String,
      enum: [
        "draft",
        "wait_confirm",
        "confirmed",
        "delivery",
        "done",
        "cancel",
        "refund"
      ],
      default: "draft",
    },
    totalAmount: Number,
    paymentType: {
      type: String,
      enum: ["prepay", "postpaid"]
    },
    shippingAddress: {},
    his_order_info: {},
    subAddress: {
      type: String
    },
    coordinate: {
      lat: {
        type: Number
      },
      long: {
        type: Number
      }
    },
    textDrugs: [],
    originAmount: {
      type: Number
    },
    discountAmount: {
      type: Number
    },
    drugStoreInfo: {
      _id: {
        type: Schema.Types.ObjectId
      },
      name: {
        type: String
      },
      code_pha: {
        type: String
      }
    }
  }, {
    versionKey: false,
    collection: "sale_prescriptions"
  });
  

module.exports = SalePresSchema