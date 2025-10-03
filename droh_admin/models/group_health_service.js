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
var GroupHealthServiceSchema = new Schema({
    name : String,
    description : String,
    code : String,
    seq : Number,
    status : Number,
    deleted : Number,
    icon : {
        type :  Schema.Types.ObjectId,
        ref : "Image"
    },
    created_time : {
        type : Date,
        default : Helper.GetCurrentDate()
    },
    modified_time : {
        type : Date,
        default : Helper.GetCurrentDate()
    }
})

//var groupHealthServiceModel = mongoose.model("GroupHealthService",GroupHealthServiceSchema,"group_health_service");
try{
    var groupHealthServiceModel = require('../schema')['group_health_service']
}catch(ex){
    console.log(ex);
}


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


var GroupHealthService = {
    Model : groupHealthServiceModel,
    GetList : function (callback,options) {
        logModel.funcName = "GetList";
        logObj = Helper.NewObjLogType(logModel);
        logger.info("call GetList!!!",logObj);
        try{
            var showContent = false;
            var condition = {
                deleted : { $ne : 1 }
            }

            var sort = { order : 1  }
            var fields = {
                "name" : 1,
                "description" : 1,
                "code" : 1,
                "status" : 1,
                "icon._id" : 1,
                "icon.url" : 1,
                "created_time" : 1,
                "modified_time" : 1
            }
            if (options){
                if(options.fields){
                    fields = options.fields
                }
            }

            groupHealthServiceModel.aggregate([
                {
                    $match : condition
                },
                {
                    $sort : sort
                },
                {
                    $lookup : {
                        from: "images",
                        localField: "icon",
                        foreignField: "_id",
                        as: "icon"
                    }
                },
                {
                    $unwind:
                        {
                            path: "$icon",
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

                for (var i =0;i < result.length;i++){
                    if(result[i].icon && result[i].icon.url){
                        if (result[i].icon.url.indexOf(url) == -1){
                            result[i].icon.url = url + result[i].icon.url;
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
    FindOneByID : function (id,callback,options) {
        logModel.funcName = "FindOneByID";
        logObj = Helper.NewObjLogType(logModel);
        logger.info("call FindOneByID!!!",logObj);
        try{
            var showContent = false;
            var condition = {
                deleted : { $ne : 1 },
                _id : mongoose.Types.ObjectId(id)
            }
            var fields = {
                "name" : 1,
                "description" : 1,
                "code" : 1,
                "icon._id" : 1,
                "icon.url" : 1,
                "status" : 1,
                "created_time" : 1,
                "modified_time" : 1
            }

            groupHealthServiceModel.aggregate([
                {
                    $match : condition
                },
                {
                    $lookup : {
                        from: "images",
                        localField: "icon",
                        foreignField: "_id",
                        as: "icon"
                    }
                },
                {
                    $unwind:
                        {
                            path: "$icon",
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

                for (var i =0;i < result.length;i++){
                    if(result[i].icon && result[i].icon.url){
                        if (result[i].icon.url.indexOf(url) == -1){
                            result[i].icon.url = url + result[i].icon.url;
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
    UpdateByOption : function (condition,updateInfo,callback) {
        logModel.funcName = "UpdateByOption";
        logObj = Helper.NewObjLogType(logModel);
        logger.info("call UpdateByOption!!!",logObj);
        try{
            GroupHealthService.update(condition,{
                $set : updateInfo
            },{ multi : true },function (err,result) {
                if(err){
                    logger.error(err,logObj);
                    callback(err,null);
                    return;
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

module.exports = GroupHealthService;

