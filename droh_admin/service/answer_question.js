/**
 * Created by Admin on 7/3/2017.
 */
var mongoose = require('mongoose');
var UserModel = require('../models/user');
var AnswerQuestionModel = require('../models/question_answer');
var SpecialityModel = require('../models/speciality');
var FireBaseModel = require('../models/firebase_token')
var Error = require('../helper/error');
var Helper = require('../helper/helper');
var logger = require('../helper/logger');
var Validator = require('../helper/validator');
var randomstring = require('randomstring');
var PushNotification = require('../helper/push_notification');
//Service
var FireBaseService = require('./firebase');
var logModel = {
    funcName : "",
    fileName : "answer_question",
    type : "service"
}
var logObj = "";
var ObjectId = require('mongoose').Types.ObjectId;
var AnswerQuestionService = {
    StatQuestionByDayMonthYear : function (type,day,month,year,callback) {
        logModel.funcName = "StatQuestionByDayWeekMonth";
        logObj = Helper.NewObjLogType(logModel);
        logger.info("call StatQuestionByDayWeekMonth!!!",logObj);
        try{
            var condition = {}
            var currentDate = Helper.GetCurrentDate();
            var newDate = (new Date).getDate();
            if(!type){
               callback(null,null,Error.GetError("001","Request invalid format"));
               return;
            }

            var dateResult =  Helper.FindDateFromToByType(type,day,month,year);
            if(!dateResult.status){
                callback(null,null,Error.GetError("001","Request invalid format"));
                return;
            }

            Helper.ConsoleLog(dateResult)
            condition = {
                question_time : {
                    $gt : dateResult.data.fromDate.toISOString(),
                    $lt : dateResult.data.toDate.toISOString()
                }
            }

            Helper.ConsoleLog(JSON.stringify(condition));

            AnswerQuestionModel.ReportQuestionByOption(condition,function (err,result) {
                if(err){
                    callback(err);
                    return;
                }

                callback(err,result);
            })
        }catch (ex){
            Helper.ConsoleLog(ex);
            callback(ex,null);
            logger.error(ex,logObj);
        }
    },
    PushNotiForSpecicality : function () {
        logModel.funcName = "PushNotiForSpecicality";
        logObj = Helper.NewObjLogType(logModel);
        logger.info("call PushNotiForSpecicality!!!",logObj);
        try{

        }catch (ex){
            Helper.ConsoleLog(ex);
            callback(ex,null);
            logger.error(ex,logObj);
        }
    },
    CreateQuestion : function (question,callback) {
        logModel.funcName = "CreateQuestion";
        logObj = Helper.NewObjLogType(logModel);
        logger.info("call CreateQuestion!!!",logObj);
        try{
            UserModel.GetOneByID(question.sender,function (err,result) {
                if(err){
                    callback(err);
                    return;
                }

                if (result.length == 0 ){
                    callback(null,null,Error.GetError("004","ID invalid"))
                    return;
                }


                var senderInfo = result[0];
                if (question.status == 1){
                    var newQuestion = {
                        sender : question.sender,
                        question : question.question,
                        status : 1
                    }

                    AnswerQuestionModel.Create(newQuestion,function (err,result) {
                        if(err){
                            callback(err);
                            return;
                        }

                        callback(null,result);
                    })
                }else if(question.status == 2){
                    UserModel.GetOneByID(question.distributor,function (err,result) {
                        if(err){
                            callback(err);
                            return;
                        }

                        if (result.length == 0){
                            callback(null,null,Error.GetError("U011","User invalid please check id again"))
                            return;
                        }

                        if (result[0].type != 4){
                            callback(null,null,Error.GetError("U013","User is not staff can not modify status question"))
                            return;
                        }
                        var staffInfo = result[0];
                        // Check Specicality exist
                        SpecialityModel.FindOneByID(question.speciality,function (err,result) {
                            if(err){
                                callback(err);
                                return;
                            }

                            if (result.length == 0){
                                callback(null,null,Error.GetError("S001","Can not find speciality please check id again"))
                                return;
                            }
                            var specialityInfo = result[0];
                            if (question.replier){
                                UserModel.GetOneByID(question.replier,function (err,result) {
                                    if(err){
                                        callback(err);
                                        return;
                                    }

                                    if (result.length == 0){
                                        callback(null,null,Error.GetError("U011","User invalid please check id again"))
                                        return;
                                    }

                                    var replierInfo = result[0];
                                    //Create Question
                                    var newQuestion = {
                                        sender : question.sender,
                                        question : question.question,
                                        status : 2,
                                        speciality : question.speciality,
                                        replier : question.replier,
                                    }
                                    AnswerQuestionModel.Create(newQuestion,function (err,result) {
                                        if(err){
                                            callback(err);
                                            return;
                                        }

                                        var newQuestionCreated = result;
                                        callback(null,result);

                                        // Send Noti firebase
                                        if (replierInfo){
                                            FireBaseModel.FindOneByUser(replierInfo._id,function (err,result) {
                                                if(err){
                                                    Helper.ConsoleLog("Get firebase ID replier problem");
                                                    logger.error("Get firebase ID replier problem",logObj);
                                                    logger.error(err,logObj);
                                                    Helper.ConsoleLog(err);
                                                    return;
                                                }

                                                if (result.length ==0){
                                                    Helper.ConsoleLog("Get firebase ID replier not found");
                                                    logger.error("Get firebase ID replier not found",logObj);
                                                    return;
                                                }

                                                var extra = {
                                                    question : newQuestionCreated._id
                                                }
                                                AnswerQuestionService.PushNotificationQuestion(result[0],extra,2,function (err,result) {
                                                    if(err){
                                                        Helper.ConsoleLog("Push Noti to replier fail");
                                                        logger.error("Push Noti replier fail",logObj);
                                                        return;
                                                    }

                                                    Helper.ConsoleLog("Push Noti to replier success");
                                                    logger.info("Push Noti replier fail",logObj);
                                                })
                                            })
                                        }
                                    })
                                })
                            }else {
                                //Create new question
                                var newQuestion = {
                                    sender : question.sender,
                                    question : question.question,
                                    status : 2,
                                    speciality : question.speciality
                                }

                                AnswerQuestionModel.Create(newQuestion,function (err,result) {
                                    if(err){
                                        callback(err);
                                        return;
                                    }

                                    var newQuestionCreated = result;
                                    callback(null,result);

                                    var extra = {
                                        question : newQuestionCreated._id
                                    }
                                    //Send Notification
                                    AnswerQuestionService.PushNotificationHaveANewQuestionBySpeciality(question.speciality,extra,function (err,result,app_err) {
                                        if(err){
                                            Helper.ConsoleLog("Push Noti to specaiality fail");
                                            logger.error("Push Noti speciality fail",logObj);
                                            return;
                                        }

                                        if(app_err){
                                            Helper.ConsoleLog(app_err);
                                            Helper.ConsoleLog("Push Noti to specaiality fail");
                                            logger.error("Push Noti speciality fail",logObj);
                                            return;
                                        }

                                        Helper.ConsoleLog("Push Noti to speciality success");
                                    })
                                })
                            }
                        })
                    })
                }else if(question.status == 3){
                    // Check replier
                    UserModel.GetOneByID(question.replier,function (err,result) {
                        if(err){
                            callback(err);
                            return;
                        }

                        if (result.length == 0){
                            callback(null,null,Error.GetError("U011","User invalid please check id again"))
                            return;
                        }

                        //Create New Question
                        var newQuestion = {
                            sender : question.sender,
                            question : question.question,
                            status : 3,
                            distributor : question.distributor,
                            answer : question.answer,
                            replier : question.replier,
                            speciality : question.speciality
                        }

                        AnswerQuestionModel.Create(newQuestion,function (err,result) {
                            if(err){
                                callback(err);
                                return;
                            }

                            var newQuestionCreated = result;
                            callback(null,result);
                            // Create by Web Admin no Push Noti to Sender
                        })
                    })
                }
            })
        }catch (ex){
            Helper.ConsoleLog(ex);
            callback(ex,null);
            logger.error(ex,logObj);
        }
    },
    PushNotificationQuestion : function (tokenInfo,extra,questionStatus,callback) {
        logModel.funcName = "PushNotificationHaveANewQuestion";
        logObj = Helper.NewObjLogType(logModel);
        logger.info("call PushNotificationHaveANewQuestion!!!",logObj);
        try{
            var data = {
                title : "",
                body : ""
            }
            if (questionStatus == 2){
                data = {
                    title : "Bạn nhận đươc một câu hỏi",
                    body : "Bạn nhận đươc một câu hỏi từ bệnh nhân"
                }
                if (notification_message){
                    if (notification_message.receive_question){
                        if(notification_message.receive_question.title){
                            data.title = notification_message.receive_question.title;
                        }
                        if(notification_message.receive_question.body){
                            data.body = notification_message.receive_question.body;
                        }
                    }
                }
                data.type = 10;
            }else if (questionStatus == 3){
                data = {
                    title : "Bạn nhận đươc một câu trả lời",
                    body : "Bạn nhận đươc một câu trả lời từ "
                }

                if (notification_message){
                    if (notification_message.receive_answer_staff){
                        if(notification_message.receive_answer_staff.title){
                            data.title = notification_message.receive_answer_staff.title;
                        }
                        if(notification_message.receive_answer_staff.body){
                            data.body = notification_message.receive_answer_staff.body;
                            if (data.body){
                                data.body = data.body.replace("@name@",result[0].user.first_name + ' '+ result[0].last_name )
                            }
                        }
                    }
                }
                data.type = 11;
            }

            data.extra = extra;
            data.os = tokenInfo.os;
            PushNotification.SendNotification(data,tokenInfo.token,function (err,result) {
                if(err){
                    callback(err);
                    return;
                }

                callback(null,result);
            })
        }catch (ex){
            Helper.ConsoleLog(ex);
            callback(ex,null);
            logger.error(ex,logObj);
        }
    },
    PushNotificationHaveANewQuestionBySpeciality : function (speciality,extra,callback) {
        logModel.funcName = "PushNotificationHaveANewQuestion";
        logObj = Helper.NewObjLogType(logModel);
        logger.info("call PushNotificationHaveANewQuestion!!!",logObj);
        try{
            var data = {
                title : "Bạn nhận đươc một câu hỏi",
                body : "Bạn nhận đươc một câu hỏi từ bệnh nhân"
            }
            if (notification_message){
                if (notification_message.receive_question){
                    if(notification_message.receive_question.title){
                        data.title = notification_message.receive_question.title;
                    }
                    if(notification_message.receive_question.body){
                        data.body = notification_message.receive_question.body;
                    }
                }
            }
            data.type = 10;
            data.extra = extra;
            Helper.ConsoleLog(speciality);
            FireBaseService.SendNotiBySpecicalityID(speciality,data,function (err,result,app_err) {
                if(err){
                    callback(err);
                    return
                }

                if(app_err){
                    callback(null,null,app_err);
                    return;
                }

                callback(err,result);
            })
        }catch (ex){
            Helper.ConsoleLog(ex);
            callback(ex,null);
            logger.error(ex,logObj);
        }
    }

}

module.exports = AnswerQuestionService