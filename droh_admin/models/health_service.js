/**
 * Created by Admin on 5/19/2017.
 */
var Helper = require('../helper/helper');
var logger = require('../helper/logger');
var logModel = {
    funcName : "",
    fileName : "group_user",
    type : "model"
}
var logObj = "";
var mongoose = require('mongoose');
var Schema = mongoose.Schema;
var healthServiceUserSchema = new Schema({
    title : String,
    content : String,
    html : String,
    code : String,
    status : Number,
    limit : Number,
    price : Number,
    url : String,
    type : Number,
    provider : {
        name : String,
        address : String
    },
    service_img : {
        type :  Schema.Types.ObjectId,
        ref : "Image"
    },
    seq : Number,
    banner : {
        type :  Schema.Types.ObjectId,
        ref : "Image"
    },
    group : {
        type :  Schema.Types.ObjectId,
        ref : "GroupHealthService"
    },
    area : String,
    active_time : Date,
    expire_time : Date,
    created_time : Date,
    modified_time : Date,
    deleted : Number
})

//var HealthServiceModel = mongoose.model("HealthService",healthServiceUserSchema,"health_service");
try{
    var HealthServiceModel = require('../schema')['health_service']
}catch(ex){
    console.log(ex);
}

//var ImageModel = require("./image")
//var GroupHealthServiceModel = require("./group_health_service")

var nconf = require('nconf');
nconf.argv()
    .env()
    .file({file: appRoot + '/config/config.json'});
var limit = 25;
if (nconf.get('paging_option')){
    var paging_option = nconf.get('paging_option');
    if (paging_option.limit){
        limit = paging_option.limit
    }
}

var url_server = "localhost:3000/"
if(nconf.get("url_server")){
    url_server = nconf.get("url_server");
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

var HealthService = {
    Model : HealthServiceModel,
        GetList : function (callback,options) {
        logModel.funcName = "GetList";
        logObj = Helper.NewObjLogType(logModel);
        logger.info("call GetList!!!",logObj);
        try{
            var showContent = false;
            var showAll = false;
            var limitRecord = limit;
            var offset = 0;
            var condition = {
                deleted : { $ne : 1 }
            }

            var sort = {
                created_time : -1
            }

            var conditionSearch = {}
            var fields = {
                "_id" : 1,
                "title" : 1,
                "code" : 1,
                "url" : 1,
                "price" : 1,
                "created_time" : 1,
                "modified_time" : 1,
                "status" : 1,
                "deleted" : 1,
                "provider" : 1,
                "group._id" : 1,
                "group.name" : 1,
                "banner.url" : 1,
                "banner._id" : 1,
                "service_img.url" : 1,
                "service_img._id" : 1,
                "type" : 1,
                "categoryType" : 1,
                "services" : 1,
                "warning" : 1
            }
            if (options){
                if(options.page && options.page > 1){
                    offset = (options.page -1) * limitRecord
                }

                if(options.showContent){
                    fields["content"] = 1
                }

                if(options.group){
                    condition['group._id']  = mongoose.Types.ObjectId(options.group);
                }

                if(options.search){
                    conditionSearch = {
                        $text : { $search :  options.search    }
                    }
                }

                if(options.fields){
                    fields = options.fields
                }


                if(options.showAll){
                    showAll = true;
                }

                if(options.page && options.page > 1){
                    offset = (options.page -1)* limitRecord;
                }

                if(options.status){
                    condition["status"]  = parseInt(options.status);
                }

                if(options.categoryType){
                    condition["categoryType"]  = options.categoryType;
                }

                if(options.listCategoryType){
                    condition["categoryType"]  = {$in: options.listCategoryType};
                }

                if(options.from){
                    if(condition["$and"]){
                        condition["$and"].push(
                            {
                                'created_time' : { $gte : new Date(options.from) }
                            }
                        )
                    }else {
                        condition["$and"]= [
                            {
                                'created_time' : { $gte :  new Date(options.from) }
                            }
                        ]
                    }
                }

                if(options.to){
                    if(condition["$and"]){
                        condition["$and"].push(
                            {
                                'created_time' : { $lte :  new Date(options.to) }
                            }
                        )
                    }else{
                        {
                            condition["$and"] = [
                                {
                                    'created_time' : { $lte :  new Date(options.to) }
                                }
                            ]
                        }
                    }
                }

                if(options.source){
                    if(options.source == 'hong_duc'){
                        condition["$or"]= [{'source' : null}, {'source': 'hong_duc'}]
                    }else{
                        condition["source"]  = options.source;
                    }
                }

                if(options.warning == 'warning'){
                    conditionSearch.warning = true
                }else if(options.warning == 'not_warning'){
                    conditionSearch.warning = { $ne : true }
                }

                if(options.show_delete){
                    delete condition.deleted
                }

            }
            
            //limitRecord = limit;

            if(showAll){
                limitRecord = 1000;
                offset = 0;
            }else{
                limitRecord = limit;
            }


            console.log('conditionSearch ',conditionSearch);
            let aggregate = [
                {
                    $match : conditionSearch
                },
                {
                    $lookup : {
                        from: "group_health_service",
                        localField: "group",
                        foreignField: "_id",
                        as: "group"
                    }
                },
                {
                    $unwind:
                    {
                        path: "$group",
                        preserveNullAndEmptyArrays: true
                    }
                },
                {
                    $lookup : {
                        from: "images",
                        localField: "banner",
                        foreignField: "_id",
                        as: "banner"
                    }
                },
                {
                    $unwind:
                        {
                            path: "$banner",
                            preserveNullAndEmptyArrays: true
                        }
                },
                {
                    $lookup : {
                        from: "images",
                        localField: "service_img",
                        foreignField: "_id",
                        as: "service_img"
                    }
                },
                {
                    $unwind:
                        {
                            path: "$service_img",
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
            ]
            HealthServiceModel.aggregate(aggregate,function (err,result) {
                if(err){
                    logger.error(err,logObj);
                    callback(err,null);
                    return;
                }


                for (var i =0;i < result.length;i++){
                    if(result[i].banner && result[i].banner.url){
                        if (result[i].banner.url.indexOf(url) == -1){
                            result[i].banner.url = url + result[i].banner.url;
                        }
                    }

                    if(result[i].service_img && result[i].service_img.url){
                        if (result[i].service_img.url.indexOf(url) == -1){
                            result[i].service_img.url = url + result[i].service_img.url;
                        }
                    }
                }
                callback(err,result)
            })
        }catch (ex){
            Helper.ConsoleLog(err);
            callback(err);
            logger.error(err,logObj);
        }
    },
    FindOneByID : function (id,callback,options) {
        logModel.funcName = "GetList";
        logObj = Helper.NewObjLogType(logModel);
        logger.info("call GetList!!!",logObj);
        try{
            var showContent = false;
            var condition = {
                _id : mongoose.Types.ObjectId(id)
            }
            var fields = {
                "_id" : 1,
                "title" : 1,
                "code" : 1,
                "price" : 1,
                "url" : 1,
                "created_time" : 1,
                "modified_time" : 1,
                "status" : 1,
                "deleted" : 1,
                "area" : 1,
                "provider" : 1,
                "group._id" : 1,
                "group.name" : 1,
                "banner.url" : 1,
                "banner._id" : 1,
                "service_img.url" : 1,
                "service_img._id" : 1,
                "type" : 1,
                "html" : 1,
                "categoryType" : 1,
                "services" : 1,
                "originPrice" : 1,
                "payment_only" : 1,
                "only" : 1,
                "show_type" : 1,
                "phones" : 1,
                "diagnose" : 1,
                "his_service_pack" : 1,
                "his_service_pack_code" : 1,
                "group_user" : 1,
                "warning" : 1,
                "source" : 1
            }

            if(options){
                if(options.showContent){
                    fields["content"] = 1
                }
            }

            HealthServiceModel.aggregate([
                {
                    $match : condition
                },
                {
                    $lookup : {
                        from: "group_health_service",
                        localField: "group",
                        foreignField: "_id",
                        as: "group"
                    }
                },
                {
                    $unwind:
                        {
                            path: "$group",
                            preserveNullAndEmptyArrays: true
                        }
                },
                {
                    $lookup : {
                        from: "images",
                        localField: "banner",
                        foreignField: "_id",
                        as: "banner"
                    }
                },
                {
                    $unwind:
                        {
                            path: "$banner",
                            preserveNullAndEmptyArrays: true
                        }
                },
                {
                    $lookup : {
                        from: "images",
                        localField: "service_img",
                        foreignField: "_id",
                        as: "service_img"
                    }
                },
                {
                    $unwind:
                        {
                            path: "$service_img",
                            preserveNullAndEmptyArrays: true
                        }
                },
                {
                    $project : fields
                }
            ],function (err,result) {
                if(err){
                    logger.error(err,logObj);
                    callback(err,null);
                    return;
                }

                for (var i=0;i < result.length;i++){
                    if(result[i].url){
                        result[i].url = url_server + result[i].url;
                    }

                    if(result[i].banner && result[i].banner.url){
                        if (result[i].banner.url.indexOf(url) == -1){
                            result[i].banner.url = url + result[i].banner.url;
                        }
                    }

                    if(result[i].service_img && result[i].service_img.url){
                        if (result[i].service_img.url.indexOf(url) == -1){
                            result[i].service_img.url = url + result[i].service_img.url;
                        }
                    }
                }

                callback(err,result)
            })
        }catch (ex){
            Helper.ConsoleLog(ex);
            callback(ex);
            logger.error(ex,logObj);
        }
    },
    UpdateByOption : function (condition,updateInfo,callback,options) {
        logModel.funcName = "UpdateByOption";
        logObj = Helper.NewObjLogType(logModel);
        logger.info("call UpdateByOption!!!",logObj);
        try{
            HealthServiceModel.update(condition,{ $set : updateInfo },{ multi : true },function (err,result) {
                if(err){
                    logger.error(err,logObj);
                    callback(err,null);
                    return;
                }

                callback(null,err);
            })
        }catch (ex){
            Helper.ConsoleLog(err);
            callback(err);
            logger.error(err,logObj);
        }
    },
    Create : function (newHealthService,callback) {
        logModel.funcName = "Create";
        logObj = Helper.NewObjLogType(logModel);
        logger.info("call Create!!!",logObj);
        try{
            HealthServiceModel.create(newHealthService,function (err,result) {
                if(err){
                    logger.error(err,logObj);
                    callback(err,null);
                    return;
                }

                callback(null,result);
            })
        }catch (ex){
            Helper.ConsoleLog(err);
            callback(err);
            logger.error(err,logObj);
        }
    },
    GetPageCount : function (callback,options) {
        logModel.funcName = "GetPageCount";
        logObj = Helper.NewObjLogType(logModel);
        logger.info("call GetPageCount!!!",logObj);
        try{
            var condition = {
                deleted : { $ne : 1 }
            }

            var conditionSearch = {}
            if (options){
                if(options.group){
                    condition['group._id']  = mongoose.Types.ObjectId(options.group);
                }

                if(options.search){
                    conditionSearch = {
                        $text : { $search : "\"" + options.search  +"\""  }
                    }
                }

                if(options.status){
                    condition["status"]  = parseInt(options.status);
                }

                if(options.source){
                    if(options.source == 'hong_duc'){
                        condition["$or"]= [{'source' : null}, {'source': 'hong_duc'}]
                    }else{
                        condition["source"]  = options.source;
                    }

                }

                if(options.from){
                    if(condition["$and"]){
                        condition["$and"].push(
                            {
                                'created_time' : { $gte : new Date(options.from) }
                            }
                        )
                    }else {
                        condition["$and"]= [
                            {
                                'created_time' : { $gte :  new Date(options.from) }
                            }
                        ]
                    }
                }

                if(options.to){
                    if(condition["$and"]){
                        condition["$and"].push(
                            {
                                'created_time' : { $lte :  new Date(options.to) }
                            }
                        )
                    }else{
                        {
                            condition["$and"] = [
                                {
                                    'created_time' : { $lte :  new Date(options.to) }
                                }
                            ]
                        }
                    }
                }

                if(options.warning == 'warning'){
                    conditionSearch.warning = true
                }else if(options.warning == 'not_warning'){
                    conditionSearch.warning = { $ne : true }
                }

            }

            let aggregate = [
                {
                    $match : conditionSearch
                },
                {
                    $lookup : {
                        from: "group_health_service",
                        localField: "group",
                        foreignField: "_id",
                        as: "group"
                    }
                },
                {
                    $unwind:
                        {
                            path: "$group",
                            preserveNullAndEmptyArrays: true
                        }
                },
                {
                    $lookup : {
                        from: "images",
                        localField: "banner",
                        foreignField: "_id",
                        as: "banner"
                    }
                },
                {
                    $unwind:
                        {
                            path: "$banner",
                            preserveNullAndEmptyArrays: true
                        }
                },
                {
                    $lookup : {
                        from: "images",
                        localField: "service_img",
                        foreignField: "_id",
                        as: "service_img"
                    }
                },
                {
                    $unwind:
                        {
                            path: "$service_img",
                            preserveNullAndEmptyArrays: true
                        }
                },
                {
                    $match : condition
                },
                {
                    $group : {
                        _id : null,
                        count : { $sum  : 1 }
                    }
                },
                {
                    $project : {
                        _id : 0,
                        count : 1
                    }
                }
            ];

            HealthServiceModel.aggregate(aggregate,function (err,result) {
                if(err){
                    logger.error(err,logObj);
                    callback(err,null);
                    return;
                }

                var count = 0
                if(result.length > 0){
                    count = result[0].count;
                }
                var pageCount =  Math.ceil(count/limit)
                var response = {
                    total : count,
                    pages : pageCount,
                    page_size : limit
                }
                callback(null,response)
            })
        }catch (ex){
            Helper.ConsoleLog(ex);
            callback(ex);
            logger.error(ex,logObj);
        }
    }
}

module.exports = HealthService;

