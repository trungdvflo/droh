/**
 * Created by Admin on 5/17/2017.
 */
var Helper = require('../helper/helper');
var logger = require('../helper/logger');
var logModel = {
    funcName : "",
    fileName : "feedback",
    type : "model"
}
var logObj = "";
var mongoose = require('mongoose');
var Schema =  mongoose.Schema;
var feedbackSchema = new Schema({
    user : {
        type : Schema.Types.ObjectId,
        ref : "User"
    },
    content : String,
    status : Number,
    created_time : Date,
    modified_time : Date
})

var feedbackModel = mongoose.model("Feedback", feedbackSchema,"feedbacks");
var userModel = require('./user');

var FeedBack = {
    Model : feedbackModel,
    GetAll : function (callback,options) {
        logModel.funcName = "GetAll";
        logObj = Helper.NewObjLogType(logModel);
        logger.info("call GetAll!!!",logObj);
        try{
            var query = feedbackModel.find({});
            query.exec(function (err,result) {
                if(err){
                    Helper.ConsoleLog(err);
                    callback(err);
                    logger.error(err,logObj);
                    return;
                }

                callback(null,result);
            })
        }catch (ex){
            Helper.ConsoleLog(ex);
            logger.error(ex);
        }
    },
    Create : function (feedback,callback) {
        try{
            feedback.modifed_time = Helper.GetCurrentDate();
            feedback.created_time = Helper.GetCurrentDate();
            var query = feedbackModel.create(feedback,function (err,result) {
                if(err){
                    Helper.ConsoleLog(err);
                    callback(err);
                    logger.error(err,logObj);
                    return;
                }

                callback(null,result);
            })
        }catch (err){
            Helper.ConsoleLog(ex);
            logger.error(ex);
        }
    }
}

module.exports = FeedBack;