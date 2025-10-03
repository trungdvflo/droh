const mongoose = require("mongoose");


const Schema = mongoose.Schema;

const ImageSchema = new Schema(
  {
    user: {
      type: Schema.Types.ObjectId
    },
    path: {
      type: String
    },
    width: Number,
    height: Number,
    createdAt: {
      type: Date,
      default: Date.now()
    },
    delete: {
      default: false,
      type: Boolean
    },
    prescription: {
      type: Schema.Types.ObjectId
    }
  },
  {
    versionKey: false
  }
);

const ImageModel = mongoose.model(
  "image_pres",
  ImageSchema,
  "image_pres"
);

module.exports = ImageModel;
