const mongoose = require("mongoose");
const Schema = mongoose.Schema;

const PrescriptionSchema = new Schema(
  {
    buyer: Schema.Types.ObjectId,
    createdAt: {
      type: Date,
      default: Date.now
    },
    MDH: {
      type: String,
      unique: true,
      uppercase: true
    },
    updatedAt: {
      type: Date,
      default: Date.now
    },
    delivery_info: {},
    status: {
      type: String,
      enum: ["NEW", "CANCELLED", "DONE", "CONFIRMED", "WAITING", "DELIVERING"],
      uppercase: true,
      default: "NEW"
    },
    medicines: [],
    amount: Number,
    invoice: String,
    order_ticket_id: String,
    order_status: String,
    order_code: String,
    note: String,
    info: {},
    address: String,
    addressId: {},
    payment: {
      type: String,
      enum: ["prepay", "postpaid"]
    }
  },
  {
    versionKey: false
  }
);

PrescriptionSchema.pre("save", async function(next) {
  let sefl = this;
  if (sefl.isNew) {
    sefl.MDH = await generateMDH(sefl);
  }
  next();
});

async function generateMDH(sefl) {
  var text = "";
  const possible =
    "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789";

  for (var i = 0; i < 6; i++)
    text += possible.charAt(Math.floor(Math.random() * possible.length));
  let pre = await sefl.constructor.findOne({ MDH: text });
  if (pre) {
    generateMDH();
  } else return text;
}

const PrescriptionModel = mongoose.model(
  "prescription_new",
  PrescriptionSchema,
  "prescription_new"
);

module.exports = PrescriptionModel;
