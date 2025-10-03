/**
 * Created by Admin on 4/29/2017.
 */
try{
    var Helper = require('../helper/helper');
    var logger = require('../helper/logger');
    var logModel = {
        funcName : "",
        fileName : "like_his",
        type : "model"
    }
    var logObj = "";
    var mongoose = require('mongoose');
    var Schema =  mongoose.Schema;
    var likeHisSchema = new Schema({
        patient : {
            type : Schema.Types.ObjectId,
            ref : "User"
        },
        question : {
            type : Schema.Types.ObjectId,
            ref: "Question_Answer"
        },
        status : Number,
        created_time : Date,
        modified_time : Date
    })

    //var likeHisModel = mongoose.model("LikeHis",likeHisSchema,"like_his");
    try{
        var likeHisModel = require('../schema')['like_his']
    }catch(ex){
        console.log(ex);
    }
    //var userModel = require("./user");
    //var questionModel = require("./question_answer");

    var LikeHistory = {
        GetAll : function (callback) {
            logModel.funcName = "GetAll";
            logObj = Helper.NewObjLogType(logModel);
            logger.info("call GetAll!!!",logObj);
            try{
                likeHisModel.find({}).populate([
                    { path : "patient" ,select : ["first_name","last_name","username"] },
                    { path : "question" , select : "_id" }
                ]).exec(function (err,result) {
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
                logger.error(ex,logObj);
                callback(ex);
            }
        },
        Create : function (likeHis,callback) {
            logModel.funcName = "Create";
            logObj = Helper.NewObjLogType(logModel);
            logger.info("call Create!!!",logObj);
            try{
                likeHisModel.create(likeHis,function (err,result) {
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
                logger.error(ex,logObj);
                callback(ex);
            }
        },
        CountLikeByQuestionID : function (question_id,callback) {
            logModel.funcName = "CountLikeByID";
            logObj = Helper.NewObjLogType(logModel);
            logger.info("call CountLikeByID!!!",logObj);
            try{
                likeHisModel.find({question : question_id}).count(function(err, result){
                    if (err){
                        Helper.ConsoleLog(err);
                        callback(err);
                        logger.error(err,logObj);
                        return;
                    }


                    callback(null ,{count : result})
                });
            }catch (ex){
                callback(ex,null);
                logger.error(ex,logObj);
            }
        }
    }
}catch (ex){
    Helper.ConsoleLog(ex);
}

module.exports = LikeHistory;
