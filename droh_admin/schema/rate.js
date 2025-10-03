/**
 * Created by Admin on 5/8/2017.
 */
var Helper = require('../helper/helper');
var mongoose = require('mongoose');
var Schema = mongoose.Schema;
var RateInfoSchema = new Schema({
    user : {
        type : Schema.Types.ObjectId,
        ref : "user"
    },
    rate : Number,
    comment : String,
    rate_time : Date,
    question : {
        type : Schema.Types.ObjectId,
        ref : "question_answer"
    }
})
var rateSchema = new Schema({
    user : {
        type : Schema.Types.ObjectId,
        ref : "user"
    },
    rate : Number,
    total_rate : Number,
    count : Number,
    rate_info : [ RateInfoSchema ],
    created_time : Date,
    modified_time : Date,
    status : Number,
    deleted : Number
},{ collection : "rate", versionKey : false });

module.exports = rateSchema;