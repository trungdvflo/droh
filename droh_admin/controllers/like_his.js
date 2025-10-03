/**
 * Created by Admin on 4/29/2017.
 */
var Helper = require('../helper/helper');
var Error = require('../helper/error');
var likeHisModel = require('../models/like_his');
var userModel = require('../models/user');
var questionAnswerModel = require('../models/question_answer');
var logger = require('../helper/logger');
var logController = {
    funcName : "",
    fileName : "like_his",
    type : "Controller"
}
var Validator = require('../helper/validator');
var logObj = "";

var LikeHisController = {
    GetAll : function (req,res) {
        logController.funcName = "GetAll";
        logObj = Helper.NewObjLogType(logController);
        logger.info("call GetAll!!!",logObj);
        Helper.ConsoleLog("GetAll - Like History Controller", req.headers, req.body);
        try{
            likeHisModel.GetAll(function (err,result) {
                if(err){
                    Helper.ResponseFormat(res,false,{},Error.GetError("002","problem with data"));
                    return;
                }

                Helper.ResponseFormat(res,true,result);
            })
        }catch (ex){
            logger.error(ex,logObj);
            Helper.ResponseFormat(res,false,{},Error.GetError("003","Unknown error"));
        }
    },
    Create : function (req,res) {
        logController.funcName = "Create";
        logObj = Helper.NewObjLogType(logController);
        logger.info("call Create!!!",logObj);
        Helper.ConsoleLog("Create - Like History Controller", req.headers, req.body);
        try{
            var body = Helper.RequestFormatBody(req);
            var like = body.one_health_msg.like;
            // Valid like
            var valid = Validator.ValidLike(like);
            if(!valid.status){
                Helper.ResponseFormat(res,false,{},valid.error);
                return;
            }

            //Check id patient
            userModel.GetOneByID(like.patient.id,function (err,result) {
                if(err){
                    Helper.ResponseFormat(res,false,{},Error.GetError("002","problem with data"));
                    return;
                }

                if (result.length == 0){
                    Helper.ResponseFormat(res,false,{},Error.GetError("U023","patient is not exsited"));
                    return;
                }

                if (result[0].type != 3){
                    Helper.ResponseFormat(res,false,{},Error.GetError("U024","user is not patient"));
                    return;
                }
                // Check question
                var options = {
                    show_type_user : true
                }
                questionAnswerModel.FindOneByID(like.question.id,function (err,result) {
                    if(err){
                        Helper.ResponseFormat(res,false,{},Error.GetError("002","problem with data"));
                        return;
                    }

                    if (result.length == 0){
                        Helper.ResponseFormat(res,false,{},Error.GetError("Q011","Question is not existed."));
                        return;
                    }

                    var questionInfo = result[0];
                    var count = result[0].like;
                    var new_like = {
                        patient : like.patient.id,
                        question : like.question.id,
                        status : 1,
                        created_time : Helper.GetCurrentDate(),
                        modified_time : Helper.GetCurrentDate()
                    }

                    likeHisModel.Create(new_like,function (err,result) {
                        if(err){
                            Helper.ResponseFormat(res,false,{},Error.GetError("002","problem with data"));
                            return;
                        }

                        likeHisModel.CountLikeByQuestionID(like.question.id,function (err,result) {
                            if(err){
                                Helper.ResponseFormat(res,false,{},Error.GetError("002","problem with data"));
                                return;
                            }

                            count = result.count;

                            questionAnswerModel.UpdateLikeCountByID(like.question.id,count,like.patient.id,function (err,result) {
                                if(err){
                                    Helper.ResponseFormat(res,false,{},Error.GetError("002","problem with data"));
                                    return;
                                }

                                Helper.ResponseFormat(res,true,{like : count});
                            })

                        })
                        // Update like for doctor
                        if(questionInfo.replier && questionInfo.replier.type &&  questionInfo.replier.type == 2){
                            var doctor_likes = 0;
                            if(questionInfo.replier.likes) {
                                doctor_likes = questionInfo.replier.likes;
                            }

                            doctor_likes += 1;

                            userModel.UpdateByID(questionInfo.replier._id,{ likes : doctor_likes },function (err) {
                                if(err){
                                    return;
                                }

                                Helper.ConsoleLog("Update like doctor success.");
                            })
                        }
                    })
                },options)

            })

        }catch (ex){
            logger.error(ex,logObj);
            Helper.ResponseFormat(res,false,{},Error.GetError("003","Unknown error"));
        }
    }
}

module.exports  = LikeHisController;