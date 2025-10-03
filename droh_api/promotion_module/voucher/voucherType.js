const mongoose = require("mongoose");

const VoucherTypeSchema = new mongoose.Schema({
  name: { type: String, required: true, unique: true },
  icon_image: { type: mongoose.Schema.Types.ObjectId },
  active: { type: Boolean, default: true, required: true },
  deleted: { type: Boolean, default: false, required: true },
  createdDate: { type: Date, default: new Date() }
});

VoucherTypeSchema.post("findOneAndUpdate",async function(doc, next) {
  if(doc.deleted){
    const VoucherModel = require('./voucherModel');
    await VoucherModel.Model.updateMany(
      { voucherTypeId: doc._id },
      {
        $set: {
          active: false
        }
      }
    );
  }
  next();
});

module.exports = mongoose.model("voucher_types", VoucherTypeSchema);
