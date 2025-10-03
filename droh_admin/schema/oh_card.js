/**
 * Created by Admin on 8/23/2017.
 */
var Helper = require('../helper/helper');
var logger = require('../helper/logger');
var OHCardHelper = require('../helper/oh_card');
var logModel = {
    funcName : "",
    fileName : "config",
    type : "model"
}
var logObj = "";
var mongoose = require('mongoose');
var Schema =  mongoose.Schema;
var ohCardSchema = new Schema({
    lot_number : {
        type : Number,
        required : true
    },
    lot_code: {
        type : String,
        required : true
    },
    serial : {
        type : String,
        requried : true
    },
    seq : {
        type : Number,
        required : true
    },
    code : {
        type : String,
        required : true
    },
    pin : {
        type : String
    },
    hash : {
        type : String
    },
    money : {
        type : Number
    },
    credit : {
        type : Number
    },
    money_per_credit : {
        type : Number
    },
    status : {
        type : Number
    },
    hashed : {
       type : Number,
       default : 0
    },
    deleted : {
        type : Number
    },
    created_time : {
        type : Date,
        default : Helper.GetCurrentDate()
    },
    modified_time : {
        type : Date,
        default : Helper.GetCurrentDate()
    },
    revoke :  {  type : Boolean , default : false} // Thẻ bị thu hồi dành cho trường hợp hoàn tiền thẻ card
},{ collection : 'oh_card' })

module.exports = ohCardSchema;






