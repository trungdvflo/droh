/**
 * Created by Admin on 3/20/2017.
 */
var Helper = require('../helper/helper');
var logger = require('../helper/logger');
var logModel = {
    funcName : "",
    fileName : "question_answer",
    type : "model"
}
var logObj = "";
var mongoose = require('mongoose');
try {
    var AnswerQuestionModel   = require('../schema/index')["question_answer"];
    //console.log(AnswerQuestionModel )
} catch (ex) {
    console.log(ex);
}
//
var nconf = require('nconf');
// load config
nconf.argv()
    .env()
    .file({  file: appRoot + '/config/config.json' });


var limit = 25;
if (nconf.get('paging_option')){
    var paging_option = nconf.get('paging_option');
    if (paging_option.limit){
        limit = paging_option.limit
    }
}


var imageConf = nconf.get('image');
var separateFolder = "\\";
if (nconf.get('separateFolder'))
{
    separateFolder = nconf.get('separateFolder')
}
var url  = "localhost/";
var physical_path  = "C:"+separateFolder+"inetpub"+separateFolder +"wwwroot"+separateFolder;

if (imageConf){
    if (imageConf.url){
        url = imageConf.url;
    }

    if (imageConf.physical_path){
        physical_path = imageConf.physical_path
    }
}

var AnswerQuestion  = {
    Model : AnswerQuestionModel,
    GetAll : function (callback,options) {
        logModel.funcName = "getAll";
        logObj = Helper.NewObjLogType(logModel);
        logger.info("call get all!!!",logObj);
        try{
            var page = null;
            var shortJson = false;
            var isAnswered = false;
            var offset = 0;
            var user = null;
            var isPatient =false;
            if(options){
                if(options.page && options.page > 1){
                    page = options.page;
                    offset = (page-1)*limit
                }

                if(options.type && options.type.toString().toLowerCase() == "patient"){
                    isPatient = true;
                }

                if(options.answered){
                    isAnswered = true;
                }

                if(options.user){
                    user = options.user;
                }
            }
            var query = AnswerQuestionModel.find({})
            if (isAnswered){
                query = AnswerQuestionModel.find({ status : 3})
            }

            query.limit(limit).skip(offset)
            query.sort({ answer_time : -1,modified_status_time:-1,question_time : -1})


            var sender_field = ["username","last_name", "first_name","sex","birthday","type"];
            var replier_field = ["username","last_name", "first_name","sex","birthday","type", 'doctor_profile.doctor_title'];
            var distributor_feild = ["username","last_name", "first_name","sex","birthday","type"];
            if (isPatient){
                sender_field = ["sex","birthday","type"];
                distributor_feild = ["sex","birthday","type"];
            }

            replier_field.push("avatar");

            query.populate([
                { path : "speciality", select : ["name"]},
                { path : "sender" , select : sender_field},
                { path : "replier" ,populate: {
                    path: 'avatar',
                    model: 'image'
                }, select : replier_field},
                { path : "distributor" , select : distributor_feild},
                { path : "images" , select : ["url"]}
            ])
            query.exec(function (err,result) {
                if(err){
                    logger.error(err,logObj);
                    Helper.HandleError("getAll",err,"Model - Answer_Question",false);
                    callback(err,null);
                    return;
                }

                result = JSON.parse(JSON.stringify(result))

                for(var i= 0;i < result.length; i++){
                    if(user){
                        if (result[i].people_like.indexOf(user) > -1){
                            result[i].liked = 1;
                        }
                    }

                    var sublen = 100
                    if ( result[i].question.length < 100){
                        sublen = result[i].question.length
                    }
                    result[i].question =  result[i].question.substring(0, sublen);
                    if (result[i].images){
                        for (var j =0; j < result[i].images.length;j++){
                            result[i].images[j].url = url + result[i].images[j].url;
                            result[i].images[j].physical_path = physical_path + result[i].images[j].physical_path;
                        }
                    }

                    if (result[i].sender && result[i].sender.avatar ){
                        result[i].sender.avatar.url = url + result[i].sender.avatar.url ;
                        result[i].sender.physical_path = physical_path +  result[i].sender.physical_path;
                    }

                    if (result[i].distributor && result[i].distributor.avatar ){
                        result[i].distributor.avatar.url = url + result[i].distributor.avatar.url ;
                        result[i].distributor.physical_path = physical_path +  result[i].distributor.physical_path;
                    }

                    if (result[i].replier && result[i].replier.avatar ){
                        result[i].replier.avatar.url = url + result[i].replier.avatar.url ;
                        result[i].replier.physical_path = physical_path +  result[i].replier.physical_path;
                    }
                }
                callback(null,result);
            })
        }catch (ex){
            callback(ex,null);
            logger.error(ex,logObj);
        }
    },
    FindOneByID : function (id,callback,options) {
        logModel.funcName = "FindOneByID";
        logObj = Helper.NewObjLogType(logModel);
        logger.info("call FindOneByID!!!",logObj);
        try{

            var user = null;
            var isPatient = null;
            var show_type_user = false
            if(options){
                if(options.user){
                    user = options.user;
                }

                if(options.type && options.type.toString().toLowerCase() == "patient"){
                    isPatient = true;
                }

                if(options.show_type_user){
                    show_type_user = true
                }
            }
            var sender_field = ["username","last_name", "first_name","sex","birthday"];
            var replier_field = ["username","last_name", "first_name","sex","birthday","likes","type", 'doctor_profile.doctor_title'];
            var distributor_feild = ["username","last_name", "first_name","sex","birthday"];

            if (isPatient){
                sender_field = ["sex","birthday"];
                distributor_feild = ["sex","birthday"];
            }

            if(show_type_user){
                replier_field.push("type");
                sender_field.push("type");
                distributor_feild.push("type");
            }

            sender_field.push("avatar");
            replier_field.push("avatar");
            distributor_feild.push("avatar");
            var query =  AnswerQuestionModel.find({ _id : id});
                query.populate([
                { path : "speciality", select : ["name"]},
                { path : "sender" ,populate: {
                    path: 'avatar',
                    model: 'image'
                } , select : sender_field},
                { path : "replier" ,populate: {
                    path: 'avatar',
                    model: 'image'
                }, select : replier_field},
                { path : "distributor" ,populate: {
                    path: 'avatar',
                    model: 'image'
                } , select : distributor_feild},
                { path : "images" , select : ["url"]}
            ]).exec(function (err,result) {
                if(err){
                    logger.error(err,logObj);
                    Helper.HandleError("FindOneByID",err,"Model - Answer_Question",false);
                    callback(err,null);
                    return;
                }


                for(var i= 0;i < result.length; i++){
                    if(user){
                        Helper.ConsoleLog(user);
                        Helper.ConsoleLog(result[i].people_like)
                        Helper.ConsoleLog(result[i].people_like.indexOf(user))
                        if (result[i].people_like.indexOf(user) > -1){
                            result[i] = result[i].toJSON();
                            result[i].liked = 1;
                        }
                    }

                    if (result[i].images){
                        for (var j =0; j < result[i].images.length;j++){
                            result[i].images[j].url = url + result[i].images[j].url;
                            result[i].images[j].physical_path = physical_path + result[i].images[j].physical_path;
                        }
                    }

                    if (result[i].sender && result[i].sender.avatar ){
                        result[i].sender.avatar.url = url + result[i].sender.avatar.url ;
                        result[i].sender.physical_path = physical_path +  result[i].sender.physical_path;
                    }

                    if (result[i].distributor && result[i].distributor.avatar ){
                        result[i].distributor.avatar.url = url + result[i].distributor.avatar.url ;
                        result[i].distributor.physical_path = physical_path +  result[i].distributor.physical_path;
                    }

                    if (result[i].replier && result[i].replier.avatar ){
                        result[i].replier.avatar.url = url + result[i].replier.avatar.url ;
                        result[i].replier.physical_path = physical_path +  result[i].replier.physical_path;
                    }


                }
                callback(null,result);
            })
        }catch (ex){
            callback(ex,null);
            logger.error(ex,logObj);
        }
    },
    FindOneByIDV2 :function (id,callback,options) {
        logModel.funcName = "FindOneByIDV2";
        logObj = Helper.NewObjLogType(logModel);
        logger.info("call FindOneByIDV2!!!",logObj);
        try{
            var condition = { _id : mongoose.Types.ObjectId(id) }
            var user= null;
            if(options){
                if(options.user){
                    user = options.user;
                }
            }
            var fields ={
                "_id" : 1,
                "people_like" : 1,
                "people_rate" : 1,
                "likes" : 1,
                "question" : 1,
                "images.url" : 1,
                "question_time" : 1,
                "answer" : 1,
                "answer_time" : 1,
                "modified_time" : 1,
                "type" : 1,
                "status" : 1,
                "sender._id" : 1,
                "sender.username" : 1,
                "sender.first_name" : 1,
                "sender.last_name" : 1,
                "sender.avatar.url" : 1,
                "sender.birthday" : 1,
                "sender.sex" : 1,
                "sender.type" : 1,
                "distributor._id" : 1,
                "distributor.username" : 1,
                "distributor.first_name" : 1,
                "distributor.last_name" : 1,
                "distributor.avatar.url" : 1,
                "distributor.birthday" : 1,
                "distributor.sex" : 1,
                "replier._id" : 1,
                "replier.username" : 1,
                "replier.first_name" : 1,
                "replier.last_name" : 1,
                "replier.avatar.url" : 1,
                "replier.doctor_profile.doctor_title":1,
                "replier.doctor_profile.specialities._id":1,
                "replier.doctor_profile.specialities.name":1,
                "replier.birthday" : 1,
                "replier.sex" : 1,
                "replier.type" : 1,
                "replier.rate.rate" : 1,
                "replier.rate.total_rate" : 1,
                "replier.rate._id" : 1,
                "replier.rate.count" : 1,
                "speciality" : 1
            }

            AnswerQuestionModel.aggregate([
                {
                    $lookup:
                        {
                            from: "images",
                            localField: "images",
                            foreignField: "_id",
                            as: "images"
                        }
                },
                {
                    $lookup:
                        {
                            from: "users",
                            localField: "sender",
                            foreignField: "_id",
                            as: "sender"
                        }
                },
                {
                    $unwind:
                        {
                            path: "$sender",
                            preserveNullAndEmptyArrays: true
                        }
                },
                {
                    $lookup:
                        {
                            from: "users",
                            localField: "distributor",
                            foreignField: "_id",
                            as: "distributor"
                        }
                },
                {
                    $unwind:
                        {
                            path: "$distributor",
                            preserveNullAndEmptyArrays: true
                        }
                },
                {
                    $lookup:
                        {
                            from: "users",
                            localField: "replier",
                            foreignField: "_id",
                            as: "replier"
                        }
                },
                {
                    $unwind:
                        {
                            path: "$replier",
                            preserveNullAndEmptyArrays: true
                        }
                },
                {
                    $lookup:
                        {
                            from: "rate",
                            localField: "replier._id",
                            foreignField: "user",
                            as: "replier.rate"
                        }
                },
                {
                    $unwind:
                        {
                            path: "$replier.rate",
                            preserveNullAndEmptyArrays: true
                        }
                },
                {
                    $lookup:
                        {
                            from: "specialities",
                            localField: "replier.doctor_profile.specialities",
                            foreignField: "_id",
                            as: "replier.doctor_profile.specialities"
                        }
                },
                {
                    $lookup:
                        {
                            from: "images",
                            localField: "sender.avatar",
                            foreignField: "_id",
                            as: "sender.avatar"
                        }
                },
                {
                    $unwind:
                        {
                            path: "$sender.avatar",
                            preserveNullAndEmptyArrays: true
                        }
                },
                {
                    $lookup:
                        {
                            from: "images",
                            localField: "replier.avatar",
                            foreignField: "_id",
                            as: "replier.avatar"
                        }
                },
                {
                    $unwind:
                        {
                            path: "$replier.avatar",
                            preserveNullAndEmptyArrays: true
                        }
                },
                {
                    $lookup:
                        {
                            from: "images",
                            localField: "distributor.avatar",
                            foreignField: "_id",
                            as: "distributor.avatar"
                        }
                },
                {
                    $unwind:
                        {
                            path: "$distributor.avatar",
                            preserveNullAndEmptyArrays: true
                        }
                },
                {
                    $match : condition
                },
                {
                    $project : fields
                }
            ],function (err,result) {
                if(err){
                    logger.error(err,logObj);
                    Helper.ConsoleLog(err);
                    callback(err,null);
                    return;
                }

                result = JSON.parse(JSON.stringify(result))

                for(var i= 0;i < result.length; i++){
                    if(user){
                        if (result[i].people_like){
                            if (result[i].people_like.indexOf(user) > -1){
                                result[i].liked = 1;
                            }
                        }

                        if (result[i].people_rate){
                            if (result[i].people_rate.indexOf(user) > -1){
                                result[i].rated = 1;
                            }
                        }
                    }


                    if (result[i].images){
                        for (var j =0; j < result[i].images.length;j++){
                            if (result[i].images[j].url.indexOf(url) == -1){
                                result[i].images[j].url = url + result[i].images[j].url;
                            }

                        }
                    }

                    if (result[i].sender && result[i].sender.avatar ){
                        if (result[i].sender.avatar.url.indexOf(url) == -1){
                            result[i].sender.avatar.url = url + result[i].sender.avatar.url ;
                        }
                    }

                    if (result[i].distributor && result[i].distributor.avatar ){
                        if (result[i].distributor.avatar.url.indexOf(url) == -1){
                            result[i].distributor.avatar.url = url + result[i].distributor.avatar.url ;
                        }
                    }

                    if (result[i].replier && result[i].replier.avatar ){
                        if (result[i].replier.avatar.url.indexOf(url) == -1){
                            result[i].replier.avatar.url = url + result[i].replier.avatar.url;
                        }
                    }
                }
                callback(null,result);
            })
        }catch (ex){
            callback(ex,null);
            logger.error(ex,logObj);
            Helper.ConsoleLog(ex);
        }
    },
    PutQuestion : function (question,callback) {
        logModel.funcName = "PutQuestion";
        logObj = Helper.NewObjLogType(logModel);
        logger.info("call PutQuestion!!!",logObj);
        try{
            var currnentDate = Helper.GetCurrentDate();
            // 1 not yet answer , 2 distributed, 3 replied
            question.status = 1;
            question.question_time = currnentDate;
            question.modified_status_time  = currnentDate;
            AnswerQuestionModel.create(question,function (err,result) {
                if(err){
                    logger.error(err,logObj);
                    Helper.HandleError("PutQuestion",err,"Model - Answer_Question",false);
                    callback(err,null);
                    return;
                }

                callback(null,result);
            });
        }catch (ex){
            callback(ex,null);
            logger.error(ex,logObj);
        }
    },
    DistributeQuestion : function (question,callback) {
        logModel.funcName = "DistributeQuestion";
        logObj = Helper.NewObjLogType(logModel);
        logger.info("call DistributeQuestion!!!",logObj);
        try{
            var currentTime = Helper.GetCurrentDate();
            //question.status = 2;// distributed
            question.modified_status_time = currentTime;
            var updateInfo = {
                status : question.status,
                modified_status_time : question.modified_status_time,
                distributor : question.distributor,
                speciality : question.speciality
            }

            if (question.answer){
                updateInfo.answer = question.answer;
                updateInfo.answer_time = Helper.GetCurrentDate();
            }
            if (question.replier){
                updateInfo.replier = question.replier;
            }
            AnswerQuestionModel.update({ _id: question.id },
                {
                    $set: updateInfo
                },function (err,result) {
                    if (err){
                        logger.error(err,logObj);
                        Helper.HandleError("DistributeQuestion",err,"Model - Answer_Question",false);
                        callback(err,null);
                        return;
                    }

                    callback(null,result);
                })
        }catch (ex){
            callback(ex,null);
            logger.error(ex,logObj);
        }
    },
    ReplyQuestion : function (question,callback) {
        logModel.funcName = "ReplyQuestion";
        logObj = Helper.NewObjLogType(logModel);
        logger.info("call ReplyQuestion!!!",logObj);
        try{
            var currentTime = Helper.GetCurrentDate();
            question.status = 3;//doctor reply question
            question.modified_status_time = currentTime;
            question.answer_time = currentTime;
            AnswerQuestionModel.update({ _id: question.id },
                {
                    $set: {
                        status : question.status,
                        modified_status_time : question.modified_status_time,
                        replier : question.replier,
                        answer : question.answer,
                        answer_time : question.answer_time
                    }
                },function (err,result) {
                    if (err){
                        logger.error(err,logObj);
                        Helper.HandleError("ReplyQuestion",err,"Model - Answer_Question",false);
                        callback(err,null);
                        return;
                    }

                    callback(null,result);
                })
        }catch (ex){
            callback(ex,null);
            logger.error(ex,logObj);
        }
    },
    UpdateQuestionByID : function (id,question,callback) {
        logModel.funcName = "UpdateQuestionByID";
        logObj = Helper.NewObjLogType(logModel);
        logger.info("call UpdateQuestionByID!!!",logObj);
        try{
            AnswerQuestionModel.update({ _id : id },{ $set : question },function (err,result) {
                if (err){
                    logger.error(err,logObj);
                    Helper.HandleError("UpdateQuestionByID",err,"Model - Answer_Question",false);
                    callback(err,null);
                    return;
                }

                callback(null,result);
            })
        }catch (ex){
            callback(ex,null);
            logger.error(ex,logObj);
        }
    },
    FindQuestionByOption : function (condition,callback,options) {
        logModel.funcName = "FindQuestionByOption";
        logObj = Helper.NewObjLogType(logModel);
        logger.info("call FindQuestionByOption!!!",logObj);
        try{
            var page = null;
            var shortJson = false;
            var isAnswered = false;
            var offset = 0;
            var user = null;
            var isPatient =false;
            if(options){
                if(options.page && options.page > 1){
                    page = options.page;
                    offset = (page-1)*limit
                }

                if(options.type && options.type.toString().toLowerCase() == "patient"){
                    isPatient = true;
                }

                if(options.answered){
                    isAnswered = true;
                }

                if(options.user){
                    user = options.user;
                }
            }

            condition.deleted = { $ne : 1 }
            var sender_field = ["username","last_name", "first_name","sex","birthday"];
            var replier_field = ["username","last_name", "first_name","sex","birthday"];
            var distributor_feild = ["username","last_name", "first_name","sex","birthday"];
            if (isPatient){
                sender_field = ["sex","birthday"];
                distributor_feild = ["sex","birthday"];
            }

            replier_field.push("avatar");
            var query = AnswerQuestionModel.find(condition)

            query.limit(limit).skip(offset)

            query.sort({modified_status_time: 'desc'})

            query.populate([
                { path : "speciality", select : ["name"]},
                { path : "sender" , select : sender_field},
                { path : "replier" ,populate: {
                    path: 'avatar',
                    model: 'image'
                }, select : replier_field},
                { path : "distributor" , select : distributor_feild},
                { path : "images" , select : ["url"]}
            ])

            query.exec(function (err,result) {
                if(err){
                    logger.error(err,logObj);
                    Helper.HandleError("FindQuestionByOption",err,"Model - Answer_Question",false);
                    callback(err,null);
                    return;
                }

                for(var i= 0;i < result.length; i++){
                    var sublen = 100
                    if ( result[i].question.length < 100){
                        sublen = result[i].question.length
                    }

                    if (result[i].images){
                        for (var j =0; j < result[i].images.length;j++){
                            result[i].images[j].url = url + result[i].images[j].url;
                            result[i].images[j].physical_path = physical_path + result[i].images[j].physical_path;
                        }
                    }

                    if (result[i].sender && result[i].sender.avatar ){
                        result[i].sender.avatar.url = url + result[i].sender.avatar.url ;
                        result[i].sender.physical_path = physical_path +  result[i].sender.physical_path;
                    }

                    if (result[i].distributor && result[i].distributor.avatar ){
                        result[i].distributor.avatar.url = url + result[i].distributor.avatar.url ;
                        result[i].distributor.physical_path = physical_path +  result[i].distributor.physical_path;
                    }

                    if (result[i].replier && result[i].replier.avatar ){
                        result[i].replier.avatar.url = url + result[i].replier.avatar.url ;
                        result[i].replier.physical_path = physical_path +  result[i].replier.physical_path;
                    }

                }
                callback(null,result);
            })
        }catch (ex){
            callback(ex,null);
            logger.error(ex,logObj);
        }
    },
    UpdateLikeCountByID : function (id,count,user_like,callback) {
        logModel.funcName = "UpdateLikeCountByID";
        logObj = Helper.NewObjLogType(logModel);
        logger.info("call UpdateLikeCountByID!!!",logObj);
        try{
            AnswerQuestionModel.update({_id : id },{ $set : {
                likes : count
            }, $push : {
                people_like :  user_like
            }},function (err,result) {
                if(err){
                    logger.error(err,logObj);
                    Helper.HandleError("FindQuestionByOption",err,"Model - Answer_Question",false);
                    callback(err,null);
                    return;
                }

                callback(null,result);
            })
        }catch (ex){
           callback(ex,null);
           logger.error(ex,logObj);
        }
    },
    FindQuestionSuggest : function (condition,callback,options) {
        logModel.funcName = "FindQuestionSuggest";
        logObj = Helper.NewObjLogType(logModel);
        logger.info("call FindQuestionSuggest!!!",logObj);
        try{
            var page = null;
            var shortJson = false;
            var isAnswered = false;
            var offset = 0;
            var user = null;
            var isPatient = false;
            if(options){

                if(options.answered){
                    isAnswered = true;
                }

                if(options.user){
                    user = options.user;
                }

                if(options.type && options.type.toString().toLowerCase() == "patient"){
                    isPatient = true;
                }
            }
            if (isAnswered){
                condition.status  = 3
            }

            var query = AnswerQuestionModel.find(condition);

            var sender_field = ["username","last_name", "first_name","sex","birthday"];
            var replier_field = ["username","last_name", "first_name","sex","birthday"];
            var distributor_feild = ["username","last_name", "first_name","sex","birthday"];

            if (isPatient){
                sender_field = ["sex","birthday"];
                distributor_feild = ["sex","birthday"];
            }

            replier_field.push("avatar");

            query.limit(3).sort({date: -1}).populate([
                { path : "speciality", select : ["name"]},
                { path : "sender" , select : sender_field},
                { path : "replier" ,populate: {
                    path: 'avatar',
                    model: 'image'
                }, select : replier_field},
                { path : "distributor" , select : distributor_feild},
                { path : "images" , select : ["url"]}
            ]).exec(function (err,result){
                if(err){
                    logger.error(err,logObj);
                    Helper.ConsoleLog(err);
                    callback(err,null);
                    return;
                }

                result = JSON.parse(JSON.stringify(result))

                for(var i= 0;i < result.length; i++){
                    if(user){
                        if (result[i].people_like.indexOf(user) > -1){
                            result[i].liked = 1;
                        }
                    }

                    var sublen = 100
                    if ( result[i].question.length < 100){
                        sublen = result[i].question.length
                    }
                    result[i].question =  result[i].question.substring(0, sublen);
                    if (result[i].images){
                        for (var j =0; j < result[i].images.length;j++){
                            result[i].images[j].url = url + result[i].images[j].url;
                            result[i].images[j].physical_path = physical_path + result[i].images[j].physical_path;
                        }
                    }

                    if (result[i].sender && result[i].sender.avatar ){
                        result[i].sender.avatar.url = url + result[i].sender.avatar.url ;
                        result[i].sender.physical_path = physical_path +  result[i].sender.physical_path;
                    }

                    if (result[i].distributor && result[i].distributor.avatar ){
                        result[i].distributor.avatar.url = url + result[i].distributor.avatar.url ;
                        result[i].distributor.physical_path = physical_path +  result[i].distributor.physical_path;
                    }

                    if (result[i].replier && result[i].replier.avatar ){
                        result[i].replier.avatar.url = url + result[i].replier.avatar.url ;
                        result[i].replier.physical_path = physical_path +  result[i].replier.physical_path;
                    }
                }
                callback(null,result);
            });
        }catch (ex){
            callback(ex,null);
            logger.error(ex,logObj);
        }
    },
    GetPageByOption : function (condition,callback) {
        logModel.funcName = "GetPageByOption";
        logObj = Helper.NewObjLogType(logModel);
        logger.info("call GetPageByOption!!!",logObj);
        try{
            condition.status = { $ne : -9 }
            var query  = AnswerQuestionModel.find(condition).count(function (err,count) {
                if(err){
                    Helper.ConsoleLog(err);
                    callback(err);
                    logger.error(err);
                    return;
                }
                var pageCount =  Math.ceil(count/limit)
                var result = {
                    total : count,
                    pages : pageCount,
                    page_size : limit
                }
                callback(null,result)
            })
        }catch (ex){
            Helper.ConsoleLog(ex);
            logger.error(ex,logObj);
            callback(ex);
        }
    },
    ReportQuestionByOption : function (condition,callback,options) {
        logModel.funcName = "ReportQuestionByOption";
        logObj = Helper.NewObjLogType(logModel);
        logger.info("call ReportQuestionByOption!!!",logObj);
        try{
            AnswerQuestionModel.count(condition,function (err,result) {
                if(err){
                    callback(err);
                    Helper.ConsoleLog(err);
                    logger.error(err,logObj);
                    return;
                }

                callback(null,{ count : result});
            })
        }catch (ex){
            Helper.ConsoleLog(ex);
            logger.error(ex,logObj);
            callback(ex);
        }
    },
    SearchText : function (text,callback,options) {
        logModel.funcName = "SearchText";
        logObj = Helper.NewObjLogType(logModel);
        logger.info("call SearchText!!!",logObj);
        try{
            var page = null;
            var shortJson = false;
            var isAnswered = false;
            var offset = 0;
            var user = null;
            var isPatient =false;
            if(options){
                if(options.page && options.page > 1){
                    page = options.page;
                    offset = (page-1)*limit
                }

                if(options.type && options.type.toString().toLowerCase() == "patient"){
                    isPatient = true;
                }

                if(options.answered){
                    isAnswered = true;
                }

                if(options.user){
                    user = options.user;
                }
            }

            var condition = { $text : { $search : text } ,deleted : { $ne : 1 }}
            var query = AnswerQuestionModel.find(condition)
            query.limit(limit).skip(offset)

            var sender_field = ["username","last_name", "first_name","sex","birthday","type"];
            var replier_field = ["username","last_name", "first_name","sex","birthday","type", 'doctor_profile.doctor_title'];
            var distributor_feild = ["username","last_name", "first_name","sex","birthday","type"];
            if (isPatient){
                sender_field = ["sex","birthday","type"];
                distributor_feild = ["sex","birthday","type"];
            }

            replier_field.push("avatar");

            query.populate([
                { path : "speciality", select : ["name"]},
                { path : "sender" , select : sender_field},
                { path : "replier" ,populate: {
                    path: 'avatar',
                    model: 'image'
                }, select : replier_field},
                { path : "distributor" , select : distributor_feild},
                { path : "images" , select : ["url"]}
            ])
            query.exec(function (err,result) {
                if(err){
                    logger.error(err,logObj);
                    Helper.HandleError("getAll",err,"Model - Answer_Question",false);
                    callback(err,null);
                    return;
                }

                result = JSON.parse(JSON.stringify(result))

                for(var i= 0;i < result.length; i++){
                    if(user){
                        if (result[i].people_like.indexOf(user) > -1){
                            result[i].liked = 1;
                        }
                    }

                    var sublen = 100
                    if ( result[i].question.length < 100){
                        sublen = result[i].question.length
                    }
                    result[i].question =  result[i].question.substring(0, sublen);
                    if (result[i].images){
                        for (var j =0; j < result[i].images.length;j++){
                            result[i].images[j].url = url + result[i].images[j].url;
                            result[i].images[j].physical_path = physical_path + result[i].images[j].physical_path;
                        }
                    }

                    if (result[i].sender && result[i].sender.avatar ){
                        result[i].sender.avatar.url = url + result[i].sender.avatar.url ;
                        result[i].sender.physical_path = physical_path +  result[i].sender.physical_path;
                    }

                    if (result[i].distributor && result[i].distributor.avatar ){
                        result[i].distributor.avatar.url = url + result[i].distributor.avatar.url ;
                        result[i].distributor.physical_path = physical_path +  result[i].distributor.physical_path;
                    }

                    if (result[i].replier && result[i].replier.avatar ){
                        result[i].replier.avatar.url = url + result[i].replier.avatar.url ;
                        result[i].replier.physical_path = physical_path +  result[i].replier.physical_path;
                    }
                }
                callback(null,result);
            })
        }catch (ex){
            Helper.ConsoleLog(ex);
            logger.error(ex,logObj);
            callback(ex);
        }
    },
    GetList : function (callback,options) {
        logModel.funcName = "GetList";
        logObj = Helper.NewObjLogType(logModel);
        logger.info("call GetList!!!",logObj);
        try{
            var condition = { deleted : { $ne : 1 } };
            var limitRecord = 100;
            var showAll = false;
            var offset = 0;
            var conditionSearch = {}
            var sort = { question_time : - 1 }
            var user = null;
            if(options){
                if(options.page && options.page > 1){
                    offset =(options.page -1) * limit;
                }

                if(options.search){
                    conditionSearch = {
                        $text : {
                            $search :  options.search
                        }
                    }
                }

                if(options.status){
                    condition["status"] = parseInt(options.status);
                }

                if(options.replier){
                    condition["replier._id"] = mongoose.Types.ObjectId(options.replier)
                }

                if(options.sender){
                    condition["sender._id"] = mongoose.Types.ObjectId(options.sender)
                }

                if(options.distributor){
                    condition["distributor._id"] = mongoose.Types.ObjectId(options.distributor)
                }

                if(options.speciality){
                    condition["replier.doctor_profile.specialities._id"] = mongoose.Types.ObjectId(options.speciality)
                }

                if(options.user){
                    user = options.user;
                }

            }

            limitRecord = limit;

            if (showAll){
                limitRecord = 1000;
                offset = 0
            }


            var fields ={
                "_id" : 1,
                "people_like" : 1,
                "people_rate" : 1,
                "likes" : 1,
                "question" : 1,
                "images.url" : 1,
                "question_time"  : 1,
                "answer" : 1,
                "answer_time" : 1,
                "type" : 1,
                "status" : 1,
                "sender._id" : 1,
                "sender.username" : 1,
                "sender.first_name" : 1,
                "sender.last_name" : 1,
                "sender.avatar.url" : 1,
                "sender.birthday" : 1,
                "sender.sex" : 1,
                "sender.type" : 1,
                "distributor._id" : 1,
                "distributor.username" : 1,
                "distributor.first_name" : 1,
                "distributor.last_name" : 1,
                "distributor.avatar.url" : 1,
                "distributor.birthday" : 1,
                "distributor.sex" : 1,
                "replier._id" : 1,
                "replier.username" : 1,
                "replier.first_name" : 1,
                "replier.last_name" : 1,
                "replier.avatar.url" : 1,
                "replier.doctor_profile.doctor_title":1,
                "replier.doctor_profile.specialities._id":1,
                "replier.doctor_profile.specialities.name":1,
                "replier.birthday" : 1,
                "replier.sex" : 1,
                "replier.type" : 1,
            }

        

            AnswerQuestionModel.aggregate([
                {
                    $match : conditionSearch
                },
                {
                    $lookup:
                        {
                            from: "images",
                            localField: "images",
                            foreignField: "_id",
                            as: "images"
                        }
                },
                {
                    $lookup:
                        {
                            from: "users",
                            localField: "sender",
                            foreignField: "_id",
                            as: "sender"
                        }
                },
                {
                    $unwind:
                        {
                            path: "$sender",
                            preserveNullAndEmptyArrays: true
                        }
                },
                {
                    $lookup:
                        {
                            from: "users",
                            localField: "distributor",
                            foreignField: "_id",
                            as: "distributor"
                        }
                },
                {
                    $unwind:
                        {
                            path: "$distributor",
                            preserveNullAndEmptyArrays: true
                        }
                },
                {
                    $lookup:
                        {
                            from: "users",
                            localField: "replier",
                            foreignField: "_id",
                            as: "replier"
                        }
                },
                {
                    $unwind:
                        {
                            path: "$replier",
                            preserveNullAndEmptyArrays: true
                        }
                },
                {
                    $lookup:
                        {
                            from: "rate",
                            localField: "replier._id",
                            foreignField: "user",
                            as: "replier.rate"
                        }
                },
                {
                    $unwind:
                        {
                            path: "$replier.rate",
                            preserveNullAndEmptyArrays: true
                        }
                },
                {
                    $lookup:
                        {
                            from: "specialities",
                            localField: "replier.doctor_profile.specialities",
                            foreignField: "_id",
                            as: "replier.doctor_profile.specialities"
                        }
                },
                {
                    $lookup:
                        {
                            from: "images",
                            localField: "sender.avatar",
                            foreignField: "_id",
                            as: "sender.avatar"
                        }
                },
                {
                    $unwind:
                        {
                            path: "$sender.avatar",
                            preserveNullAndEmptyArrays: true
                        }
                },
                {
                    $lookup:
                        {
                            from: "images",
                            localField: "replier.avatar",
                            foreignField: "_id",
                            as: "replier.avatar"
                        }
                },
                {
                    $unwind:
                        {
                            path: "$replier.avatar",
                            preserveNullAndEmptyArrays: true
                        }
                },
                {
                    $lookup:
                        {
                            from: "images",
                            localField: "distributor.avatar",
                            foreignField: "_id",
                            as: "distributor.avatar"
                        }
                },
                {
                    $unwind:
                        {
                            path: "$distributor.avatar",
                            preserveNullAndEmptyArrays: true
                        }
                },
                {
                    $match : condition
                },
                {
                    $sort : sort
                },
                {
                    $skip : offset
                },
                {
                    $limit : limitRecord
                },
                {
                    $project : fields
                }
            ],function (err,result) {
                if(err){
                    logger.error(err,logObj);
                    Helper.ConsoleLog(err);
                    callback(err,null);
                    return;
                }

                result = JSON.parse(JSON.stringify(result))

                for(var i= 0;i < result.length; i++){
                    if(user){
                        if (result[i].people_like){
                            if (result[i].people_like.indexOf(user) > -1){
                                result[i].liked = 1;
                            }
                        }

                        Helper.ConsoleLog(result[i].people_rate)
                        Helper.ConsoleLog(result[i].people_rate)
                        if (result[i].people_rate){
                            if (result[i].people_rate.indexOf(user) > -1){
                                result[i].rated = 1;
                            }
                        }
                    }

                    var sublen = 100
                    if ( result[i].question.length < 100){
                        sublen = result[i].question.length
                    }
                    result[i].question =  result[i].question.substring(0, sublen);
                    if (result[i].images){
                        for (var j =0; j < result[i].images.length;j++){
                            if (result[i].images[j].url.indexOf(url) == -1){
                                result[i].images[j].url = url + result[i].images[j].url;
                            }

                        }
                    }

                    if (result[i].sender && result[i].sender.avatar ){
                        if (result[i].sender.avatar.url.indexOf(url) == -1){
                            result[i].sender.avatar.url = url + result[i].sender.avatar.url ;
                        }
                    }

                    if (result[i].distributor && result[i].distributor.avatar ){
                        if (result[i].distributor.avatar.url.indexOf(url) == -1){
                            result[i].distributor.avatar.url = url + result[i].distributor.avatar.url ;
                        }
                    }

                    if (result[i].replier && result[i].replier.avatar ){
                        if (result[i].replier.avatar.url.indexOf(url) == -1){
                            result[i].replier.avatar.url = url + result[i].replier.avatar.url;
                        }
                    }
                }
                callback(null,result);
            })
        }catch (ex){
            Helper.ConsoleLog(ex);
            logger.error(ex,logObj);
            callback(ex);
        }
    },
    FindQuestionByOptionV2 : function (condition,callback,options) {
        logModel.funcName = "FindQuestionByOptionV2";
        logObj = Helper.NewObjLogType(logModel);
        logger.info("call FindQuestionByOptionV2!!!",logObj);
        try{
            var limitRecord = 100;
            var showAll = false;
            var offset = 0;
            var conditionSearch = {

            }
            var sort = {  }
            var user = null;
            var isSort = false;
            if(options){
                if(options.page && options.page > 1){
                    offset =(options.page -1) * limit;
                }

                if(options.search){
                    conditionSearch["$text"] = {
                        $search :  "\"" + options.search + "\""
                    }
                }

                if(options.status){
                    condition["status"] = parseInt(options.status);
                }

                if(options.replier){
                    condition["replier._id"] = mongoose.Types.ObjectId(options.replier)
                }

                if(options.sender){
                    condition["sender._id"] = mongoose.Types.ObjectId(options.sender)
                }

                if(options.distributor){
                    condition["distributor._id"] = mongoose.Types.ObjectId(options.distributor)
                }

                if(options.speciality){
                    condition["replier.doctor_profile.specialities._id"] = mongoose.Types.ObjectId(options.speciality)
                }

                if(options.user){
                    user = options.user;
                }

                if(options.sort){
                    isSort = true;
                    sort[options.sort] = -1
                }
            }

            if(!isSort){
                sort = {
                    question_time : -1
                }
            }

            limitRecord = limit;

            if (showAll){
                limitRecord = 1000;
                offset = 0
            }


            var fields ={
                "_id" : 1,
                "people_like" : 1,
                "likes" : 1,
                "question" : 1,
                "images.url" : 1,
                "question_time" : 1,
                "answer" : 1,
                "answer_time" : 1,
                "type" : 1,
                "status" : 1,
                "sender._id" : 1,
                "sender.username" : 1,
                "sender.first_name" : 1,
                "sender.last_name" : 1,
                "sender.avatar.url" : 1,
                "sender.birthday" : 1,
                "sender.type" : 1,
                "sender.sex" : 1,
                "distributor._id" : 1,
                "distributor.username" : 1,
                "distributor.first_name" : 1,
                "distributor.last_name" : 1,
                "distributor.avatar.url" : 1,
                "distributor.birthday" : 1,
                "distributor.sex" : 1,
                "replier._id" : 1,
                "replier.username" : 1,
                "replier.sex" : 1,
                "replier.first_name" : 1,
                "replier.last_name" : 1,
                "replier.avatar.url" : 1,
                "replier.doctor_profile.doctor_title":1,
                "replier.doctor_profile.specialities._id":1,
                "replier.doctor_profile.specialities.name":1,
                "replier.birthday" : 1,
                "replier.type" : 1,
                "replier.rate.rate" :1,
                "replier.rate._id" :1,
                "replier.rate.count" : 1,
                "replier.rate.total_rate" : 1
            }

            condition.deleted = { $ne : 1 }
            AnswerQuestionModel.aggregate([
                {
                    $match : conditionSearch
                },
                {
                    $lookup:
                        {
                            from: "images",
                            localField: "images",
                            foreignField: "_id",
                            as: "images"
                        }
                },
                {
                    $lookup:
                        {
                            from: "users",
                            localField: "sender",
                            foreignField: "_id",
                            as: "sender"
                        }
                },
                {
                    $unwind:
                        {
                            path: "$sender",
                            preserveNullAndEmptyArrays: true
                        }
                },
                {
                    $lookup:
                        {
                            from: "users",
                            localField: "distributor",
                            foreignField: "_id",
                            as: "distributor"
                        }
                },
                {
                    $unwind:
                        {
                            path: "$distributor",
                            preserveNullAndEmptyArrays: true
                        }
                },
                {
                    $lookup:
                        {
                            from: "users",
                            localField: "replier",
                            foreignField: "_id",
                            as: "replier"
                        }
                },
                {
                    $unwind:
                        {
                            path: "$replier",
                            preserveNullAndEmptyArrays: true
                        }
                },
                {
                    $lookup:
                        {
                            from: "rate",
                            localField: "replier._id",
                            foreignField: "user",
                            as: "replier.rate"
                        }
                },
                {
                    $unwind:
                        {
                            path: "$replier.rate",
                            preserveNullAndEmptyArrays: true
                        }
                },
                {
                    $lookup:
                        {
                            from: "specialities",
                            localField: "replier.doctor_profile.specialities",
                            foreignField: "_id",
                            as: "replier.doctor_profile.specialities"
                        }
                },
                {
                    $lookup:
                        {
                            from: "images",
                            localField: "sender.avatar",
                            foreignField: "_id",
                            as: "sender.avatar"
                        }
                },
                {
                    $unwind:
                        {
                            path: "$sender.avatar",
                            preserveNullAndEmptyArrays: true
                        }
                },
                {
                    $lookup:
                        {
                            from: "images",
                            localField: "replier.avatar",
                            foreignField: "_id",
                            as: "replier.avatar"
                        }
                },
                {
                    $unwind:
                        {
                            path: "$replier.avatar",
                            preserveNullAndEmptyArrays: true
                        }
                },
                {
                    $lookup:
                        {
                            from: "images",
                            localField: "distributor.avatar",
                            foreignField: "_id",
                            as: "distributor.avatar"
                        }
                },
                {
                    $unwind:
                        {
                            path: "$distributor.avatar",
                            preserveNullAndEmptyArrays: true
                        }
                },
                {
                    $match : condition
                },
                {
                    $sort : sort
                },
                {
                    $skip : offset
                },
                {
                    $limit : limitRecord
                },
                {
                    $project : fields
                }
            ],function (err,result) {
                if(err){
                    logger.error(err,logObj);
                    Helper.ConsoleLog(err);
                    callback(err,null);
                    return;
                }

                result = JSON.parse(JSON.stringify(result))

                for(var i= 0;i < result.length; i++){
                    if(user){
                        if(result[i].people_like){
                            if (result[i].people_like.indexOf(user) > -1){
                                result[i].liked = 1;
                            }
                        }
                    }

                    var sublen = 100
                    if ( result[i].question.length < 100){
                        sublen = result[i].question.length
                    }
                    result[i].question =  result[i].question.substring(0, sublen);
                    if (result[i].images){
                        for (var j =0; j < result[i].images.length;j++){
                            if (result[i].images[j].url.indexOf(url) == -1){
                                result[i].images[j].url = url + result[i].images[j].url;
                            }

                        }
                    }

                    if (result[i].sender && result[i].sender.avatar ){
                        if (result[i].sender.avatar.url.indexOf(url) == -1){
                            result[i].sender.avatar.url = url + result[i].sender.avatar.url ;
                        }
                    }

                    if (result[i].distributor && result[i].distributor.avatar ){
                        if (result[i].distributor.avatar.url.indexOf(url) == -1){
                            result[i].distributor.avatar.url = url + result[i].distributor.avatar.url ;
                        }
                    }

                    if (result[i].replier && result[i].replier.avatar ){
                        if (result[i].replier.avatar.url.indexOf(url) == -1){
                            result[i].replier.avatar.url = url + result[i].replier.avatar.url;
                        }
                    }
                }
                callback(null,result);
            })
        }catch (ex){
            callback(ex,null);
            logger.error(ex,logObj);
        }
    },
    PushDataByCondition : function (condition,pushInfo,callback) {
        logModel.funcName = "PushDataByCondition";
        logObj = Helper.NewObjLogType(logModel);
        logger.info("call PushDataByCondition!!!",logObj);
        try{
            AnswerQuestionModel.update(condition,{ $addToSet : pushInfo  },function (err,result) {
                if(err){
                    logger.error(err,logObj);
                    Helper.ConsoleLog(err);
                    callback(err,null);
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
    PutQuestionPromise : function (question,callback) {
        logModel.funcName = "PutQuestion";
        logObj = Helper.NewObjLogType(logModel);
        logger.info("call PutQuestion!!!",logObj);
        return new Promise(async (relsove, reject) =>{
            try{
                var currnentDate = Helper.GetCurrentDate();
                // 1 not yet answer , 2 distributed, 3 replied
                question.status = 1;
                question.question_time = currnentDate;
                question.modified_status_time  = currnentDate;
                let createQuestion = await AnswerQuestionModel.create(question);
                relsove(createQuestion);
            }catch (ex){
                logger.error(ex,logObj);
                reject(ex);
            }
        })
    },
}

module.exports = AnswerQuestion;