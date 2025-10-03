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
var Schema = mongoose.Schema;
var rateSchema = new Schema({
    doctor : {
        type : Schema.Types.ObjectId,
        ref : "User"
    },
    patient : {
        type : Schema.Types.ObjectId,
        ref : "User"
    },
    rate : Number,
    created_time : Date,
    modified_time : Date
},{versionKey : false});

//var rateModel = mongoose.model("Rate",rateSchema,"rate");
try{
    var rateModel  = require('../schema')['rate']
}catch(ex){
    console.log(ex);
}
var userModel = require("./user");
var imageModel = require("./image");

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
                    model: 'Image',
                    select : ["url"]
                }, select : ["username", "last_name","sex","avatar"] },
                { path : "patient" ,populate: {
                    path: 'avatar',
                    model: 'Image',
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
                    model: 'Image',
                    select : ["url"]
                }, select : ["username", "last_name","sex","avatar"] },
                { path : "patient" ,populate: {
                    path: 'avatar',
                    model: 'Image',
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
    }
}

module.exports = Rate;