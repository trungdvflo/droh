const mongoose = require("mongoose");
let Schema = mongoose.Schema;
let drugStoreSchema = new Schema(
  {
    code: { type: String },
    seq: { type: Number },
    name: { type: String },
    active: { type: Boolean, default: false },
    code_pha: { type: String }, // Mapping with warehouse
    created_time: { type: Date, default: Date.now },
    modified_time: { type: Date, default: Date.now },
    delete: { type: Boolean, default: false },
    location: {
      lat: { type: Number },
      long: { type: Number },
      province: {},
      district: {},
      ward: {},
      address: { type: String },
      address_full: { type: String }
    },
    loc: {
      type: { type: String },
      coordinates: [{ type: Number }]
    }
  },
  { collection: "drug_stores" }
);

module.exports = mongoose.model("DrugStores", drugStoreSchema);
