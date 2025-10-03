/**
 * Created by Admin on 5/17/2017.
 */
var Helper = require('../helper/helper');
var Error = require('../helper/error');
var UserModel = require('../models/user');
var FeedBackModel = require('../models/feedback');
var logger = require('../helper/logger');
var logController = {
    funcName : "",
    fileName : "feedback",
    type : "Controller"
}
var Validator = require('../helper/validator');
var logObj = "";
var FeedBackController = {
    GetAll : function (req,res) {
        logController.funcName = "GetAll";
        logObj = Helper.NewObjLogType(logController);
        logger.info("call GetAll!!!",logObj);
        try{
            var options = {}
            FeedBackModel.GetAll(function (err,result) {
                if(err){
                    Helper.ResponseFormat(res,false,{},Error.GetError("002","problem with data"));
                    return;
                }

                Helper.ResponseFormat(res,true,result);
            })
        }catch (ex){
            Helper.ConsoleLog(ex);
            logger.error(ex,logObj);
            Helper.ResponseFormat(res,false,{},Error.GetError("003","Unknown error"));
        }
    },
    Create : function (req,res) {
        try{
            var body = Helper.RequestFormatBody(req);
            var feedback = body.one_health_msg.feedback;
            var valid = Validator.ValidFeedback(feedback);
            if (!valid.status){
                Helper.ResponseFormat(res,false,{},valid.error);
                return;
            }

            // Check User
            UserModel.GetOneByID(feedback.user.id,function (err,result) {
                if(err){
                    Helper.ResponseFormat(res,false,{},Error.GetError("002","problem with data"));
                    return;
                }

                if(result.length  == 0 ){
                    Helper.ResponseFormat(res,false,{},Error.GetError("F003","User is not exsited"));
                    return;
                }

                var userInfo = result[0];
                var newFeedback = {
                    user : userInfo._id,
                    content : feedback.content,
                    status : 1
                }

                FeedBackModel.Create(newFeedback,function (err,result) {
                    if(err){
                        Helper.ResponseFormat(res,false,{},Error.GetError("002","problem with data"));
                        return;
                    }

                    Helper.ResponseFormat(res,true,result);
                })
            })


        }catch (ex){
            Helper.ConsoleLog(ex);
            logger.error(ex,logObj);
            Helper.ResponseFormat(res,false,{},Error.GetError("003","Unknown error"));
        }
    }
}

module.exports = FeedBackController;