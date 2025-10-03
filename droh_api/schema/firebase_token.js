/**
 * Created by Admin on 3/24/2017.
 */
var mongoose = require("mongoose");
mongoose.Promise = global.Promise;
var Schema = mongoose.Schema;

var firebaseTokenSchema = new Schema(
  {
    user: {
      type: Schema.Types.ObjectId,
      ref: "user"
    },
    token: String,
    os: String,
    created_time: Date,
    modified_time: Date,
    deleted: Number
  },
  { collection: "firebase_token" }
);

module.exports = firebaseTokenSchema;
