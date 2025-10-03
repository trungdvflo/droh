/**
 * Created by Admin on 6/8/2017.
 */
var Helper = require('../helper/helper');
var Error = require('../helper/error');
var ConfigModel = require('../models/config');
var UserModel = require('../models/user');
var CallHistoryModel = require("../models/call_history");
var FirebaseModel = require("../models/firebase_token");
var PushNotification = require("../helper/push_notification");
var RedisService = require('../service/redis');
var logger = require('../helper/logger');
var logController = {
    funcName : "",
    fileName : "config",
    type : "Controller"
}
var Validator = require('../helper/validator');
var logObj = "";
var ConfigController = {
    GetConfig : function (req,res) {
        logController.funcName = "GetConfig";
        logObj = Helper.NewObjLogType(logController);
        logger.info("call GetConfig!!!",logObj);
        try{
            ConfigModel.FindOne(function (err,result) {
                if(err){
                    Helper.ResponseFormat(res,false,{},Error.GetError("002","problem with data"));
                    return;
                }

                Helper.ResponseFormat(res,true,result);
            })
        }catch (ex){
            Helper.ConsoleLog(ex);
            logger.error(ex,logObj);
            Helper.ResponseFormat(res,false,{},Error.GetError("003","Unknown error"));
        }
    },
    UpdateConfig : function (req,res) {
        logController.funcName = "UpdateConfig";
        logObj = Helper.NewObjLogType(logController);
        logger.info("call UpdateConfig!!!",logObj);
        try{
            var body = Helper.RequestFormatBody(req);
            var config = body.one_health_msg.config;
            //Valid config
            var valid = Validator.ValidConfig(config);
            if(!valid.status){
                Helper.ResponseFormat(res,false,{},valid.error);
                return
            }

            // Check user and permission
            UserModel.GetOneByID(config.user.id,function (err,result) {
                if(err){
                    Helper.ResponseFormat(res,false,{},Error.GetError("002","problem with data"));
                    return;
                }

                Helper.ConsoleLog(result);
                if(result.length == 0){
                    Helper.ResponseFormat(res,false,{},Error.GetError("U003","User id invalid"));
                    return;
                }

                var userInfo = result[0];
                if(userInfo.type != 1 && userInfo.type != 4){
                    Helper.ResponseFormat(res,false,{},Error.GetError("CG001","User have not permission"));
                    return;
                }

                ConfigModel.UpdateConfig(config.update,function (err,result) {
                    if(err){
                        Helper.ResponseFormat(res,false,{},Error.GetError("002","problem with data"));
                        return;
                    }

                    Helper.ResponseFormat(res,true,result);
                    cash_info  = result.cash_info;
                    notification_message = result.notification_message;
                    versions = result.versions
                    pac_server = result.pac_server;
                    his_server = result.his_server;
                    Helper.ConsoleLog(cash_info)
                })
            })


        }catch (ex){
            Helper.ConsoleLog(ex);
            logger.error(ex,logObj);
            Helper.ResponseFormat(res,false,{},Error.GetError("003","Unknown error"));
        }
    },
    ReloadConfig : function (req,res) {
        logController.funcName = "ReloadConfig";
        logObj = Helper.NewObjLogType(logController);
        logger.info("call ReloadConfig!!!",logObj);
        try{
            Helper.ConsoleLog("Reload Config Call")
            ConfigModel.FindOne(function (err,result) {
                if(err){
                    Helper.ResponseFormat(res,false,{},Error.GetError("002","problem with data"));
                    return;
                }

               
                if(result.length > 0 ){
                    var congfig = result[0];
                   // console.log("version ", config.version);
                    cash_info  = congfig.cash_info;
                    notification_message = congfig.notification_message;
                    versions = congfig.versions;
                    pac_server = congfig.pac_server;
                    his_server = congfig.his_server;
                }
                Helper.ResponseFormat(res,true,result);
            })
        }catch (ex){
            Helper.ConsoleLog(ex);
            logger.error(ex,logObj);
            Helper.ResponseFormat(res,false,{},Error.GetError("003","Unknown error"));
        }
    },
    GetVersionUpdate : function (req,res) {
        logController.funcName = "GetVersionUpdate";
        logObj = Helper.NewObjLogType(logController);
        logger.info("call GetVersionUpdate!!!",logObj);
        try{
            var header = req.headers;
            var query = req.query;
            var userLogin = null;
            var options = {}
            if(query){
                if(query.user){
                    userLogin = query.user;
                }
            }

            if(header){
                if(header.user){
                    userLogin = header.user;
                }
            }

            if( !header.app_code || !header.app_version || !header.platform || !header.type){
                Helper.ResponseFormat(res,false,{},Error.GetError("E002","Version not found."));
                return;
            }

            var data = {
                app_code : header.app_code,
                app_version : header.app_version,
                platform : header.platform,
                type : header.type
            };

            // Check Missed Call
            Helper.ConsoleLog(userLogin);
            if(userLogin){
                options.to = userLogin;
                // Check status missed
                options.multiStatus = [ 3 ,1];
                options.showAll = 1;
                options.reminded = 0;
                options.limit_minutes = 1;
                try{
                    CallHistoryModel.GetList(function (err,result) {
                        if(err){
                            Helper.ConsoleLog(err);
                            return;
                        }

                        if(result.length ==0){
                            Helper.ConsoleLog("result ==0");
                            return;
                        }

                        var listCallHistoryMissed = result;
                        var listUserSendNotification = []
                        for (var i =0;i < listCallHistoryMissed.length;i++){
                            var callHistory = listCallHistoryMissed[i]
                            if(!listCallHistoryMissed[i].reminded || listCallHistoryMissed[i].reminded == 0){
                                // Push noti fication to from
                                if(listUserSendNotification.indexOf(callHistory.from._id) == -1){
                                    listUserSendNotification.push(callHistory.from._id);
                                }
                            }
                        }

                        var firebaseOpt = {
                            showAll : 1,
                            listUser : listUserSendNotification
                        }

                        FirebaseModel.GetList(function (err,result) {
                            if(err){
                                return;
                            }

                            if(result.length ==0){
                                return;
                            }

                            var listTokenInfo = result;
                            var notificationData = {
                                title : "Bác sĩ bạn gọi không thành công vừa online.",
                                body : "Bác sĩ bạn gọi không thành công vừa online. Bạn có muốn gọi lại không."
                            }

                            if(notification_message){
                                if(notification_message.remind){
                                    var remindNoti = notification_message.remind;
                                    if(remindNoti.title){
                                        notificationData.title = remindNoti.title;
                                    }

                                    if(remindNoti.body){
                                        notificationData.body = remindNoti.body;
                                    }
                                }
                            }

                            notificationData.type = 34;
                            if (listCallHistoryMissed && listCallHistoryMissed[0]){
                                notificationData.extra = {
                                    doctor : {
                                        id : listCallHistoryMissed[0].to._id
                                    }
                                }
                            }
                           
                            PushNotification.PushListNotification(listTokenInfo,notificationData,function (err,result) {
                                if(err){
                                    Helper.ConsoleLog(err);
                                    return;
                                }

                                Helper.ConsoleLog("Send notification success !!");
                            })

                            if(options.limit_minutes){
                                var convertDate = new Date (new Date - parseInt(options.limit_minutes) * 60 *1000);
                            }
            
                            // Update Remind
                            CallHistoryModel.UpdateByOption({
                                to : userLogin,
                                $or : [
                                    { status : 3 },
                                    { status : 1 }
                                ],
                                reminded : { $ne : 1 },
                                created_time : { $lte : convertDate }
                            },{ reminded : 1 },function (err,result) {
                                if(err){
                                    return;
                                }

                                Helper.ConsoleLog("Update remind status.")
                            })
                        },firebaseOpt)
                        // Send to doctor
                        FirebaseModel.FindOneByUser(userLogin,function (err,result) {
                            if(err){
                                return;
                            }

                            if(result.length ==0){
                                return;
                            }

                            var tokenInfo = result[0];
                            var notificationData = {
                                title : "Bạn có "+ listCallHistoryMissed.length +" cuộc gọi nhở mới." ,
                                body : "Có " + listCallHistoryMissed.length + " cuộc gọi bạn không nhận từ bệnh nhân, vui lòng kiểm tra lại."
                            }

                            if(notification_message){
                                if(notification_message.remind_missed_call){
                                    var remindNoti = notification_message.remind_missed_call;
                                    if(remindNoti.title){
                                        notificationData.title = remindNoti.title;
                                        notificationData.title = notificationData.title.replace("@MissedCall@",listCallHistoryMissed.length )
                                    }

                                    if(remindNoti.body){
                                        notificationData.body = remindNoti.body;
                                        notificationData.body = notificationData.body.replace("@MissedCall@",listCallHistoryMissed.length )
                                    }
                                }
                            }

                            notificationData.type = 35;
                            notificationData.os = tokenInfo.os;
                            PushNotification.SendNotification(notificationData,tokenInfo.token,function (err,result) {
                                if(err){
                                    Helper.ConsoleLog(err);
                                    return;
                                }

                                Helper.ConsoleLog("Send notification success !!");
                            })
                        })
                    },options)
                }catch (ex){
                    Helper.ConsoleLog(ex);
                }

            }

            ConfigModel.FindOne(function (err,result) {
                if(err){
                    Helper.ResponseFormat(res,false,{},Error.GetError("002","problem with data"));
                    return;
                }

                if(result.length == 0 ){
                    Helper.ResponseFormat(res,false,{},Error.GetError("002","problem with data"));
                    return;
                }

                var config = result[0];
                if(!config.versions  ){
                    Helper.ResponseFormat(res,false,{},Error.GetError("E001","Config invalid."));
                    return;
                }

                for (var i =0; i < config.versions.length;i++){
                    var version = config.versions[i];
                    if (data.app_code == version.app_code && data.type == version.type && data.platform == version.platform){
                        if (version.force){
                            Helper.ResponseFormat(res,false,{},Error.GetError("E004","Version is old."));
                            return;
                        }

                        Helper.ResponseFormat(res,true,{});
                        return;
                    }
                }

                Helper.ResponseFormat(res,false,{},Error.GetError("E002","Version not found."));
                return;
            })
        }catch (ex){
            Helper.ConsoleLog(ex);
            logger.error(ex,logObj);
            Helper.ResponseFormat(res,false,{},Error.GetError("003","Unknown error"));
        }
    },
    HisRequestKey : function (req,res) {
        logController.funcName = "HisRequestKey";
        logObj = Helper.NewObjLogType(logController);
        logger.info("call HisRequestKey!!!",logObj);
        try{
            ConfigModel.FindOne(function (err,result) {
                if(err){
                    Helper.ResponseFormat(res,false,{},Error.GetError("002","problem with data"));
                    return;
                }

                if(result.length == 0 ){
                    Helper.ResponseFormat(res,false,{},Error.GetError("002","problem with data"));
                    return;
                }

                if(!result[0].his_server || !result[0].his_server.request_key){
                    Helper.ResponseFormat(res,false,{},Error.GetError("002","problem with data"));
                    return;
                }

                Helper.ResponseFormat(res,true,{ key : result[0].his_server.request_key})
            })
        }catch (ex){
            Helper.ConsoleLog(ex);
            logger.error(ex,logObj);
            Helper.ResponseFormat(res,false,{},Error.GetError("003","Unknown error"));
        }
    }
}

setInterval(()=>{
    console.log('Reload Config');
    ReloadConfig().then(suc => {});

},1000*60*5)

function ReloadConfig(){
    return new Promise(async (resolve,reject)=>{
        try{
            // Check cache
            var configCache = await RedisService.GeTCacheJson('oh_config');
            if (!configCache){
                console.log('Not cache');
                var result = await ConfigModel.Model.find({}).limit(1);
                if(result.length > 0 ){
                    var config = result[0];
                   // console.log("version ", config.version);
                    cash_info  = config.cash_info;
                    notification_message = config.notification_message;
                    versions = config.versions;
                    pac_server = config.pac_server;
                    his_server = config.his_server;
                    // Save Cache 
                    await RedisService.SetCacheJson('oh_config',config)
                }
            }else{
                console.log('Ger from cache');
                var config = configCache;
                // console.log("version ", config.version);
                cash_info  = config.cash_info;
                notification_message = config.notification_message;
                versions = config.versions;
                pac_server = config.pac_server;
                his_server = config.his_server;
                //await RedisService.RemoveCache('oh_config');
            }
         
            resolve(true);
        }catch(ex){
            console.error(ex);
            reject(ex);
        }
       
       
    })
   
}

module.exports = ConfigController;