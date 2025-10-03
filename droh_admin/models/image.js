/**
 * Created by Admin on 3/29/2017.
 */
var Helper = require('../helper/helper');
var logger = require('../helper/logger');
var logModel = {
    funcName : "",
    fileName : "image",
    type : "model"
}
var logObj = "";
// get config 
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
var mongoose = require('mongoose');
var Schema = mongoose.Schema;
var imageSchema = new Schema({
    name : String,
    url : String,
    physical_path : String,
    type : Number,
    created_time : Date,
    modified_time : Date
});

//var imageModel = mongoose.model("Image",imageSchema,"images");
try{
    var imageModel = require('../schema')['image']
}catch(ex){
    console.log(ex);
}
//
var imageConf = nconf.get('image');
var url  = "localhost";
var physical_path  = "C:\\inetpub\\wwwroot\\";

if (imageConf){
    if (imageConf.url){
        url = imageConf.url;
    }
    
    if (imageConf.physical_path){
        physical_path = imageConf.physical_path
    }
}

var Images = {
    Model : imageModel,
    GetAll : function (callback) {
        logModel.funcName = "getAll";
        logObj = Helper.NewObjLogType(logModel);
        logger.info("call get all!!!",logObj);
        try{
            imageModel.find({},function (err,result) {
                if (err){
                    callback(err,null);
                    logger.error(err,logObj);
                    return;
                }
                for(var i= 0;i < result.length; i++){
                    result[i].url = url + result[i].url;
                    result[i].physical_path = physical_path + result[i].physical_path;
                }
                callback(null,result);
            })
        }catch (ex){
            callback(ex,null);
            logger.error(ex,logObj);
        }
    },
    FindOneByID : function (id,callback) {
        logModel.funcName = "FindOneByID";
        logObj = Helper.NewObjLogType(logModel);
        logger.info("call FindOneByID!!!",logObj);
        try{
            imageModel.find({_id : id },function (err,result) {
               if (err){
                   callback(err);
                   logger.error(err,logObj);
                   return
               }
                for(var i= 0;i < result.length; i++){
                    result[i].url = url + result[i].url;
                    result[i].physical_path = physical_path + result[i].physical_path;
                }
               callback(null,result);
            });
        }catch (ex){
            callback(ex);
            logger.error(ex,logObj);
        }
    },
    Create : function (image,callback) {
        logModel.funcName = "Create";
        logObj = Helper.NewObjLogType(logModel);
        logger.info("call Create!!!",logObj);
        try{
            var currentTime = Helper.GetCurrentDate();
            image.created_time = currentTime;
            image.modified_time = currentTime;
            imageModel.create(image,function (err,result) {
                if (err){
                    callback(err);
                    logger.error(err,logger);
                    return;
                }

                callback(null,result);
            })
        }catch (ex){
            callback(ex);
            logger.error(ex,logObj);
        }
    },
    UpdateByID : function (id,image,callback) {
        logModel.funcName = "UpdateByID";
        logObj = Helper.NewObjLogType(logModel);
        logger.info("call UpdateByID!!!",logObj);
        try{
            var currentTime = Helper.GetCurrentDate();
            image.modified_time = currentTime;
            imageModel.update({_id: id},{
                $set:{
                    name : image.name,
                    url : image.url,
                    physical_path : image.physical_path,
                    modified_time : image.modified_time,
                    type : image.type
                }
            })
        }catch(ex){
            callback(ex);
            logger.error(ex,logObj);
        }
    }
    ,
    DeleteByID : function (id,callback) {
        logModel.funcName = "DeleteByID";
        logObj = Helper.NewObjLogType(logModel);
        logger.info("call DeleteByID!!!",logObj);
        try{
            imageModel.remove({_id : id },function (err,result) {
                if (err){
                    callback(err);
                    logger.error(err,logObj);
                    return;
                }

                callback(null,result);
            })
        }catch (ex){
            callback(ex);
            logger.error(ex,logObj);
        }
    }
}

module.exports = Images;