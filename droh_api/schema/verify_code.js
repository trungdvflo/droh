/**
 * Created by Admin on 3/15/2017.
 */
var Helper = require('../helper/helper');
var mongoose = require('mongoose');
var Schema =  mongoose.Schema;
var VerifyCodeSchema = new Schema({
    phone : {
        type : String,
        required: true
    },
    pin_code : {
        type : String,
        required : true
    },
    expire : {
        type : Date,
        required : true
    },
    created_time : {
        type: Date,
        required : true
    },
    modified_time : {
        type : Date,
        default : Date.now
    },
    deleted : Number,
    status : {
        type : String,
        enum : [ 'wait_verify' , 'verified' , 'expired'  ],
        default : 'wait_verify'
    },
    first_time : { type : Boolean , default : true }, // just not first time to send for phone
    verify_time : { type : Date }
},{ collection : 'verify_code' })
var logger = require('../helper/logger');
module.exports = VerifyCodeSchema;