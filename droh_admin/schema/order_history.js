/**
 * Created by Admin on 3/15/2017.
 */
var Helper = require('../helper/helper');
var mongoose = require('mongoose');
var Schema =  mongoose.Schema;
var OrderHistorySchema = new Schema({
    user:{type: Schema.Types.ObjectId, ref: "user"},
    order:{type: Schema.Types.ObjectId, ref: "order"},
    description: String,
    note:String,
    type: {
        type: String,
        enum: ["CHANGE_STATUS", "LOCUS_CHANGE_STATUS","CANCEL", "LOCUS_CANCEL", "CHANGE_BATCH"]
    },
    source: {
        type: String,
        enum: ["app", "admin","locus"]
    },
    created_time: {
      type: Date,
      default: Date.now
    },
    modified_time: {
      type: Date,
      default: Date.now
    },
},{ collection : 'order_history' });

module.exports = OrderHistorySchema;

