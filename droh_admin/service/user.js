/**
 * Created by Admin on 6/14/2017.
 */
var UserModel = require('../models/user');
var FireBaseModel = require('../models/firebase_token');
var ProvinceModel = require('../models/province');
var DistrictModel = require('../models/district');
var WardModel = require('../models/ward');
var Helper = require('../helper/helper');
var logger = require('../helper/logger');
var PushNotification = require('../helper/push_notification')
var moment = require('moment');
var logModel = {
    funcName : "",
    fileName : "user",
    type : "service"
}
var logObj = "";
var UserService =  {
    UpdateDeviceIDByID : function (id,device_id,callback) {
        logModel.funcName = "UpdateDeviceIDByID";
        logObj = Helper.NewObjLogType(logModel);
        logger.info("call UpdateDeviceIDByID!!!",logObj);
        try {
            UserModel.GetOneByID(id,function (err,result) {
                if(err){
                    callback(null,null,Error.GetError("002", "problem with data"));
                    return;
                }

                if(result.length == 0){
                    callback(null,null,Error.GetError("U003", "User id invalid"));
                    return;
                }

                var userInfo = result[0];
                // Find By Device ID
                var condition = { device_id : device_id, _id : userInfo._id }
                Helper.ConsoleLog(condition)
                UserModel.GetAllByCondition(condition,function (err,result) {
                    if(err){
                        callback(null,null,Error.GetError("002", "problem with data"));
                        return;
                    }

                    Helper.ConsoleLog(result.length);

                    if(result.length > 0){
                        callback(null,{});
                        return;
                    }
                    /*if(result.length > 0){
                        Helper.ConsoleLog(userInfo._id);
                        Helper.ConsoleLog(result[0]._id);
                        if(userInfo._id && result[0]._id && userInfo._id.toString() == result[0]._id.toString()){
                            callback(null,{});
                            return;
                        }
                        // Send noti to other user
                        FireBaseModel.FindOneByUser(userInfo._id,function (err,result) {
                            if (err){
                                return;
                            }

                            if(result.length == 0 ){

                                Helper.ConsoleLog("Tài khoản không có token firebase")
                                return
                            }

                            data = {
                                title : "Đăng xuất tài khoản",
                                body : "Tài khoản của bạn vừa đươc log out trên thiết bị khác."
                            }


                            if (notification_message.update_device_id){
                                data = notification_message.update_device_id
                                data.title = data.title
                                data.body = data.body
                            }


                            data.type = 15;
                            data.extra = null;
                            data.os = ""; // Not show noti with ios
                            PushNotification.SendNotification(data,result[0].token,function (err,result) {
                                if(err){
                                    Helper.ConsoleLog("Send Noti fail");
                                    return;
                                }

                                Helper.ConsoleLog(result);
                            })
                        })

                        UserModel.UpdateDeviceID(result[0]._id,"",function (err,result) {
                            if(err){
                                callback(null,null, Error.GetError("002", "problem with data"));
                                return;
                            }

                            // Update New Device ID for user
                            UserModel.UpdateDeviceID(userInfo._id,device_id,function (err,result) {
                                if(err){

                                    return;
                                }

                                callback(null,result);
                            })
                        })
                    }else {*/
                      /*  if (!userInfo.device_id){
                            // Update New Device ID for user
                            UserModel.UpdateDeviceID(userInfo._id,device_id,function (err,result) {
                                if(err){
                                    callback(null,null,Error.GetError("002", "problem with data"));
                                    return;
                                }

                                callback(null,result);
                            })

                        }else{*/
                            // Send noti to other user
                            if(userInfo.device_id){
                                FireBaseModel.FindOneByUser(userInfo._id,function (err,result) {
                                    if (err){
                                        return;
                                    }

                                    if(result.length == 0 ){
                                        Helper.ConsoleLog("Tài khoản không có token firebase")
                                        return
                                    }

                                    data = {
                                        title : "Đăng xuất tài khoản",
                                        body : "Tài khoản của bạn vừa đươc log out trên thiết bị khác."
                                    }

                                    if (notification_message.update_device_id){
                                        data = notification_message.update_device_id
                                        data.title = data.title
                                        data.body = data.body
                                    }

                                    data.type = 15;
                                    data.extra = null;
                                    data.os = ""; // Not show noti with ios
                                    PushNotification.SendNotification(data,result[0].token,function (err,result) {
                                        if(err){
                                            Helper.ConsoleLog("Send Noti fail");
                                            return;
                                        }

                                        Helper.ConsoleLog(result);
                                    })
                                });
                            }

                            // Update New Device ID for user
                            UserModel.UpdateDeviceID(userInfo._id,device_id,function (err,result) {
                                if(err){
                                    callback(null,null,Error.GetError("002", "problem with data"));
                                    return;
                                }

                                callback(null,result);
                            })
                       // }

                    //}
                })
            })
        }catch (ex){
            Helper.ConsoleLog(ex);
            callback(ex,null);
            logger.error(ex,logObj);
        }
    },
    StatUserByDayMonthYear : function (type,day,month,year,callback) {
        logModel.funcName = "StatUserByDayMonthYear";
        logObj = Helper.NewObjLogType(logModel);
        logger.info("call StatUserByDayMonthYear!!!",logObj);
        try{
            var condition = {}
            var currentDate = Helper.GetCurrentDate();
            var newDate = (new Date).getDate();
            if(!type){
                callback(null,null,Error.GetError("001","Request invalid format"));
                return;
            }

            var dateResult =  Helper.FindDateFromToByType(type,day,month,year);
            if(!dateResult.status){
                callback(null,null,Error.GetError("001","Request invalid format"));
                return;
            }

            Helper.ConsoleLog(dateResult)
           
            condition = {
                created_time : {
                    $gte : new Date(moment().format("MM/DD/YYYY")),
                    $lte : moment(moment().format("MM/DD/YYYY"), "MM/DD/YYYY").add(1439, "minutes")
                }
            }

            Helper.ConsoleLog(JSON.stringify(condition));
            UserModel.ReportUserByOption(condition,function (err,result) {
                if(err){
                    callback(err);
                    return;
                }

                callback(err,result);
            })
        }catch (ex){
            Helper.ConsoleLog(ex);
            callback(ex,null);
            logger.error(ex,logObj);
        }
    },
    GetProvinceDistrictWard : function (province_id,district_id,ward_id,callback) {
        logModel.funcName = "GetProvinceDistrictWard";
        logObj = Helper.NewObjLogType(logModel);
        logger.info("call GetProvinceDistrictWard!!!",logObj);
        try{
            if (!province_id){
                province_id = -1;
            }

            if (!district_id){
                district_id = -1;
            }

            if (!ward_id){
                ward_id = -1;
            }

            var resData = {};

            ProvinceModel.FindOneByID(province_id,function (err,result) {
                if(err){
                    callback(err);
                    return;
                }

                if(result.length > 0 ){
                    resData.province = result[0];
                }
                
                DistrictModel.FindOneByID(district_id,function (err,result) {
                    if(err){
                        callback(err);
                        return;
                    }

                    if(result.length > 0 ){
                        resData.district = result[0];
                    }

                    WardModel.FindOneByID(ward_id,function (err,result) {
                        if(err){
                            callback(err);
                            return;
                        }

                        if(result.length > 0 ){
                            resData.ward = result[0];
                        }

                        callback(null,resData);
                    })
                })
            })

        }catch (ex){
            Helper.ConsoleLog(ex);
            callback(ex,null);
            logger.error(ex,logObj);
        }
    }
}

module.exports = UserService;