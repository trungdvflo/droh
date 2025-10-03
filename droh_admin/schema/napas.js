/**
 * Created by Admin on 5/14/2017.
 */
try{
    var Helper = require('../helper/helper');
    var logger = require('../helper/logger');
    var logModel = {
        funcName : "",
        fileName : "paraclinical",
        type : "model"
    }
    var logObj = "";
    var mongoose = require('mongoose');
    var Schema =  mongoose.Schema;
    var napasSchema = new Schema({
        vpc_version : Number,
        vpc_locale : String,
        vpc_command : String,
        vpc_merchant : String,
        vpc_merchatxnref : String,
        vpc_amount : Number,
        vpc_currencycode : String,
        vpc_cardtype : String,
        vpc_orderinfo : String,
        vpc_responsecode : Number,
        vpc_transactionno : Number,
        vpc_batchno : Number,
        vpc_acqresponsecode : Number,
        vpc_message : String,
        vpc_additionaldata : String,
        vpc_securehash : String,
        vpc_return : String,
        type : Number,
        created_time : Date,
        modified_time : Date,
        deleted : Number
    },{ collection : 'napas_payment' })

    module.exports = napasSchema;
}catch (ex){
    Helper.ConsoleLog(ex)
}
