/**
 * Created by Admin on 5/8/2017.
 */
var Helper = require('../helper/helper');
var logger = require('../helper/logger');
var logModel = {
    funcName : "",
    fileName : "rate",
    type : "model"
}
var logObj = "";
var mongoose = require('mongoose');
try {
    var rateModel  = require('../schema/index')["rate"];
    //console.log(UserModelDB)
} catch (ex) {
    console.log(ex);
}
//
var nconf = require('nconf');
// load config
nconf.argv()
    .env()
    .file({  file: appRoot + '/config/config.json' });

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

var limit = 25;
if (nconf.get('paging_option')){
    var paging_option = nconf.get('paging_option');
    if (paging_option.limit){
        limit = paging_option.limit
    }
}


var Rate = {
    GetAll : function (callback,options) {
        logModel.funcName = "getAll";
        logObj = Helper.NewObjLogType(logModel);
        logger.info("call get all!!!",logObj);
        try{
            var limit = 100;
            var offset = 0;
            if(options){
                // Do with options Ex: paging
            }
            var query = rateModel.find({})
            query.limit(limit)
            query.skip(offset)
            query.populate([
                { path : "doctor" ,populate: {
                    path: 'avatar',
                    model: 'image',
                    select : ["url"]
                }, select : ["username", "last_name","sex","avatar"] },
                { path : "patient" ,populate: {
                    path: 'avatar',
                    model: 'image',
                    select : ["url"]
                } , select : ["username", "last_name","sex","avatar"] }
            ])
            query.exec(function (err,result) {
                if(err){
                    Helper.ConsoleLog(err);
                    callback(ex);
                    logger.error(err,logObj);
                }

                for (var i=0;i < result.length;i++){
                    if(result[i].doctor && result[i].doctor.avatar && result[i].doctor.avatar.url.indexOf(url)== -1 ){
                        result[i].doctor.avatar.url =  url + result[i].doctor.avatar.url;
                    }

                    if(result[i].patient && result[i].patient.avatar && result[i].patient.avatar.url.indexOf(url)== -1 ){
                        result[i].patient.avatar.url =  url + result[i].patient.avatar.url;
                    }
                }
                callback(null,result);
            })
        }catch (ex){
            Helper.ConsoleLog(ex);
            callback(ex);
            logger.error(ex,logObj);
        }
    },
    GetList : function (callback,options) {
        logModel.funcName = "GetList";
        logObj = Helper.NewObjLogType(logModel);
        logger.info("call GetList!!!",logObj);
        try{

            var condition = {}
            if(options){
                if(options.user){
                    condition["user._id"] = mongoose.Types.ObjectId(options.user);
                }
            }

            var fields = {
                "_id": 1,
                "rate" :1,
                "modified_time": 1,
                "created_time": 1,
                "status": 1,
                "user.first_name": 1,
                "user.last_name": 1,
                "user.type": 1,
                "user.sex": 1,
                "rate_info": 1,
                "rate_info.user.first_name": 1,
                "rate_info.user.last_name": 1,
                "rate_info.user.type": 1,
                "rate_info.user.sex": 1,
                "deleted": 1,
            }

            Helper.ConsoleLog(condition)
            rateModel.aggregate([
                {
                    $match : {  'rate_info' : { $ne : null} }
                },
                {
                    $unwind: "$rate_info"
                },
                {
                    $lookup:
                        {
                            from: "users",
                            localField: "doctor",
                            foreignField: "_id",
                            as: "user"
                        }
                },
                {
                    $unwind : {
                        path : "$user",
                        preserveNullAndEmptyArrays : true
                    }
                },
                {
                    $lookup:{
                        from: "users",
                        localField: "rate_info.user",
                        foreignField: "_id",
                        as: "rate_info.user"
                    }
                },
                {
                    $group : {
                        _id : "$_id",
                        rate : { $last : "$rate"  },
                        total_rate : { $last : "$total_rate" },
                        count : { $last : "$count" },
                        modified_time : { $last : "$modified_time"  },
                        created_time : { $last : "$created_time"  },
                        status : { $last : "$status"  },
                        user : { $last : "$user"  },
                        rate_info : { $push : "$rate_info"  },
                        deleted : { $last : "$deleted"  },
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
                    Helper.ConsoleLog(err);
                    callback(ex);
                    logger.error(err,logObj);
                }

                callback(null,result);
            })
        }catch (ex){
            Helper.ConsoleLog(ex);
            callback(ex);
            logger.error(ex,logObj);
        }
    },
    Create : function (rate,callback) {
        logModel.funcName = "Create";
        logObj = Helper.NewObjLogType(logModel);
        logger.info("call Create!!!",logObj);
        try{
            rate.created_time = Helper.GetCurrentDate();
            rate.modified_time = Helper.GetCurrentDate();
            var query = rateModel.create(rate,function (err,result) {
                if(err){
                    Helper.ConsoleLog(err);
                    callback(err);
                    logger.error(err,logObj)
                    return;
                }



                callback(null,result);
            });
        }catch (ex){
            Helper.ConsoleLog(err);
            callback(err);
            logger.error(err,logObj);
        }
    },
    CalculateRateByCondition : function (condition,callback) {
        logModel.funcName = "CalculateRateByCondition";
        logObj = Helper.NewObjLogType(logModel);
        logger.info("call CalculateRateByCondition!!!",logObj);
        try{
            rateModel.find(condition,function (err,result) {
                if(err){
                    Helper.ConsoleLog(err);
                    callback(err);
                    logger.error(err,logObj)
                    return;
                }

                var total_record = result.length;
                var total_rate = 0;
                for (var i =0;i < total_record;i++){
                    total_rate += result[i].rate;
                }
                var rate = 0;
                rate = total_rate / total_record;
                callback(null,{ rate : rate});
            })
        }catch (ex){
            Helper.ConsoleLog(err);
            callback(err);
            logger.error(err,logObj);
        }
    },
    FindOneByID : function (id,callback) {
        logModel.funcName = "FindOneByID";
        logObj = Helper.NewObjLogType(logModel);
        logger.info("call FindOneByID!!!",logObj);
        try{
            var query = rateModel.find({ _id : id })
            query.populate([
                { path : "doctor" ,populate: {
                    path: 'avatar',
                    model: 'image',
                    select : ["url"]
                }, select : ["username", "last_name","sex","avatar"] },
                { path : "patient" ,populate: {
                    path: 'avatar',
                    model: 'image',
                    select : ["url"]
                } , select : ["username", "last_name","sex","avatar"] }
            ])
            query.exec(function (err,result) {
                if(err){
                    Helper.ConsoleLog(err);
                    callback(err);
                    logger.error(err,logObj)
                    return;
                }

                for (var i=0;i < result.length;i++){
                    if(result[i].doctor && result[i].doctor.avatar && result[i].doctor.avatar.url.indexOf(url)== -1 ){
                        result[i].doctor.avatar.url =  url + result[i].doctor.avatar.url;
                    }

                    if(result[i].patient && result[i].patient.avatar && result[i].patient.avatar.url.indexOf(url)== -1 ){
                        result[i].patient.avatar.url =  url + result[i].patient.avatar.url;
                    }
                }
                callback(null,result);
            })
        }catch (ex){
            Helper.ConsoleLog(err);
            callback(err);
            logger.error(err,logObj);
        }
    },
    FindOneByIdV2 : function (id,callback,options) {
        logModel.funcName = "FindOneByIdV2";
        logObj = Helper.NewObjLogType(logModel);
        logger.info("call FindOneByIdV2!!!",logObj);
        try {
            var limitField = 100;
            var offset = 0;
            var showAll = false;
            var sort = { 'rate_info.rate_time' : -1 }
            var fields = {
                _id : 1,
                rate : 1,
                total_rate : 1,
                count : 1,
                modified_time : 1,
                created_time : 1,
                status : 1,
                "user.first_name" : 1,
                "user._id" : 1,
                "user.last_name" : 1,
                "user.sex" : 1,
                "total_rate" : 1,
                "count" : 1,
                "rate_info.user.first_name" : 1,
                "rate_info.user.last_name" : 1,
                "rate_info.user.sex" : 1,
                "rate_info.user.avatar.url" : 1,
                "rate_info.user._id" : 1,
                "rate_info.rate" : 1,
                "rate_info.comment" : 1,
                "rate_info.rate_time" : 1,
                deleted : 1
            }

            if(options){
                if(options.showAll){
                    showAll = true;
                }

                if(options.page && options.page > 1){
                    offset = (options.page -1) * limit
                }
            }

            if(showAll){
                limitField = 100;
                offset = 0;
            }else{
                limitField = limit;
            }

            rateModel.aggregate([
                {
                    $match  : { _id : mongoose.Types.ObjectId(id) }
                },
                {
                    $unwind: "$rate_info"
                },
                {
                   $sort : sort
                },
                {
                    $skip : offset
                },
                {
                    $limit : limitField
                },
                {
                    $lookup: {
                        from: "users",
                        localField: "user",
                        foreignField: "_id",
                        as: "user"
                    }
                },
                {
                    $unwind: {
                        path: "$user",
                        preserveNullAndEmptyArrays: true
                    }
                },
                {
                    $lookup: {
                        from: "users",
                        localField: "rate_info.user",
                        foreignField: "_id",
                        as: "rate_info.user"
                    }
                },
                {
                    $unwind: {
                        path: "$rate_info.user",
                        preserveNullAndEmptyArrays: true
                    }
                },
                {
                    $lookup: {
                        from: "images",
                        localField: "rate_info.user.avatar",
                        foreignField: "_id",
                        as: "rate_info.user.avatar"
                    }
                },
                {
                    $unwind: {
                        path: "$rate_info.user.avatar",
                        preserveNullAndEmptyArrays: true
                    }
                },
                {
                    $group : {
                        _id : "$_id",
                        rate : { $last : "$rate"  },
                        total_rate : { $last : "$total_rate" },
                        count : { $last : "$count" },
                        modified_time : { $last : "$modified_time"  },
                        created_time : { $last : "$created_time"  },
                        status : { $last : "$status"  },
                        user : { $last : "$user"  },
                        rate_info : { $push : "$rate_info"  },
                        deleted : { $last : "$deleted"  }
                    }
                },
                {
                    $project : fields
                }
            ], function (err, result) {
                if (err){
                    logger.error(err,logObj);
                    callback(err,null);
                    return;
                }

                if (result && result.length > 0){

                    var rate_info = result[0].rate_info
                    if(rate_info){
                        for(var i= 0;i < rate_info.length; i++){
                            if (rate_info[i].user.avatar){
                                if (rate_info[i].user.avatar.url.indexOf(url) == -1){
                                    rate_info[i].user.avatar.url = url + rate_info[i].user.avatar.url;
                                }
                            }
                        }

                    }
                }

                callback (null,result);
            });
        }catch (ex){
            Helper.ConsoleLog(err);
            callback(err);
            logger.error(err,logObj);
        }
    },
    FindOneByUserID : function (userId,callback,options) {
        logModel.funcName = "FindOneByUserID";
        logObj = Helper.NewObjLogType(logModel);
        logger.info("call FindOneByUserID!!!",logObj);
        try {
            var limitField = 100;
            var offset = 0;
            var showAll = false;
            var sort = { 'rate_info.rate_time' : -1 }
            var fields = {
                _id : 1,
                rate : 1,
                total_rate : 1,
                count : 1,
                modified_time : 1,
                created_time : 1,
                status : 1,
                "user.first_name" : 1,
                "user._id" : 1,
                "user.last_name" : 1,
                "user.sex" : 1,
                "total_rate" : 1,
                "count" : 1,
                "rate_info.user.first_name" : 1,
                "rate_info.user.last_name" : 1,
                "rate_info.user.sex" : 1,
                "rate_info.user.avatar.url" : 1,
                "rate_info.user._id" : 1,
                "rate_info.rate" : 1,
                "rate_info.comment" : 1,
                "rate_info.rate_time" : 1,
                deleted : 1
            }

            if(options){
                if(options.showAll){
                    showAll = true;
                }

                if(options.page && options.page > 1){
                    offset = (options.page -1) * limit
                }
            }

            if(showAll){
                limitField = 100;
                offset = 0;
            }else{
                limitField = limit;
            }

            rateModel.aggregate([
                {
                    $match  : { "user" : mongoose.Types.ObjectId(userId) }
                },
                {
                    $unwind: "$rate_info"
                },
                {
                    $sort : sort
                },
                {
                    $skip : offset
                },
                {
                    $limit : limitField
                },
                {
                    $lookup: {
                        from: "users",
                        localField: "user",
                        foreignField: "_id",
                        as: "user"
                    }
                },
                {
                    $unwind: {
                        path: "$user",
                        preserveNullAndEmptyArrays: true
                    }
                },
                {
                    $lookup: {
                        from: "users",
                        localField: "rate_info.user",
                        foreignField: "_id",
                        as: "rate_info.user"
                    }
                },
                {
                    $unwind: {
                        path: "$rate_info.user",
                        preserveNullAndEmptyArrays: true
                    }
                },
                {
                    $lookup: {
                        from: "images",
                        localField: "rate_info.user.avatar",
                        foreignField: "_id",
                        as: "rate_info.user.avatar"
                    }
                },
                {
                    $unwind: {
                        path: "$rate_info.user.avatar",
                        preserveNullAndEmptyArrays: true
                    }
                },
                {
                    $group : {
                        _id : "$_id",
                        rate : { $last : "$rate"  },
                        total_rate : { $last : "$total_rate" },
                        count : { $last : "$count" },
                        modified_time : { $last : "$modified_time"  },
                        created_time : { $last : "$created_time"  },
                        status : { $last : "$status"  },
                        user : { $last : "$user"  },
                        rate_info : { $push : "$rate_info"  },
                        deleted : { $last : "$deleted"  }
                    }
                },
                {
                    $project : fields
                }
            ], function (err, result) {
                if (err){
                    logger.error(err,logObj);
                    callback(err,null);
                    return;
                }

                if (result && result.length > 0){

                    var rate_info = result[0].rate_info
                    if(rate_info){
                        for(var i= 0;i < rate_info.length; i++){
                            if (rate_info[i].user.avatar){
                                if (rate_info[i].user.avatar.url.indexOf(url) == -1){
                                    rate_info[i].user.avatar.url = url + rate_info[i].user.avatar.url;
                                }
                            }
                        }

                    }
                }

                callback (null,result);
            });
        }catch (ex){
            Helper.ConsoleLog(ex);
            callback(ex);
            logger.error(ex,logObj);
        }
    },
    FindByOption : function (condition,callback) {
        logModel.funcName = "FindOneByUserID";
        logObj = Helper.NewObjLogType(logModel);
        logger.info("call FindOneByUserID!!!",logObj);
        try{
            var fields = {
                "_id": 1,
                "rate" :1,
                "modified_time": 1,
                "created_time": 1,
                "status": 1,
                "user.first_name": 1,
                "user.last_name": 1,
                "user.type": 1,
                "user.sex": 1,
                "rate_info.user.first_name": 1,
                "rate_info.user.last_name": 1,
                "rate_info.user.type": 1,
                "rate_info.user.sex": 1,
                "deleted": 1,
            }


            rateModel.aggregate([
                {
                    $match  : { rate_info : { $ne : null }  }
                },
                {
                    $unwind: "$rate_info"
                },
                {
                    $lookup:
                        {
                            from: "users",
                            localField: "doctor",
                            foreignField: "_id",
                            as: "user"
                        }
                },
                {
                    $unwind : {
                        path : "$user",
                        preserveNullAndEmptyArrays : true
                    }
                },
                {
                    $lookup:{
                        from: "users",
                        localField: "rate_info.user",
                        foreignField: "_id",
                        as: "rate_info.user"
                    }
                },
                {
                    $unwind : {
                        path : "$rate_info.user",
                        preserveNullAndEmptyArrays : true
                    }
                },
                {
                    $group : {
                        _id : "$_id",
                        rate : { $last : "$rate"  },
                        total_rate : { $last : "$total_rate" },
                        count : { $last : "$count" },
                        modified_time : { $last : "$modified_time"  },
                        created_time : { $last : "$created_time"  },
                        status : { $last : "$status"  },
                        user : { $last : "$user"  },
                        rate_info : { $push : "$rate_info"  },
                        deleted : { $last : "$deleted"  }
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
                    Helper.ConsoleLog(err);
                    callback(err);
                    logger.error(err,logObj);
                    return
                }

                callback(null,result);
            })
        }catch (ex){
            Helper.ConsoleLog(ex);
            callback(ex);
            logger.error(ex,logObj);
        }
    }
}

module.exports = Rate;