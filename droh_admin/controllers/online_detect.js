/**
 * Created by Admin on 6/13/2017.
 */
var Helper = require('../helper/helper');
var logger = require('../helper/logger');
var Validator = require("../helper/validator");
var UserModel = require("../models/user");
var OnlineDetectModel = require('../models/online_detect');
var Error = require('../helper/error');
var mongoose = require('mongoose');
var logModel = {
    funcName : "",
    fileName : "online_detect",
    type : "controller"
}
var logObj = "";
var nconf = require('nconf');
nconf.argv()
    .env()
    .file({file: appRoot + '/config/config.json'});
var pingTimeout = 60;
if (nconf.get("ping")){
    if(nconf.get("ping").timeout){
        pingTimeout = nconf.get("ping").timeout;
    }
}

var OnelineDetectController = {
    PushDoctorOnline : function (req,res) {
        logModel.funcName = "PushDoctorOnline";
        logObj = Helper.NewObjLogType(logModel);
        logger.info("call PushDoctorOnline!!!",logObj);
        try{
            var body = Helper.RequestFormatBody(req);
            var data = body.one_health_msg.data;
            if(!data || !data.id ){
                Helper.ResponseFormat(res,false,{},Error.GetError("001","Request invalid format"));
                return
            }

            var currentDate = Helper.GetCurrentDate();
            var doctor_ping = {
                id : data.id,
                time_stamp : currentDate
            }

            var isExist = false;
            for (var i = 0;i < list_online.length;i++){
                if (doctor_ping.id == list_online[i].id){
                    list_online[i] = doctor_ping;
                    isExist = true;
                }

                if ((Helper.DateDiffBySecord(list_online[i].time_stamp,currentDate)) > pingTimeout ){
                    list_online.splice(i,1);
                    i--;
                }
            }

            if(!isExist){
                list_online.push(doctor_ping)
            }

            res.header('cache-control','no-cache');
            UserModel.CheckExistUserByUsername('test',function (err,result) {
                if(err){
                    Helper.ResponseFormat(res,false,{},Error.GetError("002","problem with data"));
                    return;
                }

                Helper.ResponseFormat(res,true,{});
            })

            Helper.ConsoleLog(JSON.stringify(list_online));

        }catch (ex){
            Helper.ConsoleLog(ex);
            logger.error(ex,logObj);
            Helper.ResponseFormat(res,false,{},Error.GetError("003","Unknown error"))
        }
    },
    GetlistOnline :  function (req,res) {
        logModel.funcName = "GetlistOnlineFromDB";
        logObj = Helper.NewObjLogType(logModel);
        logger.info("call GetlistOnlineFromDB!!!",logObj);
        try{
            Helper.ConsoleLog(req.headers);

            var list_online = result[0].list_online;
            var listGet  = [];
            var currentDate = Helper.GetCurrentDate();
            Helper.ConsoleLog("Current : "  +  currentDate);
            Helper.ConsoleLog('before : ' + JSON.stringify(list_online));
            for(var i =0 ; i < list_online.length;i++){
                var dataDiffSec = Helper.DateDiffBySecord(list_online[i].time_stamp,currentDate)
                Helper.ConsoleLog(dataDiffSec);
                if(dataDiffSec <= pingTimeout){
                    //var mongoID = mongoose.Types.ObjectId();
                    listGet.push(list_online[i].id);
                }else {
                    list_online.splice(i,1);
                    i--;
                }
            }

            Helper.ConsoleLog('after : '+ JSON.stringify(list_online));
            Helper.ConsoleLog(listGet);
            UserModel.GetListDoctorOnline(listGet,function (err,result) {
                if(err){
                    Helper.ResponseFormat(res,false,{},Error.GetError("002","problem with data"));
                    return;
                }

                Helper.ResponseFormat(res,true,result);
            })


        }catch (ex){
            Helper.ConsoleLog(ex);
            logger.error(ex,logObj);
            Helper.ResponseFormat(res,false,{},Error.GetError("003","Unknown error"))
        }
    },
    PushDoctorOnlineIntoDB : function (req,res) {
        logModel.funcName = "PushDoctorOnlineIntoDB";
        logObj = Helper.NewObjLogType(logModel);
        logger.info("call PushDoctorOnlineIntoDB!!!",logObj);
        try{
            var body = Helper.RequestFormatBody(req);
            var data = body.one_health_msg.data;
            if(!data || !data.id ){
                Helper.ResponseFormat(res,false,{},Error.GetError("001","Request invalid format"));
                return
            }

            OnlineDetectModel.GetOnline(function (err,result) {
                if(err){
                    Helper.ResponseFormat(res,false,{},Error.GetError("002","problem with data"));
                    return;
                }

                var list_online = result[0].list_online;
                var currentDate = Helper.GetCurrentDate();
                var doctor_ping = {
                    id : data.id,
                    time_stamp : currentDate
                }
                var isExist = false;
                for (var i = 0;i < list_online.length;i++){
                    if (doctor_ping.id == list_online[i].id){
                        list_online[i] = doctor_ping;
                        isExist = true;
                    }

                    if ((Helper.DateDiffBySecord(list_online[i].time_stamp,currentDate)) > pingTimeout ){
                        list_online.splice(i,1);
                        i--;
                    }
                }

                if(!isExist){
                    list_online.push(doctor_ping)
                }
                Helper.ConsoleLog(JSON.stringify(list_online));

                OnlineDetectModel.UpdateList(list_online,function (err,result) {
                    if(err){
                        Helper.ResponseFormat(res,false,{},Error.GetError("002","problem with data"));
                        return;
                    }

                    Helper.ResponseFormat(res,true,{});
                })
            })
        }catch (ex){
            Helper.ConsoleLog(ex);
            logger.error(ex,logObj);
            Helper.ResponseFormat(res,false,{},Error.GetError("003","Unknown error"))
        }
    },
    GetlistOnlineFromDB : function (req,res) {
        logModel.funcName = "GetlistOnline";
        logObj = Helper.NewObjLogType(logModel);
        logger.info("call GetlistOnline!!!",logObj);
        try{
            Helper.ConsoleLog(req.headers);
            OnlineDetectModel.GetOnline(function (err,result) {
                if(err){
                    Helper.ResponseFormat(res,false,{},Error.GetError("002","problem with data"));
                    return;
                }

                var list_online = result[0].list_online;
                var listGet  = [];
                var currentDate = Helper.GetCurrentDate();
                Helper.ConsoleLog("Current : "  +  currentDate);
                Helper.ConsoleLog('before : ' + JSON.stringify(list_online));
                for(var i =0 ; i < list_online.length;i++){
                    var dataDiffSec = Helper.DateDiffBySecord(list_online[i].time_stamp,currentDate)
                    Helper.ConsoleLog(dataDiffSec);
                    if(dataDiffSec <= pingTimeout){
                        //var mongoID = mongoose.Types.ObjectId();
                        listGet.push(list_online[i].id);
                    }else {
                        list_online.splice(i,1);
                        i--;
                    }
                }

                Helper.ConsoleLog('after : '+ JSON.stringify(list_online));
                Helper.ConsoleLog(listGet);

                OnlineDetectModel.UpdateList(list_online,function (err,result) {
                    if(err){
                        Helper.ResponseFormat(res,false,{},Error.GetError("002","problem with data"));
                        return;
                    }

                    UserModel.GetListDoctorOnline(listGet,function (err,result) {
                        if(err){
                            Helper.ResponseFormat(res,false,{},Error.GetError("002","problem with data"));
                            return;
                        }

                        Helper.ResponseFormat(res,true,result);
                    })
                })

            })



        }catch (ex){
            Helper.ConsoleLog(ex);
            logger.error(ex,logObj);
            Helper.ResponseFormat(res,false,{},Error.GetError("003","Unknown error"))
        }
    }

}

module.exports = OnelineDetectController;