/**
 * Created by Admin on 6/8/2017.
 */
var Helper = require('../helper/helper');
var logger = require('../helper/logger');
var logModel = {
    funcName : "",
    fileName : "config",
    type : "model"
}
var logObj = "";
var mongoose = require('mongoose');
var Schema =  mongoose.Schema;
var onlineListSchema = new Schema({
    list_online : [
        {
            id : Schema.Types.ObjectId,
            time_stamp : Date,
            status : String,
            idel : Number
        }
    ],
    created_time : Date,
    modified_time : Date,
    deleted : Number
},{ collection : 'online_detect' })


module.exports = onlineListSchema;