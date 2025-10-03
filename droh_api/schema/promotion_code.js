/**
 * Created by Admin on 5/19/2017.
 */
var Helper = require('../helper/helper');
var logger = require('../helper/logger');
var logModel = {
    funcName : "",
    fileName : "promotion_code",
    type : "model"
}
var logObj = "";
var mongoose = require('mongoose');
var Schema = mongoose.Schema;
var promotionCodeSchema = new Schema({
    code : String,
    description : String,
    credit : Number,
    limit : Number,
    status : Number,
    start_time : Date,
    expire_time : Date,
    created_time : Date,
    modified_time : Date,
    valueBeforeChange : Number,
    isChangeToVND : Boolean,
    users : [ {
        type : Schema.Types.ObjectId,
        ref : "user"
    }],
    deleted : Number,
    once_work : Number,
    other_action : {
        free_video_call : {
            start_time : Date,
            end_time : Date,
        },
        free_chat : {
            start_time : Date,
            end_time : Date
        }
    }
},{ collection : 'promotion_code'  } )


module.exports = promotionCodeSchema;

