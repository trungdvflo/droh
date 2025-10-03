/**
 * Created by Admin on 4/21/2017.
 */
/**
 * Created by Admin on 4/16/2017.
 */
/**
 * Created by Admin on 3/27/2017.
 */
var Helper = require('../helper/helper');
var logger = require('../helper/logger');
var logModel = {
    funcName : "",
    fileName : "token_app",
    type : "model"
}
var logObj = "";
var mongoose = require('mongoose');
var Schema = mongoose.Schema;
var tokenAppSchema = new Schema({
    token_key : String,
    user : {
        type : Schema.Types.ObjectId,
        ref : "user"
    },
    created_time : Date,
    deleted : Number,
    modified_time : {
        type : Date,
        default : Date.now
    }
},{ versionKey : false, collection : 'token_app' });

module.exports = tokenAppSchema;