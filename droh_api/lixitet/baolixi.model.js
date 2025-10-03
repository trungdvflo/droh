const mongoose = require("mongoose");

const BaoLiXiSchema = new mongoose.Schema({
  imageUrl: {
    type: String
  },
  createdDate: {
    type: Date,
    default: new Date()
  }
});

module.exports = mongoose.model("baolixis", BaoLiXiSchema);
