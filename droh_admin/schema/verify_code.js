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
    deleted : Number
},{ collection : 'verify_code' })
var logger = require('../helper/logger');
module.exports = VerifyCodeSchema;