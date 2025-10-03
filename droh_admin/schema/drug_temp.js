const mongoose = require("mongoose");
let Schema = mongoose.Schema;
let drugTempSchema = new Schema(
  {
    presID: Schema.Types.ObjectId,
    drugStores: [],
    drugStoreIDs: [],
    rowDatas: [],
    shippingAddress: {}
  },
  { collection: "drug_temps", timestamps: true }
);

drugTempSchema.index({ presID: 1 });

module.exports = drugTempSchema;

// const test = mongoose.model('test', drugTempSchema);
