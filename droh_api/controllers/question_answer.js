/**
 * Created by Admin on 3/20/2017.
 */
var mongoose = require('mongoose');
var Helper = require('../helper/helper');
var TokenSecurity = require('../helper/token_security');
var RequestUtil = require('../helper/request_util');
var Error = require('../helper/error');
var QuestionAnswerModel = require('../models/question_answer');
var UserModel = require('../models/user');
var SpecialityModel = require('../models/speciality')
var logger = require('../helper/logger');
var PushNotification = require("../helper/push_notification")
var FireBaseTokenModel = require("../models/firebase_token");
// Service
var QuestionAnswerService = require("../service/answer_question");
var FireBaseService = require('../service/firebase');
var AppConst = require('../contants');
var logController = {
    funcName: "",
    fileName: "question_answer",
    type: "Controller"
}
var Validator = require('../helper/validator');
var nconf = require('nconf');
nconf.argv()
    .env()
    .file({ file: appRoot + '/config/config.json' });
var logObj = "";
var serverAI = AppConst.SERVER_AI

var QuestionAnswer = {
    GetAll: function (req, res) {
        logController.funcName = "getAll";
        logObj = Helper.NewObjLogType(logController);
        logger.info("call get all!!!", logObj);
        Helper.ConsoleLog("getAll - Question-Answer  Controller", req.headers, req.body);
        try {
            var query = req.query;
            var page = req.query.page;
            var short_json = req.query.short_json;
            var answered = req.query.answered;
            var typeReq = req.query.type;
            var user = req.query.user;
            var options = {}

            if (typeReq) {
                options.type = typeReq;
            }

            if (page) {
                options.page = page;
            }

            if (short_json) {
                options.short_json = short_json;
            }

            if (answered) {
                options.answered = answered;
            }

            if (user) {
                options.user = user;
            }

            if (query) {
                if (query.status) {
                    options.status = query.status
                }

                if (query.replier) {
                    options.replier = query.replier
                }

                if (query.speciality) {
                    options.speciality = query.speciality;
                }

                if (query.search) {
                    options.search = query.search;
                }

                if (query.sender) {
                    options.sender = query.sender;
                }
            }

            QuestionAnswerModel.GetList(function (err, result) {
                //QuestionAnswerModel.GetAll(function (err,result) {
                if (err) {
                    Helper.ResponseFormat(res, false, {}, Error.GetError("002", "problem with data"));
                    return;
                }

                Helper.ResponseFormat(res, true, result);
            }, options)
        } catch (ex) {
            logger.error(ex, logObj);
            Helper.ResponseFormat(res, false, {}, Error.GetError("003", "Unknown error"))
        }
    },
    FindOneByID: function (req, res) {
        logController.funcName = "FindOneByID";
        logObj = Helper.NewObjLogType(logController);
        logger.info("call FindOneByID!!!", logObj);
        Helper.ConsoleLog("FindOneByID - Question-Answer Controller", req.headers, req.body);
        try {
            var short_json = req.query.short_json;
            var answered = req.query.answered;
            var user = req.query.user;
            var type = req.query.type;
            var owner = req.user;
            var options = {}

            if (type) {
                options.type = type;
            }
            if (short_json) {
                options.short_json = short_json;
            }

            if (answered) {
                options.answered = answered;
            }

            if (user) {
                options.user = user;
            }
            var id = req.param("id");
            var suggest = req.query.suggest;
            Helper.ConsoleLog(suggest)
            var isSuggest = false;
            if (suggest) {
                isSuggest = true;
            }
            if (!Validator.isMongoID(id)) {
                Helper.ResponseFormat(res, false, {}, Error.GetError("004", "ID invalid"))
                return;
            }

            QuestionAnswerModel.FindOneByIDV2(id, function (err, result) {
                //QuestionAnswerModel.FindOneByID(id,function (err,result) {
                if (err) {
                    Helper.ResponseFormat(res, false, {}, Error.GetError("002", "problem with data"));
                    return;
                }

                var responseData = result[0];

                if (owner.type == 2 && responseData.status == 3){
                    // Doctor
                    if (owner._id != responseData.replier._id){
                        responseData.question = "Câu hỏi đã được trả lời bởi bác sĩ khác"
                        responseData.answer =  "";
                        responseData.images = "";
                        return Helper.ResponseFormat(res, true, responseData);
                    }
                       
                } 
                if (responseData.sender._id != owner._id && owner.type != 2){
                    delete responseData.images;
                }
                // var responseData = result[0];
                if (result[0] && isSuggest && result[0].speciality) {
                    var option = {
                        speciality: result[0].speciality,
                        _id: {
                            $ne: id
                        }
                    }
                    QuestionAnswerModel.FindQuestionSuggest(option, function (err, result) {
                        if (err) {
                            Helper.ResponseFormat(res, false, {}, Error.GetError("002", "problem with data"));
                            return;
                        }



                        responseData["suggest"] = result
                        // responseData.suggest  = result
                        Helper.ConsoleLog("All Response");
                        Helper.ConsoleLog(responseData);
                        // Helper.ConsoleLog(responseData);
                        Helper.ResponseFormat(res, true, responseData);
                    })
                } else {
                    Helper.ConsoleLog(responseData);
                    Helper.ResponseFormat(res, true, responseData);
                }

            }, options)
        } catch (ex) {
            logger.error(ex, logObj);
            Helper.ResponseFormat(res, false, {}, Error.GetError("003", "Unknown error"))
        }
    },
    PutQuestion: function (req, res) {
        logController.funcName = "PutQuestion";
        logObj = Helper.NewObjLogType(logController);
        logger.info("call PutQuestion!!!", logObj);
        Helper.ConsoleLog("PutQuestion - Question-Answer  Controller", req.headers, req.body);
        try {
            var body = Helper.RequestFormatBody(req);
            var senderID = body.one_health_msg.senderID;
            var textQuestion = body.one_health_msg.question;

            if (!Validator.isMongoID(senderID)) {
                Helper.ResponseFormat(res, false, {}, Error.GetError("004", "ID invalid"))
                return;
            }

            if (Validator.isEmpty(textQuestion)) {
                Helper.ResponseFormat(res, false, {}, Error.GetError("Q001", "Question can not empty"));
                return;
            }

            UserModel.GetOneByID(senderID,async function (err, result) {
                if (err) {
                    Helper.ResponseFormat(res, false, {}, Error.GetError("002", "problem with data"));
                    return;
                }

                if (result.length == 0) {
                    Helper.ResponseFormat(res, false, {}, Error.GetError("004", "ID invalid"))
                    return;
                }

                // Check if sender is not patient
                if (result[0].type != 3) {
                    Helper.ResponseFormat(res, false, {}, Error.GetError("Q002", "Put question must by patient"))
                    return;
                }
                let questionAnswer = { sender: result[0]._id, question: textQuestion }

                let question = await QuestionAnswerModel.PutQuestionPromise(questionAnswer);
                if (question) { res.status(200).send({error:null,result:"true",one_health_msg:question })  }
                // Send to AI
                let updateSuggest = await SendToAI(question._id);
                if (updateSuggest && updateSuggest.result == 1){
                    var suggestQuesion =  updateSuggest.success.question_category;
                    if (suggestQuesion){
                        var suggestIds = []
                        suggestQuesion.forEach(item => {
                            suggestIds.push({
                                _id : item.specialty,
                                rate : item.rate
                            });
                        })
                        let updateInfo = { suggest_speciality : suggestIds };
                        // Auto distribute if > 80%
                        suggestQuesion.sort((a,b)=> { return b.rate - a.rate; })
                        if (suggestQuesion[0].rate > 0.8){
                            console.log("suggestQuesion[0] ",suggestQuesion[0]);
                            updateInfo.speciality = suggestQuesion[0].specialty;
                            updateInfo.ai_distributed = true;
                            updateInfo.status = 2 
                            updateInfo.modified_status_time = new Date()
                            try {
                                console.log("suggestQuesion updateInfo == ", updateInfo)
                                let update = await QuestionAnswerModel.Model.update({_id : question._id },{ $set : updateInfo })
                                if (update){
                                    let data = dataSendDoctor(question);
                                    let sendNotiBySpecicalityID = await FireBaseService.SendNotiBySpecicalityIDPromise(updateInfo.speciality, data);
                                    if (sendNotiBySpecicalityID) {
                                        if (sendNotiBySpecicalityID.lstResult && sendNotiBySpecicalityID.lstResult.length !== 0) { Helper.ConsoleLog("Send Noti By Specicality success: ", sendNotiBySpecicalityID.lstResult); }
                                        if (sendNotiBySpecicalityID.lstError && sendNotiBySpecicalityID.lstError.length !== 0) { Helper.ConsoleLog("Send Noti By Specicality fail: ", sendNotiBySpecicalityID.lstError); }
                                    }
                                    
                                    CallAIConfirm(question._id).then(suc =>{}).catch(ex => { console.error(ex) })
                                    return;
                                }
                            } catch (error) { return Helper.ConsoleLog(error); }
                        }else{
                            let update = await QuestionAnswerModel.Model.update({_id : question._id },{ $set : updateInfo });
                            if (update) { Helper.ConsoleLog("Update normal question successfull"); }
                            return;
                        }

                    }   
                }
            });
        } catch (ex) {
            logger.error(ex, logObj);
            Helper.ResponseFormat(res, false, {}, Error.GetError("003", "Unknown error"))
        }
    },
    DistributeQuestion: function (req, res) {
        logController.funcName = "DistributeQuestion";
        logObj = Helper.NewObjLogType(logController);
        logger.info("call DistributeQuestion!!!", logObj);
        Helper.ConsoleLog("DistributeQuestion - Question-Answer  Controller", req.headers, req.body);
        try {
            var body = Helper.RequestFormatBody(req);
            var question = body.one_health_msg.question;

            var id = req.param("id");
            question.id = id;
            var valid = Validator.ValidQuestion(question);
            if (!valid.status) {
                Helper.ResponseFormat(res, false, {}, valid.error);
                return;
            }

            QuestionAnswerModel.FindOneByID(id, function (err, result) {
                if (err) {
                    Helper.ResponseFormat(res, false, {}, Error.GetError("002", "problem with data"));
                    return;
                }

                if (result.length == 0) {
                    Helper.ResponseFormat(res, false, {}, Error.GetError("Q006", "Can not find question please check id"));
                    return;
                }

                var thisQuestion = result[0];
                // Check exist distributor
                UserModel.GetOneByID(question.distributor.id, function (err, result) {
                    if (err) {
                        Helper.ResponseFormat(res, false, {}, Error.GetError("002", "problem with data"));
                        return;
                    }

                    if (result.length == 0) {
                        Helper.ResponseFormat(res, false, {}, Error.GetError("U011", "User invalid please check id again"));
                        return;
                    }

                    if (result[0].type != 4) {
                        Helper.ResponseFormat(res, false, {}, Error.GetError("U013", "User is not staff can not modify status question"));
                        return;
                    }

                    var distributor = result[0]._id;
                    // check exsit speciality
                    if (question.status == 2) {
                        SpecialityModel.FindOneByID(question.speciality.id, function (err, result) {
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
                                distributor: distributor,
                                speciality: speciality,
                                status: question.status,
                                answer: ""
                            }
                            if (question.replier && question.replier.id) {
                                questionUpdate.replier = question.replier.id
                                UserModel.GetOneByID(question.replier.id, function (err, result) {
                                    if (err) {
                                        Helper.ResponseFormat(res, false, {}, Error.GetError("002", "problem with data"));
                                        return;
                                    }

                                    if (result.length == 0) {
                                        Helper.ResponseFormat(res, false, {}, Error.GetError("Q012", "replier is not existed"));
                                        return;
                                    }

                                    if (result[0].type == 1 || result[0].type == 3) {
                                        Helper.ResponseFormat(res, false, {}, Error.GetError("Q013", "replier must be doctor or staff."));
                                        return;
                                    }

                                    var replierType = result[0].type;
                                    QuestionAnswerModel.DistributeQuestion(questionUpdate, function (err, result) {
                                        if (err) {
                                            Helper.ResponseFormat(res, false, {}, Error.GetError("002", "problem with data"));
                                            return;
                                        }
                                        // Success change status of question
                                        Helper.ResponseFormat(res, true, result);
                                        // Send Noti to doctor
                                        // Push Notification
                                        if (replierType == 2) {
                                            FireBaseTokenModel.FindOneByUser(question.replier.id, function (err, result) {
                                                if (err || result.length == 0) {
                                                    return;
                                                }

                                                data = {
                                                    title: "Bạn nhận đươc một câu hỏi",
                                                    body: "Bạn nhận đươc một câu hỏi từ bệnh nhân"
                                                }
                                                if (notification_message) {
                                                    if (notification_message.receive_question) {
                                                        if (notification_message.receive_question.title) {
                                                            data.title = notification_message.receive_question.title;
                                                        }
                                                        if (notification_message.receive_question.body) {
                                                            data.body = notification_message.receive_question.body;
                                                        }
                                                    }
                                                }
                                                data.type = 10;
                                                data.extra = {
                                                    question: question.id
                                                };
                                                data.os = result[0].os;
                                                PushNotification.SendNotification(data, result[0].token, function (err, result) { })
                                            })
                                        }
                                    })
                                })
                            } else {
                                QuestionAnswerModel.DistributeQuestion(questionUpdate, function (err, result) {
                                    if (err) {
                                        Helper.ResponseFormat(res, false, {}, Error.GetError("002", "problem with data"));
                                        return;
                                    }

                                    data = {
                                        title: "Bạn nhận đươc một câu hỏi",
                                        body: "Bạn nhận đươc một câu hỏi từ bệnh nhân"
                                    }
                                    if (notification_message) {
                                        if (notification_message.receive_question) {
                                            if (notification_message.receive_question.title) {
                                                data.title = notification_message.receive_question.title;
                                            }
                                            if (notification_message.receive_question.body) {
                                                data.body = notification_message.receive_question.body;
                                            }
                                        }
                                    }
                                    data.type = 10;
                                    data.extra = {
                                        question: question.id
                                    };
                                    FireBaseService.SendNotiBySpecicalityID(speciality, data, function (err, result) {
                                        if (err) {
                                            Helper.ConsoleLog(err);
                                            return;
                                        }

                                        Helper.ConsoleLog("Send Noti By Specicality success");
                                    })
                                    Helper.ResponseFormat(res, true, result);
                                    // Success change status of question

                                })
                            }
                        })
                    } else if (question.status == 3) {
                        SpecialityModel.FindOneByID(question.speciality.id, function (err, result) {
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
                                distributor: distributor,
                                speciality: speciality,
                                status: question.status,
                                answer: ""
                            }

                            if (question.answer && question.answer != '') {
                                questionUpdate.answer = question.answer;
                                questionUpdate.answer_time = Helper.GetCurrentDate()
                            }

                            if (!question.replier || !question.replier.id) {
                                Helper.ResponseFormat(res, false, {}, Error.GetError("Q007", "Replier id invalid"));
                                return;
                            }

                            questionUpdate.replier = question.replier.id
                            UserModel.GetOneByID(question.replier.id, function (err, result) {
                                if (err) {
                                    Helper.ResponseFormat(res, false, {}, Error.GetError("002", "problem with data"));
                                    return;
                                }

                                if (result.length == 0) {
                                    Helper.ResponseFormat(res, false, {}, Error.GetError("Q012", "replier is not existed"));
                                    return;
                                }

                                if (result[0].type == 1 || result[0].type == 3) {
                                    Helper.ResponseFormat(res, false, {}, Error.GetError("Q013", "replier must be doctor or staff."));
                                    return;
                                }

                                var replierType = result[0].type;
                                QuestionAnswerModel.DistributeQuestion(questionUpdate, function (err, result) {
                                    if (err) {
                                        Helper.ResponseFormat(res, false, {}, Error.GetError("002", "problem with data"));
                                        return;
                                    }
                                    // Success change status of question
                                    Helper.ResponseFormat(res, true, result);
                                    // Send Noti to doctor
                                    // Push Notification
                                    FireBaseTokenModel.FindOneByUser(thisQuestion.sender._id, function (err, result) {
                                        if (err || result.length == 0) {
                                            return;
                                        }

                                        data = {
                                            title: "Bạn nhận đươc một câu trả lời",
                                            body: "Bạn nhận đươc một câu trả lời từ "
                                        }

                                        if (nconf.get("notification_message")) {
                                            var notification_message = nconf.get("notification_message")
                                            if (notification_message.receive_answer_staff) {
                                                if (notification_message.receive_answer_staff.title) {
                                                    data.title = notification_message.receive_answer_staff.title;
                                                }
                                                if (notification_message.receive_answer_staff.body) {
                                                    data.body = notification_message.receive_answer_staff.body;
                                                    if (data.body) {
                                                        data.body = data.body.replace("@name@", result[0].user.first_name + ' ' + result[0].last_name)
                                                    }
                                                }
                                            }
                                        }
                                        data.type = 11;
                                        data.extra = {
                                            question: question.id
                                        };
                                        data.os = result[0].os;
                                        PushNotification.SendNotification(data, result[0].token, function (err, result) { })
                                    })
                                })
                            })

                        })
                    } else {
                        // if status not 2 - then speciality null

                        var questionUpdate = {
                            id: question.id,
                            distributor: distributor,
                            speciality: null,
                            status: question.status
                        }

                        QuestionAnswerModel.DistributeQuestion(questionUpdate, function (err, result) {
                            if (err) {
                                Helper.ResponseFormat(res, false, {}, Error.GetError("002", "problem with data"));
                                return;
                            }
                            // Success change status of question
                            Helper.ResponseFormat(res, true, result);
                        })
                    }

                });

            })
        } catch (ex) {
            logger.error(ex, logObj);
            Helper.ResponseFormat(res, false, {}, Error.GetError("003", "Unknown error"))
        }
    },
    ReplyQuestion: function (req, res) {
        logController.funcName = "ReplyQuestion";
        logObj = Helper.NewObjLogType(logController);
        logger.info("call ReplyQuestion!!!", logObj);
        Helper.ConsoleLog("ReplyQuestion - Question-Answer  Controller", req.headers, req.body);
        try {
            var body = Helper.RequestFormatBody(req)
            var question = body.one_health_msg.question;
            var id = req.param("id");
            question.id = id;
            var valid = Validator.ValidForReplyQuestion(question);
            if (!valid.status) {
                Helper.ResponseFormat(res, false, {}, valid.error);
                return;
            }

            //Check exist question
            QuestionAnswerModel.FindOneByID(id, function (err, result) {
                if (err) {
                    Helper.ResponseFormat(res, false, {}, Error.GetError("002", "problem with data"));
                    return;
                }

                if (result.length == 0) {
                    Helper.ResponseFormat(res, false, {}, Error.GetError("Q006", "Can not find question please check id"));
                    return;
                }
                var patientId = result[0].sender;
                // Check Replier exist
                UserModel.GetOneByID(question.replier.id, function (err, result) {
                    if (err) {
                        Helper.ResponseFormat(res, false, {}, Error.GetError("002", "problem with data"));
                        return;
                    }

                    if (result.length == 0) {
                        Helper.ResponseFormat(res, false, {}, Error.GetError("Q007", "Replier id invalid"));
                        return;
                    }

                    // check if doctor or staff then answer
                    if (result[0].type != 2 && result[0].type != 4) {
                        Helper.ResponseFormat(res, false, {}, Error.GetError("U014", "User is not doctor or staff can not modify status question"));
                        return;
                    }
                    question.replier = result[0]._id;
                    // if true
                    QuestionAnswerModel.ReplyQuestion(question, function (err, result) {
                        if (err) {
                            Helper.ResponseFormat(res, false, {}, Error.GetError("002", "problem with data"));
                            return;
                        }

                        Helper.ResponseFormat(res, true, result);
                        FireBaseTokenModel.FindOneByUser(patientId, function (err, result) {
                            if (err || result.length == 0) {
                                return;
                            }

                            data = {
                                title: "Bạn nhận đươc một câu trả lời.",
                                body: "Bạn nhân được một câu trả lời từ bác sĩ."
                            }

                            if (nconf.get("notification_message")) {
                                var notification_message = nconf.get("notification_message")
                                if (notification_message.receive_answer) {
                                    if (notification_message.receive_answer.title) {
                                        data.title = notification_message.receive_answer.title;
                                    }
                                    if (notification_message.receive_answer.body) {
                                        data.body = notification_message.receive_answer.body;
                                    }
                                }
                            }
                            data.type = 11;
                            data.extra = {
                                question: question.id
                            };
                            data.os = result[0].os;
                            PushNotification.SendNotification(data, result[0].token, function (err, result) { })
                        })
                    })
                })
            })

        } catch (ex) {
            logger.error(ex, logObj);
            Helper.ResponseFormat(res, false, {}, Error.GetError("003", "Unknown error"))
        }
    },
    FindQuestionByOption: function (req, res) {
        logController.funcName = "FindQuestionByOption";
        logObj = Helper.NewObjLogType(logController);
        logger.info("call FindQuestionByOption!!!", logObj);
        Helper.ConsoleLog("FindQuestionByOption - Question-Answer  Controller", req.headers, req.body);
        try {
            var query = req.query;
            var page = req.query.page;
            var answered = req.query.answered;
            var typeReq = req.query.type;
            var user = req.query.user;
            var conditionObj = {};
            var options = {}
            var owner = req.user;

            if (typeReq) {
                options.type = typeReq;
            }

            if (page) {
                options.page = page;
            }

            if (answered) {
                options.answered = answered;
                conditionObj["status"] = 3;
            }

            if (user) {
                options.user = user;
            }

            if (query) {
                if (query.status) {
                    options.status = query.status
                }

                if (query.replier) {
                    options.replier = query.replier
                }

                if (query.speciality) {
                    options.speciality = query.speciality;
                }

                if (query.search) {
                    options.search = query.search;
                }

                if (query.sender) {
                    options.sender = query.sender;
                }

                if (query.sort_field) {
                    options.sort = query.sort_field;
                }

            }

            var body = Helper.RequestFormatBody(req);
            var search_option = body.one_health_msg.search_option;
            // valid

            var valid = Validator.ValidSearchQuestion(search_option);
            if (!valid.status) {
                Helper.ResponseFormat(res, false, {}, valid.error);
                return;
            }

            if (search_option.distributor && search_option.distributor.id) {
                //conditionObj.speciality = search_option.speciality.id;
                conditionObj["distributor._id"] = mongoose.Types.ObjectId(search_option.distributor.id);
            }

            if (search_option.sender && search_option.sender.id) {
                //conditionObj.speciality = search_option.speciality.id;
                conditionObj["sender._id"] = mongoose.Types.ObjectId(search_option.sender.id);
            }

            if (search_option.replier) {
                //conditionObj.replier = search_option.doctor.id;
                conditionObj["replier._id"] = mongoose.Types.ObjectId(search_option.replier);
            }

            if (search_option.speciality && search_option.speciality.id) {
                //conditionObj.speciality = search_option.speciality.id;
                conditionObj["replier.doctor_profile.specialities._id"] = mongoose.Types.ObjectId(search_option.speciality.id);
            }

            if (search_option.status) {
                conditionObj.status = search_option.status;
            }

            if (search_option.patient && search_option.patient.id) {
                //conditionObj.sender = search_option.patient.id;
                conditionObj["sender._id"] = mongoose.Types.ObjectId(search_option.patient.id);
            }

            if (search_option.staff && search_option.staff.id) {
                //conditionObj.distributor = search_option.staff.id;
                conditionObj["distributor._id"] = mongoose.Types.ObjectId(search_option.staff.id);
            }

            if (search_option.question) {
                //var regex = new RegExp(search_option.question,'i');
                //conditionObj.question =  { $regex : regex }

                options.search = search_option.question
            }

            if (search_option.answer) {
                //var regex = new RegExp(search_option.answer,'i');
                //conditionObj.answer =  { $regex : regex }
                options.search = search_option.answer
            }

            if (search_option.search) {
                options.search = search_option.search
            }

            if (options.speciality) {
                conditionObj["speciality"] = mongoose.Types.ObjectId(options.speciality);
            }

            if (owner.type == 3){
                conditionObj.private = { $ne : true  }
            }
            
            if (search_option.patient && owner && search_option.patient.id.toString() == owner._id.toString()){
                delete  conditionObj.private;
            }

            if (search_option.doctor && search_option.doctor.id) {
                //conditionObj.replier = search_option.doctor.id;
                UserModel.GetOneByID(search_option.doctor.id, function (err, result) {
                    if (err) {
                        Helper.ResponseFormat(res, false, {}, Error.GetError("002", "problem with data"));
                        return;
                    }

                    if (result.length == 0) {
                        Helper.ResponseFormat(res, false, {}, Error.GetError("004", "ID invalid"))
                        return;
                    }

                    var specialities = [];
                    var doctorInfo = result[0];
                    if (doctorInfo.doctor_profile && doctorInfo.doctor_profile.specialities) {
                        for (var i = 0; i < doctorInfo.doctor_profile.specialities.length; i++) {
                            var speciality = doctorInfo.doctor_profile.specialities[i];
                            specialities.push(speciality._id)
                        }
                    }


                    if (options.speciality) {
                        specialities = [mongoose.Types.ObjectId(options.speciality)]
                    }
                    conditionObj["speciality"] = { $in: specialities }
                    conditionObj["$or"] = [
                        {
                            'replier._id': mongoose.Types.ObjectId(search_option.doctor.id)
                        },
                        {
                            'replier._id': { $eq: null }
                        },
                    ]

                    

                    Helper.ConsoleLog(conditionObj);
                    QuestionAnswerModel.FindQuestionByOptionV2(conditionObj, function (err, result) {
                        //QuestionAnswerModel.FindQuestionByOption(conditionObj,function (err,result) {
                        if (err) {
                            Helper.ResponseFormat(res, false, {}, Error.GetError("002", "problem with data"));
                            return;
                        }

                        Helper.ResponseFormat(res, true, result);
                    }, options)
                })
            } else {
                Helper.ConsoleLog(conditionObj);
                QuestionAnswerModel.FindQuestionByOptionV2(conditionObj, function (err, result) {
                    //QuestionAnswerModel.FindQuestionByOption(conditionObj,function (err,result) {
                    if (err) {
                        Helper.ResponseFormat(res, false, {}, Error.GetError("002", "problem with data"));
                        return;
                    }

                    Helper.ResponseFormat(res, true, result);
                }, options)
            }


        } catch (ex) {
            Helper.ConsoleLog(ex);
            logger.error(ex, logObj);
            Helper.ResponseFormat(res, false, {}, Error.GetError("003", "Unknown error"))
        }
    },
    GetPageCountByOption: function (req, res) {
        logController.funcName = "GetPageCountByOption";
        logObj = Helper.NewObjLogType(logController);
        logger.info("call GetPageCountByOption!!!", logObj);
        Helper.ConsoleLog("GetPageCountByOption - Question Answer Controller", req.headers, req.body);
        try {
            var body = Helper.RequestFormatBody(req);
            var search = body.one_health_msg.search;
            var conditionObj = {};
            if (search.doctor && search.doctor.id) {
                conditionObj.replier = search.doctor.id;
            }

            if (search.speciality && search.speciality.id) {
                conditionObj.speciality = search.speciality.id;
            }

            if (search.status) {
                conditionObj.status = search.status;
            }

            if (search.patient && search.patient.id) {
                conditionObj.sender = search.patient.id;
            }

            if (search.staff && search.staff.id) {
                conditionObj.distributor = search.staff.id;
            }
            if (search.question) {
                var regex = new RegExp(search.question, 'i');
                conditionObj.question = { $regex: regex }
            }

            if (search.answer) {
                var regex = new RegExp(search.answer, 'i');
                conditionObj.answer = { $regex: regex }
            }

            if (search.question) {
                //var regex = new RegExp(search_option.question,'i');
                //conditionObj.question =  { $regex : regex }

                conditionObj.$text = {
                    $search: search.question
                }
            }

            if (search.answer) {
                //var regex = new RegExp(search_option.answer,'i');
                //conditionObj.answer =  { $regex : regex }
                conditionObj.$text = {
                    $search: search.answer
                }
            }

            QuestionAnswerModel.GetPageByOption(conditionObj, function (err, result) {
                if (err) {
                    Helper.ResponseFormat(res, false, {}, Error.GetError("002", "problem with data"))
                    return;
                }

                Helper.ResponseFormat(res, true, result);
            })
        } catch (ex) {
            Helper.ConsoleLog(ex);
            logger.error(ex, logObj);
            Helper.ResponseFormat(res, false, {}, Error.GetError("003", "Unknown error"))
        }
    },
    StatQuestionByDayMonthYear: function (req, res) {
        logController.funcName = "StatQuestionByDayMonthYear";
        logObj = Helper.NewObjLogType(logController);
        logger.info("call StatQuestionByDayMonthYear!!!", logObj);
        try {
            var query = req.query;
            if (!query) {
                Helper.ResponseFormat(res, false, {}, Error.GetError("001", "Request invalid format"))
                return;
            }

            var day = null;
            var month = null;
            var year = null;
            var type = null;
            if (query.day) {
                day = query.day;
            }

            if (query.month) {
                month = query.month;
            }

            if (query.year) {
                year = query.year;
            }

            if (query.type) {
                type = query.type;
            }
            QuestionAnswerService.StatQuestionByDayMonthYear(type, day, month, year, function (err, result, app_err) {
                if (err) {
                    Helper.ResponseFormat(res, false, {}, Error.GetError("002", "problem with data"));
                    return;
                }

                if (app_err) {
                    Helper.ResponseFormat(res, false, {}, app_err);
                    return;
                }

                Helper.ResponseFormat(res, true, result)
            })
        } catch (ex) {
            Helper.ConsoleLog(ex);
            logger.error(ex, logObj);
            Helper.ResponseFormat(res, false, {}, Error.GetError("003", "Unknown error"))
        }
    },
    SearchText: function (req, res) {
        logController.funcName = "StatQuestionByDayMonthYear";
        logObj = Helper.NewObjLogType(logController);
        logger.info("call StatQuestionByDayMonthYear!!!", logObj);
        try {
            var body = Helper.RequestFormatBody(req);
            var data = body.one_health_msg;
            var options = {}
            if (!data || !data.search) {
                Helper.ResponseFormat(res, false, {}, Error.GetError("001", "Request invalid format"))
                return;
            }

            QuestionAnswerModel.SearchText(data.search, function (err, result) {
                if (err) {
                    Helper.ResponseFormat(res, false, {}, Error.GetError("002", "problem with data"));
                    return;
                }

                Helper.ResponseFormat(res, true, result)
            }, options)
        } catch (ex) {
            Helper.ConsoleLog(ex);
            logger.error(ex, logObj);
            Helper.ResponseFormat(res, false, {}, Error.GetError("003", "Unknown error"))
        }
    },
    GET_BY_REPLIER: async function (req, res, next) {
        try {
            var params = req.params;
            var query = req.query;
            if (!params.userid)
                return Helper.successHandler(res, false, 422, {}, { name: 'InvalidFormat', status: 422, message: 'Request invalid format' })
            var condition = { replier: mongoose.Types.ObjectId(params.userid), status: 3 }
            query = RequestUtil.LIST_DEFAULT_PARAMS(req)
            if(query.sender)
                condition.sender  = mongoose.Types.ObjectId(query.sender)
            console.log(query);
            var questions = await QuestionAnswerModel.Model.aggregate()
                .match(condition)
                .lookup({
                    from: "users",
                    localField: "sender",
                    foreignField: '_id',
                    as: 'sender'
                })
                .unwind({ path: '$sender', preserveNullAndEmptyArrays: true })
                .sort({ question_time: -1 })
                .skip(query.offset)
                .limit(query.limit)
                .project({
                    'question': 1,
                    'question_time': 1,
                    'answer_time': 1,
                    'status': 1,
                    'sender.sex': 1,
                    'sender.birthday': 1
                })

            var count = await QuestionAnswerModel.Model.count(condition);

            Helper.successHandler(res, true, 200, { list: questions, count: count });
        } catch (ex) {
            console.log(ex);
            Helper.successHandler(res, false, 500, {}, { name: 'ProblemData', status: 500, message: 'Problem with data' })
        }
    },
    SendToAI : SendToAI,
    CallAIConfirm : CallAIConfirm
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

function dataSendDoctor(question) {
    let data = { title: "Bạn nhận đươc một câu hỏi", body: "Bạn nhận đươc một câu hỏi từ bệnh nhân" };
    let notification_message = nconf.get("notification_message");
    if (notification_message) {
        if (notification_message.receive_question) {
            if (notification_message.receive_question.title) {
                data.title = notification_message.receive_question.title;
            }
            if (notification_message.receive_question.body) {
                data.body = notification_message.receive_question.body;
            }
        }
    }
    data.type = 10;
    data.extra = { question : question.id };
    return data;
}

module.exports = QuestionAnswer;