/**
 * Created by Admin on 3/27/2017.
 */
var Helper = require('../helper/helper');
var mongoose = require('mongoose');
var Schema = mongoose.Schema;
var callHistorySchema = new Schema({
    from : {
        type : Schema.Types.ObjectId,
        ref : "user"
    },
    to : {
        type :  Schema.Types.ObjectId,
        ref : "user"
    },
    start_time : Date,
    end_time : Date,
    duration : Number,
    created_time : Date,
    modified_time : Date,
    status : Number,
    reminded : Number,
    deleted : Number
},{ _v : false,collection : 'call_history' });

module.exports = callHistorySchema;
