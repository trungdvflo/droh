var mongoose = require('mongoose');
var Schema = mongoose.Schema;

var PointSchema = new Schema(
  {
    user: {
      type: Schema.Types.ObjectId,
      required: true
    },
    balance: {
      type: Number,
      default: 0
    },
    delete: {
      type: Boolean,
      default: false
    },
    updated_time: [],
    created_time: {
      type: Date,
      default: Date.now
    }
  },
  { versionKey: false,collection: 'point_account',usePushEach: true }
);

module.exports = PointSchema;