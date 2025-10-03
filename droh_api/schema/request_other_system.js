/**
 * Created by Admin on 5/8/2017.
 */
var Helper = require('../helper/helper');
var logger = require('../helper/logger');
var logModel = {
    funcName : "",
    fileName : "rate",
    type : "model"
}
var logObj = "";
var mongoose = require('mongoose');
var Schema = mongoose.Schema;
var requestOtherSystemSchema = new Schema({
    request_code : {
        type : String,
        require : true
    },
    type : {
        type : Number,
        require : true
    },
    status : {
        type : Number,
        require  : true,
        default : 1
    },
    created_time : {
        type : Date,
        default : Helper.GetCurrentDate()
    },
    modified_time : {
        type : Date,
        default : Helper.GetCurrentDate()
    },
    deleted : Number
},{versionKey : false  });

module.exports = requestOtherSystemSchema;