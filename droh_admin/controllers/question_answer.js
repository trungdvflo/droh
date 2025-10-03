/**
 * Created by Admin on 3/20/2017.
 */
var Helper = require('../helper/helper');
var Error = require('../helper/error');
var QuestionAnswerModel= require('../models/question_answer');
var UserModel = require('../models/user');
var SpecialityModel = require('../models/speciality')
var logger = require('../helper/logger');
var PushNotification = require("../helper/push_notification")
var FireBaseTokenModel = require("../models/firebase_token");
var ExportHelper = require("../helper/export_helper");
const request = require('request');
const cosntApp = require("../constant");
// Service
var QuestionAnswerService = require("../service/answer_question");
var FireBaseService = require('../service/firebase');
var TokenSecurity = require('../helper/token_security')
var logController = {
    funcName : "",
    fileName : "question_answer",
    type : "Controller"
}
var Validator = require('../helper/validator');
var nconf = require('nconf');
var AppConst = require('../constant');
var serverAI = AppConst.SERVER_AI
nconf.argv()
    .env()
    .file({file: appRoot + '/config/config.json'});
var logObj = "";
var QuestionAnswer =  {
    GetAll : async function (req,res) {
        logController.funcName = "getAll";
        logObj = Helper.NewObjLogType(logController);
        logger.info("call get all!!!",logObj);
        Helper.ConsoleLog("getAll - Question-Answer  Controller", req.headers, req.body);
        try{
            var page = req.query.page;
            var short_json = req.query.short_json;
            var answered = req.query.answered;
            var typeReq = req.query.type;
            var user = req.query.user;
            var query = req.query;
            var doctor = req.query.doctor;
            var doctor_id = req.query.doctor_id;
            var options = {}
            var ids = []

            if(typeReq){
                options.type = typeReq;
            }

            if(page){
                options.page = page;
            }

            if(short_json){
                options.short_json = short_json;
            }

            if (answered){
                options.answered = answered;
            }

            if(user){
                options.user = user;
            }

            if (doctor) {
                // let doctorFind = await  UserModel.Model.findOne({ username : doctor, type : 2 });
                
                // if (!doctorFind) { return Helper.ResponseFormat(res,true,[]); }
                
                options.doctor = doctor;
            }

            if (query){
                if(query.limit){
                    options.limit = parseInt(query.limit)
                }

                if (query.status){
                    options.status = parseInt(query.status);
                }

                if(query.from){
                    options.from = new Date(query.from);
                }

                if(query.to){
                    options.to = new Date(query.to);
                }

                if(query.search){
                    var text = Object.assign(query.search)
                    var isPhone = Validator.isPhone(text)
                    console.log("isPhone ",isPhone)
                    if(isPhone){
                        var data = await UserModel.Model.find({ username : {$regex : query.search }},{ _id : 1});
                        if(data){
                            data.forEach(element => {
                                ids.push(element._id)
                            });
                            if(ids.length > 0)
                                options.userIds = ids;
                        }
                    }else{
                        options.search = query.search;
                    }
                }

                if (query.showAll && query.exportType) {
                    options.showAll = true;
                    options.exportType = query.exportType
                }
            }

            QuestionAnswerModel.GetAll(function (err, result, type) {
                if (err){
                    Helper.ResponseFormat(res,false,{},Error.GetError("002","problem with data"));
                    return;
                }
                if (type) {
                    if (result.length !== 0) {
                        switch (type) {
                            case 'excel':
                                let dataExport = {
                                    from: Helper.converDateToVnTime(new Date().toString()),
                                    to: Helper.converDateToVnTime(new Date().toString()),
                                    list: []
                                };
                                let route = "/ex/bytemplatedata";
                                let url = cosntApp.SERVER_REPORT + route;
                                for (let i = 0; i < result.length; i++) {
                                    const item = result[i];
                                    if (item.answer_time || item.question_time) {
                                        let rely_time = new Date(item.answer_time).getTime() - new Date(item.question_time).getTime();
                                        let time = Helper.MilisecondsToTime(rely_time);
                                        if (time.hours) {
                                            item.rely_time = time.hours + " Giờ " + time.minutes + " Phút";
                                        }else{
                                            item.rely_time = time.minutes + " Phút";
                                        }
                                        item.rely_time = time.hours || time.minutes ? item.rely_time : "" ;
                                    }
                                    dataExport.list.push({
                                        'index': i + 1,
                                        'sender': item.sender ? item.sender.username + " - " + item.sender.last_name + " " + item.sender.first_name : "",
                                        'question': item.question || "",
                                        'speciality': item.speciality && item.speciality.name ? item.speciality.name : '',
                                        'status': Helper.convertQuestionStatus(item.status),
                                        'answer': item.answer || "",
                                        'replier': item.replier ? item.replier.username + " - " + item.replier.last_name + " " + item.replier.first_name : "",
                                        'rely_time': item.rely_time
                                    });
                                }
                                res.setHeader('Content-Type', 'application/vnd.ms-excel');
                                res.setHeader('Content-disposition', 'attachment; filename=response.xls');
                                return request({ url: url, method: 'POST', body: { template: "QUESTION_ANSWER", data: dataExport }, timeout: 240000, json: true }).pipe(res);
                            default:
                                break;
                        }    
                    }
                    return Helper.ResponseFormat(res,false,{},Error.GetError("Không tìm thấy dữ liệu"))
                }
                Helper.ResponseFormat(res,true,result);
            },options)
        }catch (ex){
            console.log(ex);
            logger.error(ex,logObj);
            Helper.ResponseFormat(res,false,{},Error.GetError("003","Unknown error"))
        }
    },
    FindOneByID : function (req,res) {
        logController.funcName = "FindOneByID";
        logObj = Helper.NewObjLogType(logController);
        logger.info("call FindOneByID!!!",logObj);
        Helper.ConsoleLog("FindOneByID - Question-Answer Controller", req.headers, req.body);
        try{
            var short_json = req.query.short_json;
            var answered = req.query.answered;
            var user = req.query.user;
            var type = req.query.type;
            var options = {}

            if(type){
                options.type = type;
            }
            if(short_json){
                options.short_json = short_json;
            }

            if (answered){
                options.answered = answered;
            }

            if(user){
                options.user = user;
            }
            var id = req.param("id");
            var suggest = req.query.suggest;
            Helper.ConsoleLog(suggest)
            var isSuggest = false;
            if (suggest){
                isSuggest = true;
            }
            if ( !Validator.isMongoID(id)){
                Helper.ResponseFormat(res,false,{},Error.GetError("004","ID invalid"))
                return;
            }


            QuestionAnswerModel.FindOneByID(id,async function (err,result) {
                if (err){
                    Helper.ResponseFormat(res,false,{},Error.GetError("002","problem with data"));
                    return;
                }

               var responseData = result[0];
               responseData = JSON.parse(JSON.stringify(responseData));
               if (responseData.suggest_speciality && responseData.suggest_speciality.length > 0 ){
                   var ids = []
                   responseData.suggest_speciality.forEach(item =>{
                       if(item._id)
                        ids.push(item._id)
                   })

                   var specialities = await SpecialityModel.Model.find({ _id : { $in : ids } },{ name : 1 });
                   specialities = JSON.parse(JSON.stringify(specialities));
                   specialities = specialities.map(item => { 
                        responseData.suggest_speciality.forEach(ele =>{
                            if(ele._id == item._id)
                                item.rate = Math.round(ele.rate * 100)
                        })
                        return item;
                   })

                   specialities.sort(function(a,b){
                        return b.rate - a.rate
                   })
                   responseData.suggest_speicalities = specialities;
               }
               // var responseData = result[0];
                if (result[0] && isSuggest && result[0].speciality){
                    var option = {
                        speciality : result[0].speciality,
                        _id : {
                            $ne : id
                        }
                    }

                    QuestionAnswerModel.FindQuestionSuggest(option,function (err,result) {
                        if(err){
                            Helper.ResponseFormat(res,false,{},Error.GetError("002","problem with data"));
                            return;
                        }



                        responseData["suggest"] = result
                       // responseData.suggest  = result
                        Helper.ConsoleLog("All Response");
                        Helper.ConsoleLog( responseData);
                       // Helper.ConsoleLog(responseData);
                        Helper.ResponseFormat(res,true,responseData);
                    })
                }else {
                    Helper.ConsoleLog(responseData);
                    Helper.ResponseFormat(res,true,responseData);
                }

            },options)
        }catch (ex){
            logger.error(ex,logObj);
            Helper.ResponseFormat(res,false,{},Error.GetError("003","Unknown error"))
        }
    },
    PutQuestion : function (req,res) {
        logController.funcName = "PutQuestion";
        logObj = Helper.NewObjLogType(logController);
        logger.info("call PutQuestion!!!",logObj);
        Helper.ConsoleLog("PutQuestion - Question-Answer  Controller", req.headers, req.body);
        try{
            var body = Helper.RequestFormatBody(req);
            var senderID = body.one_health_msg.senderID;
            var textQuestion = body.one_health_msg.question;

            if ( !Validator.isMongoID(senderID)){
                Helper.ResponseFormat(res,false,{},Error.GetError("004","ID invalid"))
                return;
            }

            if (Validator.isEmpty(textQuestion)){
                Helper.ResponseFormat(res,false,{},Error.GetError("Q001","Question can not empty"));
                return;
            }

            UserModel.GetOneByID(senderID,function (err,result) {
               if (err){
                   Helper.ResponseFormat(res,false,{},Error.GetError("002","problem with data"));
                   return;
               }

               if (result.length == 0 ){
                   Helper.ResponseFormat(res,false,{},Error.GetError("004","ID invalid"))
                   return;
               }

               // Check if sender is not patient
               if (result[0].type != 3){
                   Helper.ResponseFormat(res,false,{},Error.GetError("Q002","Put question must by patient"))
                   return;
               }

               var questionAnswer = {
                   sender : result[0]._id,
                   question : textQuestion
               }

                QuestionAnswerModel.PutQuestion(questionAnswer,function (err, result) {
                   if (err){
                       Helper.ResponseFormat(res,false,{},Error.GetError("002","problem with data"));
                       return;
                   }

                   Helper.ResponseFormat(res,true,result);
               })

            });
        }catch (ex){
            logger.error(ex,logObj);
            Helper.ResponseFormat(res,false,{},Error.GetError("003","Unknown error"))
        }
    },
    DistributeQuestion : function (req,res) {
        logController.funcName = "DistributeQuestion";
        logObj = Helper.NewObjLogType(logController);
        logger.info("call DistributeQuestion!!!",logObj);
        Helper.ConsoleLog("DistributeQuestion - Question-Answer  Controller", req.headers, req.body);
        try{
            var body = Helper.RequestFormatBody(req);
            var question = body.one_health_msg.question;

            var id = req.param("id");
            question.id = id;
            var valid = Validator.ValidQuestion(question);
            if (!valid.status){
                Helper.ResponseFormat(res,false,{},valid.error);
                return;
            }

            QuestionAnswerModel.FindOneByID(id,function (err, result) {
                if (err){
                    Helper.ResponseFormat(res,false,{},Error.GetError("002","problem with data"));
                    return;
                }

                if (result.length == 0){
                    Helper.ResponseFormat(res,false,{},Error.GetError("Q006","Can not find question please check id"));
                    return;
                }

                var thisQuestion = result[0];
                // Check exist distributor
                UserModel.GetOneByID(question.distributor.id, function (err, result) {
                   if (err){
                       Helper.ResponseFormat(res,false,{},Error.GetError("002","problem with data"));
                       return;
                   }

                    if (result.length == 0){
                        Helper.ResponseFormat(res,false,{},Error.GetError("U011","User invalid please check id again"));
                        return;
                    }

                    if (result[0].type != 4 && result[0].type != 1){
                        Helper.ResponseFormat(res,false,{},Error.GetError("U013","User is not staff can not modify status question"));
                        return;
                    }

                    var distributor = result[0]._id;
                    // check exsit speciality
                    if (question.status == 2 ){
                        SpecialityModel.FindOneByID(question.speciality.id,function (err,result) {
                            if(err){
                                Helper.ResponseFormat(res,false,{},Error.GetError("002","problem with data"));
                                return;
                            }

                            if (result.length == 0){
                                Helper.ResponseFormat(res,false,{},Error.GetError("S001","Can not find speciality please check id again"));
                                return;
                            }

                            var speciality = result[0]._id

                            var questionUpdate = {
                                id: question.id,
                                distributor : distributor,
                                speciality : speciality,
                                status : question.status
                            }

                            questionUpdate.private = question.private;

                            if (question.replier && question.replier.id){
                                questionUpdate.replier = question.replier.id
                                UserModel.GetOneByID(question.replier.id,function (err,result) {
                                    if(err){
                                        Helper.ResponseFormat(res,false,{},Error.GetError("002","problem with data"));
                                        return;
                                    }

                                    if (result.length ==  0){
                                        Helper.ResponseFormat(res,false,{},Error.GetError("Q012","replier is not existed"));
                                        return;
                                    }

                                    if (result[0].type == 1 || result[0].type == 3){
                                        Helper.ResponseFormat(res,false,{},Error.GetError("Q013","replier must be doctor or staff."));
                                        return;
                                    }

                                    var replierType = result[0].type;
                                    QuestionAnswerModel.DistributeQuestion(questionUpdate,function (err,result) {
                                        if (err){
                                            Helper.ResponseFormat(res,false,{},Error.GetError("002","problem with data"));
                                            return;
                                        }
                                        // Success change status of question
                                        Helper.ResponseFormat(res,true,result);
                                        // Send Noti to doctor
                                        // Push Notification
                                        if (replierType == 2){
                                            FireBaseTokenModel.FindOneByUser(question.replier.id,function (err,result) {
                                                if(err || result.length == 0){
                                                    return;
                                                }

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
                                                data.extra = {
                                                    question : question.id
                                                };
                                                data.os = result[0].os;
                                                PushNotification.SendNotification(data,result[0].token,function (err,result) {})
                                            })
                                        }
                                        CallAIConfirm(question.id).then(suc =>{})
                                    })
                                })
                            }else{
                                QuestionAnswerModel.DistributeQuestion(questionUpdate,function (err,result) {
                                    if (err){
                                        Helper.ResponseFormat(res,false,{},Error.GetError("002","problem with data"));
                                        return;
                                    }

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
                                    data.extra = {
                                        question : question.id
                                    };
                                    FireBaseService.SendNotiBySpecicalityID(speciality,data,function (err,result) {
                                        if(err){
                                            Helper.ConsoleLog(err);
                                            return;
                                        }

                                        Helper.ConsoleLog("Send Noti By Specicality success");
                                    })
                                    Helper.ResponseFormat(res,true,result);
                                    // Success change status of question
                                    // 
                                    CallAIConfirm(question.id).then(suc =>{})
                                })
                            }
                        })
                    }else if(question.status == 3){
                        SpecialityModel.FindOneByID(question.speciality.id,function (err,result) {
                            if (err) {
                                Helper.ResponseFormat(res, false, {}, Error.GetError("002", "problem with data"));
                                return;
                            }

                            if (result.length == 0) {
                                Helper.ResponseFormat(res, false, {}, Error.GetError("S001", "Can not find speciality please check id again"));
                                return;
                            }

                            var speciality = result[0]._id

                            var questionUpdate = {
                                id: question.id,
                                distributor : distributor,
                                speciality : speciality,
                                status : question.status
                            }

                            questionUpdate.private = question.private;

                            if (question.answer && question.answer != ''){
                                questionUpdate.answer = question.answer;
                                questionUpdate.answer_time  = Helper.GetCurrentDate()
                            }

                            if (!question.replier || !question.replier.id){
                                Helper.ResponseFormat(res,false,{},Error.GetError("Q007","Replier id invalid"));
                                return;
                            }

                            questionUpdate.replier = question.replier.id
                            UserModel.GetOneByID(question.replier.id,function (err,result) {
                                if(err){
                                    Helper.ResponseFormat(res,false,{},Error.GetError("002","problem with data"));
                                    return;
                                }

                                if (result.length ==  0){
                                    Helper.ResponseFormat(res,false,{},Error.GetError("Q012","replier is not existed"));
                                    return;
                                }

                                if (result[0].type == 3){
                                    Helper.ResponseFormat(res,false,{},Error.GetError("Q013","replier must be doctor or staff."));
                                    return;
                                }

                                var replierType = result[0].type;
                                var replier = result[0];
                                QuestionAnswerModel.DistributeQuestion(questionUpdate,function (err,result) {
                                    if (err){
                                        Helper.ResponseFormat(res,false,{},Error.GetError("002","problem with data"));
                                        return;
                                    }
                                    // Success change status of question
                                    Helper.ResponseFormat(res,true,result);

                                    // Send Noti to doctor
                                    // Push Notification
                                    FireBaseTokenModel.FindOneByUser(thisQuestion.sender._id,function (err,result) {
                                        if(err || result.length == 0){
                                            return;
                                        }

                                        data = {
                                            title : "Bạn nhận đươc một câu trả lời",
                                            body : "Bạn nhận đươc một câu trả lời từ "
                                        }

                                        if (nconf.get("notification_message")){
                                            var notification_message = nconf.get("notification_message")
                                            if (notification_message.receive_answer_staff){
                                                if(notification_message.receive_answer_staff.title){
                                                    data.title = notification_message.receive_answer_staff.title;
                                                }
                                                if(notification_message.receive_answer_staff.body){
                                                    data.body = notification_message.receive_answer_staff.body;
                                                    if (data.body){
                                                        data.body = data.body.replace("@name@",replier.first_name + ' '+ replier.last_name )
                                                    }
                                                }
                                            }
                                        }
                                        data.type = 11;
                                        data.extra= {
                                            question : question.id
                                        };
                                        data.os = result[0].os;
                                        PushNotification.SendNotification(data,result[0].token,function (err,result) {})
                                    })
                                    //
                                    CallAIConfirm(question.id).then(suc =>{}).catch(ex =>{})
                                })
                            })

                        })
                    }else {
                        // if status not 2 - then speciality null

                        var questionUpdate = {
                            id: question.id,
                            distributor : distributor,
                            speciality : null,
                            status : question.status
                        }

                       
                        questionUpdate.reason = question.reason;
                        questionUpdate.private = question.private;

                        QuestionAnswerModel.DistributeQuestion(questionUpdate,function (err,result) {
                            if (err){
                                Helper.ResponseFormat(res,false,{},Error.GetError("002","problem with data"));
                                return;
                            }
                            // Success change status of question
                            Helper.ResponseFormat(res,true,result);
                            CallAIConfirm(question.id).then(suc =>{})
                        })
                    }

                });

            })
        }catch (ex){
            logger.error(ex,logObj);
            Helper.ResponseFormat(res,false,{},Error.GetError("003","Unknown error"))
        }
    },
    ReplyQuestion : function (req,res) {
        logController.funcName = "ReplyQuestion";
        logObj = Helper.NewObjLogType(logController);
        logger.info("call ReplyQuestion!!!",logObj);
        Helper.ConsoleLog("ReplyQuestion - Question-Answer  Controller", req.headers, req.body);
        try{
            var body = Helper.RequestFormatBody(req)
            var question  = body.one_health_msg.question;
            var id = req.param("id");
            question.id = id;
            var valid = Validator.ValidForReplyQuestion(question);
            if (!valid.status){
                Helper.ResponseFormat(res,false,{},valid.error);
                return;
            }

            //Check exist question
            QuestionAnswerModel.FindOneByID(id,function (err,result) {
                if (err){
                    Helper.ResponseFormat(res,false,{},Error.GetError("002","problem with data"));
                    return;
                }

                if (result.length == 0 ){
                    Helper.ResponseFormat(res,false,{},Error.GetError("Q006","Can not find question please check id"));
                    return;
                }
                var patientId = result[0].sender;
                // Check Replier exist
                UserModel.GetOneByID(question.replier.id,function (err,result) {
                    if (err){
                        Helper.ResponseFormat(res,false,{},Error.GetError("002","problem with data"));
                        return;
                    }

                    if (result.length == 0 ){
                        Helper.ResponseFormat(res,false,{},Error.GetError("Q007","Replier id invalid"));
                        return;
                    }

                    // check if doctor or staff then answer
                    if (result[0].type != 2 && result[0].type != 4 ){
                        Helper.ResponseFormat(res,false,{},Error.GetError("U014","User is not doctor or staff can not modify status question"));
                        return;
                    }
                    question.replier = result[0]._id;
                    // if true
                    QuestionAnswerModel.ReplyQuestion(question,function (err,result) {
                        if(err){
                            Helper.ResponseFormat(res,false,{},Error.GetError("002","problem with data"));
                            return;
                        }

                        Helper.ResponseFormat(res,true,result);
                        FireBaseTokenModel.FindOneByUser(patientId,function (err,result) {
                            if(err || result.length == 0){
                                return;
                            }

                            data = {
                                title : "Bạn nhận đươc một câu trả lời.",
                                body : "Bạn nhân được một câu trả lời từ bác sĩ."
                            }

                            if (nconf.get("notification_message")){
                                var notification_message = nconf.get("notification_message")
                                if (notification_message.receive_answer){
                                    if(notification_message.receive_answer.title){
                                        data.title = notification_message.receive_answer.title;
                                    }
                                    if(notification_message.receive_answer.body){
                                        data.body = notification_message.receive_answer.body;
                                    }
                                }
                            }
                            data.type = 11;
                            data.extra = {
                                question : question.id
                            };
                            data.os = result[0].os;
                            PushNotification.SendNotification(data,result[0].token,function (err,result) {})
                        })
                    })
                })
            })

        }catch (ex){
            logger.error(ex,logObj);
            Helper.ResponseFormat(res,false,{},Error.GetError("003","Unknown error"))
        }
    },
    FindQuestionByOption : function (req,res) {
        logController.funcName = "FindQuestionByOption";
        logObj = Helper.NewObjLogType(logController);
        logger.info("call FindQuestionByOption!!!",logObj);
        Helper.ConsoleLog("FindQuestionByOption - Question-Answer  Controller", req.headers, req.body);
        try{
            var page = req.query.page;
            var answered = req.query.answered;
            var typeReq = req.query.type;
            var user = req.query.user;
            var options = {}

            if(typeReq){
                options.type = typeReq;
            }

            if(page){
                options.page = page;
            }

            if (answered){
                options.answered = answered;
            }

            if(user){
                options.user = user;
            }
            var body = Helper.RequestFormatBody(req);
            var search_option = body.one_health_msg.search_option;
            // valid

            var valid = Validator.ValidSearchQuestion(search_option);
            if (!valid.status){
                Helper.ResponseFormat(res,false,{},valid.error);
                return;
            }

            var conditionObj = {};
            if (search_option.doctor && search_option.doctor.id){
                conditionObj.replier = search_option.doctor.id;
            }

            if(search_option.speciality && search_option.speciality.id){
                conditionObj.speciality = search_option.speciality.id;
            }

            if(search_option.status ){
                conditionObj.status = search_option.status;
            }

            if(search_option.patient && search_option.patient.id ){
                conditionObj.sender = search_option.patient.id;
            }

            if(search_option.staff && search_option.staff.id ){
                conditionObj.distributor = search_option.staff.id;
            }

            if(search_option.question){
                var regex = new RegExp(search_option.question,'i');
                conditionObj.question =  { $regex : regex }
            }

            if(search_option.answer){
                var regex = new RegExp(search_option.answer,'i');
                conditionObj.answer =  { $regex : regex }
            }


            QuestionAnswerModel.FindQuestionByOption(conditionObj,function (err,result) {
                if(err){
                    Helper.ResponseFormat(res,false,{},Error.GetError("002","problem with data"));
                    return;
                }

                Helper.ResponseFormat(res,true,result);
            },options)
        }catch (ex){
            Helper.ConsoleLog(ex);
            logger.error(ex,logObj);
            Helper.ResponseFormat(res,false,{},Error.GetError("003","Unknown error"))
        }
    },
    GetPageCountByOption : async function (req,res) {
        logController.funcName = "GetPageCountByOption";
        logObj = Helper.NewObjLogType(logController);
        logger.info("call GetPageCountByOption!!!",logObj);
        Helper.ConsoleLog("GetPageCountByOption - Question Answer Controller", req.headers, req.body);
        try{
            var body = Helper.RequestFormatBody(req);
            var search = body.one_health_msg.search;
            var conditionObj = {};
            // if (search.doctor && search.doctor.id){
            //     conditionObj.replier = search.doctor.id;
            // }

            if(search.speciality && search.speciality.id){
                conditionObj.speciality = search.speciality.id;
            }

            if(search.status ){
                conditionObj.status = search.status;
            }
            
            if(search.patient && search.patient.id ){
                conditionObj.sender = search.patient.id;
            }

            if(search.staff && search.staff.id ){
                conditionObj.distributor = search.staff.id;
            }
            if(search.question){
                var regex = new RegExp(search.question,'i');
                conditionObj.question =  { $regex : regex }
            }

            if(search.answer){
                var regex = new RegExp(search.answer,'i');
                conditionObj.answer =  { $regex : regex }
            }

            if (search.from){
                if (!conditionObj["$and"]){
                    conditionObj["$and"] = [];
                }

                conditionObj["$and"].push({
                    question_time : { $gte : new Date(search.from) }
                })
            }

            if (search.to){
                if (!conditionObj["$and"]){
                    conditionObj["$and"] = [];
                }

                conditionObj["$and"].push({
                    question_time : { $lte : new Date(search.to) }
                })
            }

            if (search.text){
                conditionObj["$text"] = { $search: search.text    }
            }

            if (search.doctor) {
                // let doctorFind = await  UserModel.Model.findOne({ username : search.doctor, type : 2 });
                
                // if (!doctorFind) { return Helper.ResponseFormat(res,true,[]); }
                
                conditionObj["replier"] = search.doctor;
            }
            
            QuestionAnswerModel.GetPageByOption(conditionObj,function (err,result) {
                if(err){
                    Helper.ResponseFormat(res,false,{},Error.GetError("002","problem with data"))
                    return;
                }

                Helper.ResponseFormat(res,true,result);
            })
        }catch (ex){
            Helper.ConsoleLog(ex);
            logger.error(ex,logObj);
            Helper.ResponseFormat(res,false,{},Error.GetError("003","Unknown error"))
        }
    },
    StatQuestionByDayMonthYear : function (req,res) {
        logController.funcName = "StatQuestionByDayMonthYear";
        logObj = Helper.NewObjLogType(logController);
        logger.info("call StatQuestionByDayMonthYear!!!",logObj);
        try{
            var query = req.query;
            if (!query){
                Helper.ResponseFormat(res,false,{},Error.GetError("001" , "Request invalid format"))
                return;
            }

            var day = null;
            var month = null;
            var year = null;
            var type = null;
            if (query.day){
                day = query.day;
            }

            if(query.month){
                month = query.month;
            }

            if(query.year){
                year = query.year;
            }

            if(query.type){
                type = query.type;
            }
            QuestionAnswerService.StatQuestionByDayMonthYear(type,day,month,year,function (err,result,app_err) {
                if(err){
                    Helper.ResponseFormat(res,false,{},Error.GetError("002","problem with data"));
                    return;
                }

                if(app_err){
                    Helper.ResponseFormat(res,false,{},app_err);
                    return;
                }

                Helper.ResponseFormat(res,true,result)
            })
        }catch (ex){
            Helper.ConsoleLog(ex);
            logger.error(ex,logObj);
            Helper.ResponseFormat(res,false,{},Error.GetError("003","Unknown error"))
        }
    },
    DeleteByID : function (req,res) {
        logController.funcName = "DeleteByID";
        logObj = Helper.NewObjLogType(logController);
        logger.info("call DeleteByID!!!",logObj);
        try{
            var id = req.params.id;
            if(!id){
                Helper.ResponseFormat(res,false,{},Error.GetError("001" , "Request invalid format"))
                return;
            }

            QuestionAnswerModel.UpdateQuestionByID(id,{ deleted : 1 },function (err,result) {
                if(err){
                    Helper.ResponseFormat(res,false,{},Error.GetError("002","problem with data"));
                    return;
                }

                Helper.ResponseFormat(res,true,result);
            })
        }catch (ex){
            Helper.ConsoleLog(ex);
            logger.error(ex,logObj);
            Helper.ResponseFormat(res,false,{},Error.GetError("003","Unknown error"))
        }
    },
    CreateByWebAdmin : function (req,res) {
        logController.funcName = "CreateByWebAdmin";
        logObj = Helper.NewObjLogType(logController);
        logger.info("call CreateByWebAdmin!!!",logObj);
        try{
            var body = Helper.RequestFormatBody(req);
            var data = body.one_health_msg;
            // valid
            var valid = Validator.ValidCreateByWebAdmin(data);
            if (!valid.status){
                Helper.ResponseFormat(res,false,{},valid.error);
                Helper.ConsoleLog("Validator invalid");
                return;
            }
            
            QuestionAnswerService.CreateQuestion(data,function (err,result,app_err) {
                if(err){
                    Helper.ResponseFormat(res,false,{},Error.GetError("002","problem with data"));
                    return;
                }

                if (app_err){
                    Helper.ResponseFormat(res,false,{},app_err);
                    return;
                }

                Helper.ResponseFormat(res,true,result);
            })

        }catch (ex){
            Helper.ConsoleLog(ex);
            logger.error(ex,logObj);
            Helper.ResponseFormat(res,false,{},Error.GetError("003","Unknown error"))
        }
    },
    StatQuestion : async function(req,res){
        logController.funcName = "StatQuestion";
        logObj = Helper.NewObjLogType(logController);
        logger.info("call StatQuestion!!!",logObj);
        try{
            
            var query = req.query;
            var options = {};
            if(query){
                if(query.status){
                    options.status = query.status;
                }

                if(query.search){
                    options.search = query.search;
                }

                if(query.from){
                    options.from = query.from;
                }

                if(query.to){
                    options.to = query.to;
                }

                if (query.doctor) {
                    // let doctorFind = await  UserModel.Model.findOne({ username : query.doctor, type : 2 });
                
                    // if (!doctorFind) { return Helper.ResponseFormat(res,true,[]); }
                    
                    options.doctor = query.doctor;
                }
            }

            QuestionAnswerModel.StatQuestion(function(err,result,staticOpt){
                if(err){
                    Helper.ResponseFormat(res,false,{},Error.GetError("002","problem with data"));
                    return;
                }

                var totalCount = result;
                console.log("options test",options);
                var optionStatus = staticOpt || {};
                QuestionAnswerModel.StatByStatus(function(err,result){
                    if(err){
                        Helper.ResponseFormat(res,false,{},Error.GetError("002","problem with data"));
                        return;
                    }

                    resData = {
                        question_count : totalCount,
                        question_new : result.question_new,
                        question_access : result.question_access,
                        question_answered : result.question_answered,
                        question_reject : result.question_reject
                    }

                    Helper.ResponseFormat(res,true,resData)
                },optionStatus)

              
            },options)
        }catch(ex){
            Helper.ConsoleLog(ex);
            logger.error(ex,logObj);
            Helper.ResponseFormat(res,false,{},Error.GetError("003","Unknown error"))
        }
    },
    ExportExcel : function(req,res){
        logController.funcName = "ExportExcel";
        logObj = Helper.NewObjLogType(logController);
        logger.info("call ExportExcel!!!",logObj);
        try{
            var query = req.query;
            var options = {};
            if(query){
                if(query.status){
                    options.status = query.status;
                }

                if(query.search){
                    options.search = query.search;
                }

                if(query.from){
                    options.from = query.from;
                }

                if(query.to){
                    options.to = query.to;
                }

            }

            options.showAll = true;

            QuestionAnswerModel.GetAll(function (err,result) {
                if (err){
                    Helper.ResponseFormat(res,false,{},Error.GetError("002","problem with data"));
                    return;
                }


                var listData = []
                for (var i=0;i< result.length;i++){
                    var question = result[i];
                    var objData = {}
                    objData["Câu hỏi"] = question.question;
                    objData["Câu trả lời"] = question.answer;
                    objData["Ngày trả lời"] = question.answer;
                    if(question.question_time){
                        question.question_time = new Date(question.question_time);
                        objData["Ngày tạo"]  = Helper.ConvertDateToJavaISO(question.question_time);
                    }else{
                        objData["Ngày tạo"] = "";
                    }

                    if(question.answer_time){
                        question.answer_time = new Date(question.answer_time);
                        objData["Ngày trả lời"]  = Helper.ConvertDateToJavaISO(question.answer_time);
                    }else{
                        objData["Ngày trả lời"] = "";
                    }

                    if(question.status && question.status){
                        switch ( parseInt(question.status)){
                            case 1 :
                                objData["Trạng thái"] = "Đang xử lý"
                                break;
                            case 2 :
                                objData["Trạng thái"]  = "Đã Chuyển tiếp"
                                break;
                            case 3 :
                                objData["Trạng thái"]  = "Đã trả lời"
                                break;
                            case 3 :
                                objData["Trạng thái"] = "Không trả lời"
                                break;
                        }
                    }
                    
                    objData["Tên người người hỏi"] = "";
                    objData["Số điện thoại/Hỏi"] = ""
                    if (question.sender){
                        objData["Số điện thoại/Hỏi"] = question.sender.username;
                        if(question.sender.first_name){
                           objData["Tên người người hỏi"] =question.sender.first_name + " " +  question.sender.last_name;
                        }
                    }

                    objData["Tên người người trả lời"] = "";
                    objData["Số điện trả lời/Hỏi"] = ""
                    if (question.replier){ 
                        objData["Số điện trả lời/Hỏi"] = question.replier.username;
                        if(question.replier.first_name){
                            objData["Tên người người trả lời"] =question.replier.first_name + " " +  question.replier.last_name;
                        }
                    }
                    
                    var province = ""
                    if(question.sender && question.sender.province && question.sender.province.vi_name){
                        province = question.sender.province.vi_name
                    }

                    var ward = ""
                    if(question.sender && question.sender.ward && question.sender.ward.vi_name){
                        ward  = question.sender.ward.vi_name
                    }

                    var district = ""
                    if(question.sender && question.sender.district && question.sender.district.vi_name){
                        district = question.sender.district.vi_name
                    }

                    objData["Địa chỉ"] = ""
                    if(question.sender && question.sender.address){
                        objData["Địa chỉ"] = question.sender.address;
                    }

                    objData["Địa chỉ"] += district + "," + ward + ","+province; 
                   
                    objData["Chuyên khoa"] = "";
                    if (question.speciality){
                        objData["Chuyên khoa"] = question.speciality.name;
                    }
                    listData.push(objData);
                }

                if (listData.length > 0){
                    ExportHelper.writeExcel(listData,"cauhoi",function (err,result) {
                        if(err){
                            Helper.ResponseFormat(res,false,{},Error.GetError("002","problem with data"));
                            Helper.ConsoleLog(err);
                            logger.error(err,logObj);
                            return;
                        }

                       
                        res.sendFile(appRoot + "/out_export/cauhoi.xlsx");
                    })
                }else{
                    Helper.ConsoleLog("Parse Data fail");
                    Helper.ResponseFormat(res,false,{});
                }

            },options)
        }catch(ex){
            Helper.ConsoleLog(ex);
            logger.error(ex,logObj);
            Helper.ResponseFormat(res,false,{},Error.GetError("003","Unknown error"))
        }
    },
    UpdateById : async function(req,res,next){
        try{
            var params = req.params;
            var data = req.body.one_health_msg;
            if (!params.id || !data)
                return Helper.successHandler(res,false,403,{},{ name : 'InvalidFormat' , status : 403 , message : 'Request invalid format'})

            var updated = await QuestionAnswerModel.Model.update({ _id : params.id },{ $set : data });
            if(!updated)
                return Helper.successHandler(res,false,500,{},{ name : 'ProblemData' , status : 500 , message : 'Problem with data' })

            Helper.successHandler(res,true,200,updated);  
        }catch(ex){
            console.error(ex);
            Helper.successHandler(res,false,500,{},{name : 'ProblemData' , status : 500 , message : 'Problem with data'})
        }
    }
}

async function CallAIConfirm(questionId){
    try{ 
        console.log("call AI confirm")
        console.log("call AI =",questionId)
        const router = AppConst.AI_CONFRIM;
        var question = await QuestionAnswerModel.Model.findOne({ _id : questionId });
        // command_id = 1 return speciality 
        var loginInfo = await GenTokenAI()
        console.log("loginInfo  ",loginInfo );
        if(!loginInfo){
            return false;
        }
       
        var dataReq = {
            command_id: 1,
            request_key: loginInfo.request_key,
            timestamp : loginInfo.timestamp,
            user_id : loginInfo.user_id,
            token : loginInfo.token,
            question_content: question.question,
            question_category : [],
            correct_specialty : question.speciality
        }

        if (question.suggest_speciality){
            question.suggest_speciality.forEach(item =>{
                dataReq.question_category.push({
                    rate : item.rate,
                    specialty : item._id
                })
            })
        }

        console.log("dataReq AI ",dataReq);
        var result = await Helper.RequestPromise({
            url : serverAI + router,
            method : 'POST',
            body:  dataReq,
            json: true
        })

        if (!result)
            return false;

        console.log(result);
        return result;
    }catch(ex){
        console.error(ex);
        return false;
    }
}

async function GenTokenAI(){
    try{
        
        const router =  AppConst.AI_LOGIN;
        // command_id = 1 return speciality 
        var dataReq = { 
            user_name: "admin", 
            password: "admin",
            request_key: "abcdehihdie"
        }

       
        var result = await Helper.RequestPromise({
            url : serverAI + router,
            method : 'POST',
            body:  dataReq,
            json: true
        })

        if (!result)
            return false;

        var secretKey = "";
        if (result.result == 1){
            secretKey= result.success.user_id + result.success.timestamp + result.request_key;
        }

       
        // console.log("token  ", result.success.token);
        secretKey = XORString(secretKey,result.success.token);
        //console.log("secretKey ", secretKey);
        data = {
            request_key: result.request_key,
            timestamp: (new Date).getTime(),
            user_id : result.success.user_id
        }
    
        var token = await TokenSecurity.JWTGenToken(secretKey.toString(),data,{ 
            algorithm : 'HS256',
            noTimestamp : true
        });
        
        return {
            token : token, 
            ...data
        }


    }catch(ex){
        console.error(ex);
        return false
    }
}

function XORString(s1, s2){
    var newStr = ""
    var forStr = s2;
    if (s1.length < s2.length)
        forStr = s1;
   
    for (var i =0 ;i < forStr.length ;i++){
        newStr += String.fromCharCode(s1[i].charCodeAt(0) ^ s2[i].charCodeAt(0));
    }

    

    return newStr
}

async function SendToAI(questionId){
    try{
        
        const router = AppConst.AI_SUGGEST_SEPECIALITY;
        var question = await QuestionAnswerModel.Model.findOne({ _id : questionId });
        // command_id = 1 return speciality 
        var loginInfo = await GenTokenAI()
        if(!loginInfo){
            return false;
        }
       
        var dataReq = {
            command_id: 1,
            request_key: loginInfo.request_key,
            timestamp : loginInfo.timestamp,
            user_id : loginInfo.user_id,
            token : loginInfo.token,
            question_content: question.question
        }

        var result = await Helper.RequestPromise({
            url : serverAI + router,
            method : 'POST',
            body:  dataReq,
            json: true
        })

        if (!result)
            return false;

        console.log(result);
        return result;
    }catch(ex){
        console.error(ex);
        return false;
    }
}




module.exports = QuestionAnswer;