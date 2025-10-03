/**
 * Created by Admin on 3/20/2017.
 */
var Helper = require('../helper/helper');
var logger = require('../helper/logger');
var logModel = {
    funcName: "",
    fileName: "question_answer",
    type: "model"
}
var logObj = "";
var mongoose = require('mongoose');
var Schema = mongoose.Schema;

var userSchema = new Schema({
    id: Schema.Types.ObjectId,
    first_name: String,
    last_name: String
}, { _id: false });

var imageSchema = new Schema({
    id: Schema.Types.ObjectId,
    type: Number,
    url: String
}, { _id: false })
var QuestionAnswerSchema = new Schema({
    question: {
        type: String,
        required: true
    },
    question_time: { type: Date, default: Helper.GetCurrentDate() },
    sender: {
        type: Schema.Types.ObjectId,
        ref: "User"
    },
    distributor: {
        type: Schema.Types.ObjectId,
        ref: "User"
    },
    replier: {
        type: Schema.Types.ObjectId,
        ref: "User"
    },
    status: {
        type: Number,
        required: true
    },
    speciality: {
        type: Schema.Types.ObjectId,
        ref: "Speciality"
    },
    answer: { type: String },
    answer_time: { type: Date, default: Helper.GetCurrentDate() },
    modified_status_time: { type: Date, default: Helper.GetCurrentDate() },
    images: [{
        type: Schema.Types.ObjectId,
        ref: "image"
    }],
    likes: Number,
    people_like: [{
        type: Schema.Types.ObjectId,
        ref: "User"
    }],
    deleted: {
        type: Number
    },
}, { versionKey: false });
// Map to model
//var AnswerQuestionModel = mongoose.model("Question_Answer", QuestionAnswerSchema, "question_answer");
try{
    var AnswerQuestionModel  = require('../schema')['question_answer']
}catch(ex){
    console.log(ex);
}
// other model
var UserModel = require("./user");
var ImageModel = require("./image");
var SpecialityModel = require('./speciality');
var likeHisModel = require('./like_his');
//
var nconf = require('nconf');
// load config
nconf.argv()
    .env()
    .file({ file: appRoot + '/config/config.json' });


var limit = 25;
if (nconf.get('paging_option')) {
    var paging_option = nconf.get('paging_option');
    if (paging_option.limit) {
        limit = paging_option.limit
    }
}


var imageConf = nconf.get('image');
var separateFolder = "\\";
if (nconf.get('separateFolder')) {
    separateFolder = nconf.get('separateFolder')
}
var url = "localhost/";
var physical_path = "C:" + separateFolder + "inetpub" + separateFolder + "wwwroot" + separateFolder;

if (imageConf) {
    if (imageConf.url) {
        url = imageConf.url;
    }

    if (imageConf.physical_path) {
        physical_path = imageConf.physical_path
    }
}

var AnswerQuestion = {
    Model : AnswerQuestionModel,
    GetAll: function (callback, options) {
        logModel.funcName = "getAll";
        logObj = Helper.NewObjLogType(logModel);
        logger.info("call get all!!!", logObj);
        try {
            var page = null;
            var shortJson = false;
            var isAnswered = false;
            var offset = 0;
            var user = null;
            var isPatient = false;
            var condition = { deleted: { $ne: 1 } };
            var showAll = false;
            var limitRecord = limit;
            if (options) {
                if (options.page && options.page > 1) {
                    page = options.page;
                    offset = (page - 1) * limit
                }

                if (options.type && options.type.toString().toLowerCase() == "patient") {
                    isPatient = true;
                }

                if (options.answered) {
                    isAnswered = true;
                }

                if (options.user) {
                    user = options.user;
                }

                if (options.status) {
                    condition.status = parseInt(options.status);
                }

                if (options.limit){
                    limitRecord = options.limit;
                }

                if (options.from) {
                    if (!condition["$and"]) {
                        condition["$and"] = [];
                    }

                    condition["$and"].push({
                        'question_time': { $gte: options.from }
                    })
                }

                if (options.to) {
                    if (!condition["$and"]) {
                        condition["$and"] = [];
                    }

                    condition["$and"].push({
                        'question_time': { $lte: options.to }
                    })
                }

                if (options.search) {
                    condition["$text"] = { $search: options.search }
                }

                if (options.showAll) {
                    limit = null;
                    offset = null;
                }

                if(options.userIds){         
                    if(!condition["$or"]) 
                        condition["$or"] = []              
                    condition["$or"].push({ sender : { $in : options.userIds } })
                    condition["$or"].push({ replier : { $in : options.userIds } })
                }
                
                if (options.doctor) {
                    condition["replier"] = mongoose.Types.ObjectId(options.doctor);
                }
            }
            var query = AnswerQuestionModel.find(condition)
            if (isAnswered) {
                condition.status = 3;
                query = AnswerQuestionModel.find({ status: 3, deleted: { $ne: 1 } })
            }

            query.limit(limitRecord ).skip(offset);
            query.sort({ modified_time : -1 })
           
            var sender_field = ["username", "last_name", "first_name", "sex", "birthday" ,"province" , "ward" , "district" , "address" ];
            var replier_field = ["username", "last_name", "first_name", "sex", "birthday"];
            var distributor_feild = ["username", "last_name", "first_name", "sex", "birthday"];
            if (isPatient) {
                sender_field = ["sex", "birthday"];
                distributor_feild = ["sex", "birthday"];
            }

            replier_field.push("avatar");

            query.populate([
                { path: "speciality", select: ["name"] },
                { path: "sender", select: sender_field },
                {
                    path: "replier", populate: {
                        path: 'avatar',
                        model: 'image'
                    }, select: replier_field
                },
                { path: "distributor", select: distributor_feild },
                { path: "images", select: ["url"] }
            ])
            query.exec(function (err, result) {
                if (err) {
                    logger.error(err, logObj);
                    Helper.HandleError("getAll", err, "Model - Answer_Question", false);
                    callback(err, null);
                    return;
                }

                result = JSON.parse(JSON.stringify(result))

                for (var i = 0; i < result.length; i++) {
                    if (user) {
                        if (result[i].people_like.indexOf(user) > -1) {
                            result[i].liked = 1;
                        }
                    }

                    if (!options.showAll) {
                        var sublen = 100
                        if (result[i].question.length < 100) {
                            sublen = result[i].question.length
                        }
                        result[i].question = result[i].question.substring(0, sublen);
                    }
                    if (result[i].images) {
                        for (var j = 0; j < result[i].images.length; j++) {
                            result[i].images[j].url = url + result[i].images[j].url;
                            result[i].images[j].physical_path = physical_path + result[i].images[j].physical_path;
                        }
                    }

                    if (result[i].sender && result[i].sender.avatar) {
                        result[i].sender.avatar.url = url + result[i].sender.avatar.url;
                        result[i].sender.physical_path = physical_path + result[i].sender.physical_path;
                    }

                    if (result[i].distributor && result[i].distributor.avatar) {
                        result[i].distributor.avatar.url = url + result[i].distributor.avatar.url;
                        result[i].distributor.physical_path = physical_path + result[i].distributor.physical_path;
                    }

                    if (result[i].replier && result[i].replier.avatar) {
                        result[i].replier.avatar.url = url + result[i].replier.avatar.url;
                        result[i].replier.physical_path = physical_path + result[i].replier.physical_path;
                    }
                }
                if (options.exportType) {
                    callback(null, result, options.exportType);    
                }else{
                    callback(null, result);
                }
                
            })
        } catch (ex) {
            console.log(ex);
            callback(ex, null);
            logger.error(ex, logObj);
        }
    },
    FindOneByID: function (id, callback, options) {
        logModel.funcName = "FindOneByID";
        logObj = Helper.NewObjLogType(logModel);
        logger.info("call FindOneByID!!!", logObj);
        try {

            var user = null;
            var isPatient = null;
            var show_type_user = false
            if (options) {
                if (options.user) {
                    user = options.user;
                }

                if (options.type && options.type.toString().toLowerCase() == "patient") {
                    isPatient = true;
                }

                if (options.show_type_user) {
                    show_type_user = true
                }
            }
            var sender_field = ["username", "last_name", "first_name", "sex", "birthday"];
            var replier_field = ["username", "last_name", "first_name", "sex", "birthday", "likes"];
            var distributor_feild = ["username", "last_name", "first_name", "sex", "birthday"];

            if (isPatient) {
                sender_field = ["sex", "birthday"];
                distributor_feild = ["sex", "birthday"];
            }

            if (show_type_user) {
                replier_field.push("type");
                sender_field.push("type");
                distributor_feild.push("type");
            }

            sender_field.push("avatar");
            replier_field.push("avatar");
            distributor_feild.push("avatar");
            var query = AnswerQuestionModel.find({ _id: id });
            query.populate([
                { path: "speciality", select: ["name"] },
                {
                    path: "sender", populate: {
                        path: 'avatar',
                        model: 'image'
                    }, select: sender_field
                },
                {
                    path: "replier", populate: {
                        path: 'avatar',
                        model: 'image'
                    }, select: replier_field
                },
                {
                    path: "distributor", populate: {
                        path: 'avatar',
                        model: 'image'
                    }, select: distributor_feild
                },
                { path: "images", select: ["url"] }
            ]).exec(function (err, result) {
                if (err) {
                    logger.error(err, logObj);
                    Helper.HandleError("FindOneByID", err, "Model - Answer_Question", false);
                    callback(err, null);
                    return;
                }


                for (var i = 0; i < result.length; i++) {
                    if (user) {
                        Helper.ConsoleLog(user);
                        Helper.ConsoleLog(result[i].people_like)
                        Helper.ConsoleLog(result[i].people_like.indexOf(user))
                        if (result[i].people_like.indexOf(user) > -1) {
                            result[i] = result[i].toJSON();
                            result[i].liked = 1;
                        }
                    }

                    if (result[i].images) {
                        for (var j = 0; j < result[i].images.length; j++) {
                            result[i].images[j].url = url + result[i].images[j].url;
                            result[i].images[j].physical_path = physical_path + result[i].images[j].physical_path;
                        }
                    }

                    if (result[i].sender && result[i].sender.avatar) {
                        result[i].sender.avatar.url = url + result[i].sender.avatar.url;
                        result[i].sender.physical_path = physical_path + result[i].sender.physical_path;
                    }

                    if (result[i].distributor && result[i].distributor.avatar) {
                        result[i].distributor.avatar.url = url + result[i].distributor.avatar.url;
                        result[i].distributor.physical_path = physical_path + result[i].distributor.physical_path;
                    }

                    if (result[i].replier && result[i].replier.avatar) {
                        result[i].replier.avatar.url = url + result[i].replier.avatar.url;
                        result[i].replier.physical_path = physical_path + result[i].replier.physical_path;
                    }


                }
                callback(null, result);
            })
        } catch (ex) {
            callback(ex, null);
            logger.error(ex, logObj);
        }
    },
    PutQuestion: function (question, callback) {
        logModel.funcName = "PutQuestion";
        logObj = Helper.NewObjLogType(logModel);
        logger.info("call PutQuestion!!!", logObj);
        try {
            var currnentDate = Helper.GetCurrentDate();
            // 1 not yet answer , 2 distributed, 3 replied
            question.status = 1;
            question.question_time = currnentDate;
            question.modified_status_time = currnentDate;
            AnswerQuestionModel.create(question, function (err, result) {
                if (err) {
                    logger.error(err, logObj);
                    Helper.HandleError("PutQuestion", err, "Model - Answer_Question", false);
                    callback(err, null);
                    return;
                }

                callback(null, result);
            });
        } catch (ex) {
            callback(ex, null);
            logger.error(ex, logObj);
        }
    },
    DistributeQuestion: function (question, callback) {
        logModel.funcName = "DistributeQuestion";
        logObj = Helper.NewObjLogType(logModel);
        logger.info("call DistributeQuestion!!!", logObj);
        try {
            var currentTime = Helper.GetCurrentDate();
            //question.status = 2;// distributed
            question.modified_status_time = currentTime;
            var updateInfo = {
                status: question.status,
                modified_status_time: question.modified_status_time,
                distributor: question.distributor,
                speciality: question.speciality,
                private : question.private
            }

            if (question.answer) {
                updateInfo.answer = question.answer;
                updateInfo.answer_time = Helper.GetCurrentDate();
            }
            if (question.replier) {
                updateInfo.replier = question.replier;
            }

            if (question.status == 4){
                updateInfo.reason = question.reason
            }

            console.log("test Update", updateInfo)


            AnswerQuestionModel.update({ _id: question.id },
                {
                    $set: updateInfo
                }, function (err, result) {
                    if (err) {
                        logger.error(err, logObj);
                        Helper.HandleError("DistributeQuestion", err, "Model - Answer_Question", false);
                        callback(err, null);
                        return;
                    }

                    callback(null, result);
                })
        } catch (ex) {
            callback(ex, null);
            logger.error(ex, logObj);
        }
    },
    ReplyQuestion: function (question, callback) {
        logModel.funcName = "ReplyQuestion";
        logObj = Helper.NewObjLogType(logModel);
        logger.info("call ReplyQuestion!!!", logObj);
        try {
            var currentTime = Helper.GetCurrentDate();
            question.status = 3;//doctor reply question
            question.modified_status_time = currentTime;
            question.answer_time = currentTime;
            AnswerQuestionModel.update({ _id: question.id },
                {
                    $set: {
                        status: question.status,
                        modified_status_time: question.modified_status_time,
                        replier: question.replier,
                        answer: question.answer,
                        answer_time: question.answer_time
                    }
                }, function (err, result) {
                    if (err) {
                        logger.error(err, logObj);
                        Helper.HandleError("ReplyQuestion", err, "Model - Answer_Question", false);
                        callback(err, null);
                        return;
                    }

                    callback(null, result);
                })
        } catch (ex) {
            callback(ex, null);
            logger.error(ex, logObj);
        }
    },
    UpdateQuestionByID: function (id, question, callback) {
        logModel.funcName = "UpdateQuestionByID";
        logObj = Helper.NewObjLogType(logModel);
        logger.info("call UpdateQuestionByID!!!", logObj);
        try {
            AnswerQuestionModel.update({ _id: id }, { $set: question }, function (err, result) {
                if (err) {
                    logger.error(err, logObj);
                    Helper.HandleError("UpdateQuestionByID", err, "Model - Answer_Question", false);
                    callback(err, null);
                    return;
                }

                callback(null, result);
            })
        } catch (ex) {
            callback(ex, null);
            logger.error(ex, logObj);
        }
    },
    FindQuestionByOption: function (condition, callback, options) {
        logModel.funcName = "FindQuestionByOption";
        logObj = Helper.NewObjLogType(logModel);
        logger.info("call FindQuestionByOption!!!", logObj);
        try {
            var page = null;
            var shortJson = false;
            var isAnswered = false;
            var offset = 0;
            var user = null;
            var isPatient = false;
            if (options) {
                if (options.page && options.page > 1) {
                    page = options.page;
                    offset = (page - 1) * limit
                }

                if (options.type && options.type.toString().toLowerCase() == "patient") {
                    isPatient = true;
                }

                if (options.answered) {
                    isAnswered = true;
                }

                if (options.user) {
                    user = options.user;
                }
            }

            condition.deleted = { $ne: 1 }
            var sender_field = ["username", "last_name", "first_name", "sex", "birthday"];
            var replier_field = ["username", "last_name", "first_name", "sex", "birthday"];
            var distributor_feild = ["username", "last_name", "first_name", "sex", "birthday"];
            if (isPatient) {
                sender_field = ["sex", "birthday"];
                distributor_feild = ["sex", "birthday"];
            }

            replier_field.push("avatar");
            var query = AnswerQuestionModel.find(condition)

            query.limit(limit).skip(offset)

            query.sort({ modified_status_time: 'desc' })

            query.populate([
                { path: "speciality", select: ["name"] },
                { path: "sender", select: sender_field },
                {
                    path: "replier", populate: {
                        path: 'avatar',
                        model: 'image'
                    }, select: replier_field
                },
                { path: "distributor", select: distributor_feild },
                { path: "images", select: ["url"] }
            ])

            query.exec(function (err, result) {
                if (err) {
                    logger.error(err, logObj);
                    Helper.HandleError("FindQuestionByOption", err, "Model - Answer_Question", false);
                    callback(err, null);
                    return;
                }

                for (var i = 0; i < result.length; i++) {
                    var sublen = 100
                    if (result[i].question.length < 100) {
                        sublen = result[i].question.length
                    }

                    if (result[i].images) {
                        for (var j = 0; j < result[i].images.length; j++) {
                            result[i].images[j].url = url + result[i].images[j].url;
                            result[i].images[j].physical_path = physical_path + result[i].images[j].physical_path;
                        }
                    }

                    if (result[i].sender && result[i].sender.avatar) {
                        result[i].sender.avatar.url = url + result[i].sender.avatar.url;
                        result[i].sender.physical_path = physical_path + result[i].sender.physical_path;
                    }

                    if (result[i].distributor && result[i].distributor.avatar) {
                        result[i].distributor.avatar.url = url + result[i].distributor.avatar.url;
                        result[i].distributor.physical_path = physical_path + result[i].distributor.physical_path;
                    }

                    if (result[i].replier && result[i].replier.avatar) {
                        result[i].replier.avatar.url = url + result[i].replier.avatar.url;
                        result[i].replier.physical_path = physical_path + result[i].replier.physical_path;
                    }

                }
                callback(null, result);
            })
        } catch (ex) {
            callback(ex, null);
            logger.error(ex, logObj);
        }
    },
    UpdateLikeCountByID: function (id, count, user_like, callback) {
        logModel.funcName = "UpdateLikeCountByID";
        logObj = Helper.NewObjLogType(logModel);
        logger.info("call UpdateLikeCountByID!!!", logObj);
        try {
            AnswerQuestionModel.update({ _id: id }, {
                $set: {
                    likes: count
                }, $push: {
                    people_like: user_like
                }
            }, function (err, result) {
                if (err) {
                    logger.error(err, logObj);
                    Helper.HandleError("FindQuestionByOption", err, "Model - Answer_Question", false);
                    callback(err, null);
                    return;
                }

                callback(null, result);
            })
        } catch (ex) {
            callback(ex, null);
            logger.error(ex, logObj);
        }
    },
    FindQuestionSuggest: function (condition, callback, options) {
        logModel.funcName = "FindQuestionSuggest";
        logObj = Helper.NewObjLogType(logModel);
        logger.info("call FindQuestionSuggest!!!", logObj);
        try {
            var page = null;
            var shortJson = false;
            var isAnswered = false;
            var offset = 0;
            var user = null;
            var isPatient = false;
            if (options) {

                if (options.answered) {
                    isAnswered = true;
                }

                if (options.user) {
                    user = options.user;
                }

                if (options.type && options.type.toString().toLowerCase() == "patient") {
                    isPatient = true;
                }
            }
            if (isAnswered) {
                condition.status = 3
            }

            var query = AnswerQuestionModel.find(condition);

            var sender_field = ["username", "last_name", "first_name", "sex", "birthday"];
            var replier_field = ["username", "last_name", "first_name", "sex", "birthday"];
            var distributor_feild = ["username", "last_name", "first_name", "sex", "birthday"];

            if (isPatient) {
                sender_field = ["sex", "birthday"];
                distributor_feild = ["sex", "birthday"];
            }

            replier_field.push("avatar");

            query.limit(3).sort({ date: -1 }).populate([
                { path: "speciality", select: ["name"] },
                { path: "sender", select: sender_field },
                {
                    path: "replier", populate: {
                        path: 'avatar',
                        model: 'image'
                    }, select: replier_field
                },
                { path: "distributor", select: distributor_feild },
                { path: "images", select: ["url"] }
            ]).exec(function (err, result) {
                if (err) {
                    logger.error(err, logObj);
                    Helper.HandleError("FindQuestionByOption", err, "Model - Answer_Question", false);
                    callback(err, null);
                    return;
                }

                result = JSON.parse(JSON.stringify(result))

                for (var i = 0; i < result.length; i++) {
                    if (user) {
                        if (result[i].people_like.indexOf(user) > -1) {
                            result[i].liked = 1;
                        }
                    }

                    var sublen = 100
                    if (result[i].question.length < 100) {
                        sublen = result[i].question.length
                    }
                    result[i].question = result[i].question.substring(0, sublen);
                    if (result[i].images) {
                        for (var j = 0; j < result[i].images.length; j++) {
                            result[i].images[j].url = url + result[i].images[j].url;
                            result[i].images[j].physical_path = physical_path + result[i].images[j].physical_path;
                        }
                    }

                    if (result[i].sender && result[i].sender.avatar) {
                        result[i].sender.avatar.url = url + result[i].sender.avatar.url;
                        result[i].sender.physical_path = physical_path + result[i].sender.physical_path;
                    }

                    if (result[i].distributor && result[i].distributor.avatar) {
                        result[i].distributor.avatar.url = url + result[i].distributor.avatar.url;
                        result[i].distributor.physical_path = physical_path + result[i].distributor.physical_path;
                    }

                    if (result[i].replier && result[i].replier.avatar) {
                        result[i].replier.avatar.url = url + result[i].replier.avatar.url;
                        result[i].replier.physical_path = physical_path + result[i].replier.physical_path;
                    }
                }
                callback(null, result);
            });
        } catch (ex) {
            callback(ex, null);
            logger.error(ex, logObj);
        }
    },
    GetPageByOption: function (condition, callback) {
        logModel.funcName = "GetPageByOption";
        logObj = Helper.NewObjLogType(logModel);
        logger.info("call GetPageByOption!!!", logObj);
        try {
            condition.deleted = { $ne: 1 }
            var query = AnswerQuestionModel.find(condition).count(function (err, count) {
                if (err) {
                    Helper.ConsoleLog(err);
                    callback(err);
                    logger.error(err);
                    return;
                }
                var pageCount = Math.ceil(count / limit)
                var result = {
                    total: count,
                    pages: pageCount,
                    page_size: limit
                }
                callback(null, result)
            })
        } catch (ex) {
            Helper.ConsoleLog(ex);
            logger.error(ex, logObj);
            callback(ex);
        }
    },
    ReportQuestionByOption: function (condition, callback, options) {
        logModel.funcName = "ReportQuestionByOption";
        logObj = Helper.NewObjLogType(logModel);
        logger.info("call ReportQuestionByOption!!!", logObj);
        try {
            AnswerQuestionModel.count(condition, function (err, result) {
                if (err) {
                    callback(err);
                    Helper.ConsoleLog(err);
                    logger.error(err, logObj);
                    return;
                }

                callback(null, { count: result });
            })
        } catch (ex) {
            Helper.ConsoleLog(ex);
            logger.error(ex, logObj);
            callback(ex);
        }
    },
    Create: function (question, callback) {
        logModel.funcName = "Create";
        logObj = Helper.NewObjLogType(logModel);
        logger.info("call Create!!!", logObj);
        try {
            AnswerQuestionModel.create(question, function (err, result) {
                if (err) {
                    callback(err);
                    Helper.ConsoleLog(err);
                    logger.error(err, logObj);
                    return;
                }

                callback(null, result);
            })
        } catch (ex) {
            Helper.ConsoleLog(ex);
            logger.error(ex, logObj);
            callback(ex);
        }
    },
    UpdateByOption: function (condition, updateCon, callback) {
        logModel.funcName = "UpdateByOption";
        logObj = Helper.NewObjLogType(logModel);
        logger.info("call UpdateByOption!!!", logObj);
        try {
            AnswerQuestionModel.update(condition, updateCon, function (err, result) {
                if (err) {
                    callback(err);
                    Helper.ConsoleLog(err);
                    logger.error(err, logObj);
                    return;
                }

                callback(null, result);
            })
        } catch (ex) {
            Helper.ConsoleLog(ex);
            logger.error(ex, logObj);
            callback(ex);
        }
    },
    StatQuestion: function (callback, options) {
        logModel.funcName = "StatQuestion";
        logObj = Helper.NewObjLogType(logModel);
        logger.info("call StatQuestion!!!", logObj);
        try {

            var condition = { deleted: { $ne: 1 } };
            if(options){
                if(options.status){
                    condition.status = parseInt(options.status);
                }
                
                if(options.from){
                    if(!condition["$and"]){
                        condition["$and"] = [];
                    }

                    condition["$and"].push({
                        'question_time' : { $gte : options.from }
                    })
                }

                if (options.to){
                    if(!condition["$and"]){
                        condition["$and"] = [];
                    }

                    condition["$and"].push({
                        'question_time' : { $lte : options.to }
                    })
                }

                if(options.search){
                    condition["$text"] = { $search: options.search  }
                }

                if (options.doctor) {
                    condition["replier"] = options.doctor;
                }
            }
            AnswerQuestionModel.count(condition, function (err, count) {
                if (err) {
                    callback(err);
                    Helper.ConsoleLog(err);
                    logger.error(err, logObj);
                    return;
                }
                callback(null, count, options);
            })

        } catch (ex) {
            Helper.ConsoleLog(ex);
            logger.error(ex, logObj);
            callback(ex);
        }
    },
    StatByStatus: function (callback, options) {
        logModel.funcName = "StatByStatus";
        logObj = Helper.NewObjLogType(logModel);
        logger.info("call StatByStatus!!!", logObj);
        try {
            console.log("options -----", options);
            var condition = { deleted: { $ne: 1 } , };
            if(options){
                if(options.status){
                    condition.status = parseInt(options.status);
                }
                
                if(options.from){
                    if(!condition["$and"]){
                        condition["$and"] = [];
                    }

                    condition["$and"].push({
                        'question_time' : { $gte : options.from }
                    })
                }

                if (options.to){
                    if(!condition["$and"]){
                        condition["$and"] = [];
                    }

                    condition["$and"].push({
                        'question_time' : { $lte :  options.to }
                    })
                }

                if(options.search){
                    condition["$text"] = { $search: options.search  }
                }

                if (options.doctor) {
                    condition["replier"] = mongoose.Types.ObjectId(options.doctor);
                }

            }

            
            let aggregate = [
                { $match: condition },
                { $group : {_id: "$status",count: { $sum: 1 }}}
            ]
            console.log("condition -----", JSON.stringify(condition));
            AnswerQuestionModel.aggregate(aggregate).exec(function (err, result) {
                    if (err) {
                        callback(err);
                        Helper.ConsoleLog(err);
                        logger.error(err, logObj);
                        return;
                    }

                    console.log("result data ===", result);
                    var resData = {
                        question_new: 0,
                        question_access: 0,
                        question_answered: 0,
                        question_reject: 0
                    };
                    for (var i = 0; i < result.length; i++) {
                        switch (result[i]._id) {
                            case 1:
                                resData.question_new = result[i].count;
                                break;
                            case 2:
                                resData.question_access = result[i].count;
                                break;
                            case 3:
                                resData.question_answered = result[i].count;
                                break;
                            case 4:
                                resData.question_reject = result[i].count;
                                break
                        }
                    }

                    callback(null, resData);
                })
        } catch (ex) {
            Helper.ConsoleLog(ex);
            logger.error(ex, logObj);
            callback(ex);
        }

    }
}

module.exports = AnswerQuestion;