var mongoose = require("mongoose");
var Schema = mongoose.Schema;
var imageSchema = new Schema({
  name: String,
  url: String,
  physical_path: String,
  type: Number, // 9 - sale_prescription
  created_time: {
    type: Date,
    default: Date.now
  },
  modified_time: Date,
  deleted: Number,
  newType: {
    type: String,
    default: ""
  },
  created_by: {
    type: Schema.Types.ObjectId
  },
  // Upload img for prescription
  sale_prescription: {
    type: Schema.Types.ObjectId
  }
}, {
  collection: "images"
});

module.exports = mongoose.model('Images', imageSchema);